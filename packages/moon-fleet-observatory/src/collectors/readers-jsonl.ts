/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY JSONL READERS
 *
 * Harnesses that persist a transcript instead of a database. These stores do
 * not expose a live process table, so liveness is derived from the last
 * meaningful record and the file modification time. The normalized record
 * says so through `statusConfidence`.
 */

import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import {
  CONFIDENCE,
  deriveStatus,
  exists,
  iso,
  modelFromRecords,
  openDb,
  queryAll,
  session,
  statSafe,
  tailJsonl,
  type AgentSession,
  type HarnessResult,
} from './shared.js'

/**
 * Resolve the parent session of a Claude Code subagent transcript.
 *
 * Claude Code writes a subagent transcript to
 * `<project-slug>/<parent-session-uuid>/subagents/agent-<id>.jsonl`. The
 * metadata file records the tool-use id that spawned it, not the parent
 * session id, so the parent is read from the directory layout.
 */
function claudeParentSession(file: string): string | null {
  const segments = file.split(path.sep)
  const subagentsIndex = segments.lastIndexOf('subagents')
  if (subagentsIndex < 1) return null
  // The directory above `subagents` holds the session uuid, which is also the
  // name of the parent transcript file, so the two records resolve to one node.
  const parent = segments[subagentsIndex - 1]
  return parent && parent !== '' ? parent : null
}

function listFilesDeep(root: string, filter: (name: string) => boolean, limit: number): string[] {
  const out: string[] = []
  const walk = (current: string, depth: number): void => {
    if (depth > 4 || out.length >= limit) return
    let entries: any[] = []
    try {
      entries = readdirSync(current, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        if (['node_modules', '.git'].includes(entry.name)) continue
        walk(full, depth + 1)
      } else if (filter(entry.name)) {
        out.push(full)
      }
    }
  }
  walk(root, 0)
  return out
}

function readMeta(file: string): any | null {
  try {
    return JSON.parse(readFileSync(file.replace(/\.jsonl$/, '.meta.json'), 'utf8'))
  } catch {
    return null
  }
}

function scopeOf(cwd: unknown): string | null {
  if (!cwd || typeof cwd !== 'string') return null
  const parts = cwd.replace(/\\/g, '/').replace(/\/+$/, '').split('/').filter(Boolean)
  const last = parts[parts.length - 1]
  return last ? last : null
}

export function collectCodex(home: string): HarnessResult {
  const root = path.join(home, '.codex', 'sessions')
  const availability = { available: false, reason: null as string | null }
  if (!exists(root)) {
    availability.reason = 'session store not found'
    return { harness: 'codex', availability, sessions: [] }
  }

  availability.available = true
  const sessions: AgentSession[] = []
  for (const file of listFilesDeep(root, (name) => name.endsWith('.jsonl'), 200)) {
    const stat = statSafe(file)
    const records = tailJsonl(file, 196608, 200)
    if (!records.length) continue

    const meta = records.find((r) => r.type === 'session_meta')?.payload ?? {}
    const turn = [...records].reverse().find((r) => r.type === 'turn_context')?.payload ?? {}
    const started =
      [...records].reverse().find((r) => r.type === 'event_msg' && r.payload?.type === 'task_started')
        ?.payload ?? {}
    const lastEvent = [...records].reverse().find((r) => r.type === 'event_msg')?.payload ?? {}
    const attribution = started.turn_attribution ?? {}

    sessions.push(
      session({
        sessionId: meta.session_id ?? path.basename(file, '.jsonl'),
        harness: 'codex',
        cwd: meta.cwd ?? turn.cwd ?? null,
        repoScope: scopeOf(meta.cwd ?? turn.cwd),
        status: deriveStatus({
          ageMs: stat ? Date.now() - stat.mtimeMs : Number.POSITIVE_INFINITY,
          terminal: lastEvent.type === 'task_complete' ? 'finished' : null,
        }),
        model: turn.model ?? modelFromRecords(records),
        provider: meta.model_provider ?? null,
        effort: turn.effort ?? null,
        sandbox: turn.sandbox_policy?.type ?? null,
        network: turn.permission_profile?.network ?? null,
        // The turn attribution names a turn, not a thread. The parent thread
        // comes from the spawn-edge table in the Codex state database.
        parentSessionId: null,
        spawnDepth: 0,
        startedAt: meta.timestamp ?? iso(started.started_at ? started.started_at * 1000 : null),
        lastActivityAt: stat ? iso(stat.mtimeMs) : undefined,
        source: 'rollout',
      }),
    )
  }

  applyCodexSpawnEdges(home, sessions)
  return { harness: 'codex', availability, sessions }
}

/**
 * Link Codex threads through the spawn-edge table.
 *
 * The rollout transcript records a parent *turn*, which is not a thread id,
 * so the parent/child relation has to come from `state_5.sqlite`.
 */
function applyCodexSpawnEdges(home: string, sessions: AgentSession[]): void {
  const dbPath = path.join(home, '.codex', 'state_5.sqlite')
  if (!exists(dbPath)) return

  const db = openDb(dbPath)
  if (!db) return
  try {
    const tables = queryAll(db, "select name from sqlite_master where type='table'").map((r) => r.name)
    if (!tables.includes('thread_spawn_edges')) return

    const byId = new Map(sessions.map((item) => [item.sessionId, item]))
    for (const edge of queryAll(db, 'select parent_thread_id, child_thread_id from thread_spawn_edges')) {
      const child = byId.get(edge.child_thread_id)
      if (!child) continue
      child.parentSessionId = edge.parent_thread_id
      child.spawnDepth = 1
    }
  } finally {
    try {
      db.close()
    } catch {
      /* ignore */
    }
  }
}

export function collectClaudeCode(home: string): HarnessResult {
  const root = path.join(home, '.claude', 'projects')
  const availability = { available: false, reason: null as string | null }
  if (!exists(root)) {
    availability.reason = 'session store not found'
    return { harness: 'claude-code', availability, sessions: [] }
  }

  availability.available = true
  const sessions: AgentSession[] = []
  for (const file of listFilesDeep(root, (name) => name.endsWith('.jsonl'), 300)) {
    const stat = statSafe(file)
    if (!stat) continue
    const isSubagent = file.includes(`${path.sep}subagents${path.sep}`)
    const records = tailJsonl(file, 131072, 120)
    if (!records.length) continue

    const assistant = [...records].reverse().find((r) => r.type === 'assistant')
    const usage = assistant?.message?.usage ?? null
    const age = Date.now() - stat.mtimeMs

    if (isSubagent) {
      const meta = readMeta(file)
      sessions.push(
        session({
          sessionId: path.basename(file, '.jsonl'),
          harness: 'claude-code',
          title: meta?.description ?? null,
          status: deriveStatus({ ageMs: age, terminal: meta?.finished ? 'finished' : null }),
          statusConfidence: meta?.finished ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
          model: meta?.model ?? assistant?.message?.model ?? null,
          agentType: meta?.agentType ?? null,
          parentSessionId: claudeParentSession(file),
          spawnDepth: meta?.spawnDepth ?? 1,
          label: meta?.requestShape ?? null,
          lastActivityAt: iso(stat.mtimeMs),
          tokens: usage
            ? {
                input: usage.input_tokens ?? 0,
                output: usage.output_tokens ?? 0,
                cacheRead: usage.cache_read_input_tokens ?? 0,
              }
            : null,
          source: 'transcript',
        }),
      )
      continue
    }

    const lastType = records[records.length - 1]?.type
    sessions.push(
      session({
        sessionId: path.basename(file, '.jsonl'),
        harness: 'claude-code',
        status: deriveStatus({
          ageMs: age,
          terminal: lastType === 'assistant' && age > 300000 ? 'finished' : null,
        }),
        model: assistant?.message?.model ?? modelFromRecords(records),
        lastActivityAt: iso(stat.mtimeMs),
        tokens: usage
          ? {
              input: usage.input_tokens ?? 0,
              output: usage.output_tokens ?? 0,
              cacheRead: usage.cache_read_input_tokens ?? 0,
            }
          : null,
        source: 'transcript',
      }),
    )
  }

  return { harness: 'claude-code', availability, sessions }
}
