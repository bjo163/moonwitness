/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY SQLITE READERS (PART 1)
 *
 * Harnesses whose session store is a SQLite database:
 *   xkcode · antigravity · opencode · cursor
 *
 * Each reader is isolated so a format change in one store cannot break the
 * others, and so no single file grows past the repository's line limit.
 */

import path from 'node:path'
import {
  CONFIDENCE,
  ageOf,
  deriveStatus,
  exists,
  iso,
  listFiles,
  modelFromRecords,
  openDb,
  parseModel,
  queryAll,
  repoScopeOf,
  session,
  statSafe,
  tailJsonl,
  toIso,
  type AgentSession,
  type HarnessResult,
} from './shared.js'

export function collectXkcode(home: string): HarnessResult {
  const dbPath = path.join(home, '.xkcode', 'cli', 'db', 'db.sqlite')
  const availability = { available: false, reason: null as string | null }
  if (!exists(dbPath)) {
    availability.reason = 'session store not found'
    return { harness: 'xkcode', availability, sessions: [] }
  }

  const db = openDb(dbPath)
  if (!db) {
    availability.reason = 'node:sqlite unavailable'
    return { harness: 'xkcode', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  try {
    availability.available = true
    const rows = queryAll(
      db,
      'select id, parent_id, title, directory, path, task_type, time_created, time_updated, last_outcome, permission from session order by time_updated desc limit 150',
    )
    const presence = new Set(
      queryAll(db, 'select distinct session_id from session_runtime_presence').map((r) => r.session_id),
    )
    const leases = new Map(
      queryAll(db, 'select session_id, pid, busy, expires_at from session_lease').map((r) => [r.session_id, r]),
    )
    const links = queryAll(
      db,
      'select parent_session_id, child_session_id, role, depth, agent_type, model, status, label from session_task_link',
    )
    const linkByChild = new Map(links.map((link) => [link.child_session_id, link]))
    const usage = new Map(
      queryAll(
        db,
        'select session_id, sum(input_tokens) as input_tokens, sum(output_tokens) as output_tokens, sum(reasoning_tokens) as reasoning_tokens, count(*) as turns from turn_usage group by session_id',
      ).map((row) => [row.session_id, row]),
    )
    const lastModel = new Map(
      queryAll(
        db,
        'select session_id, provider_id, model_id, agent from model_usage where id in (select max(id) from model_usage group by session_id)',
      ).map((row) => [row.session_id, row]),
    )
    const targets = new Map(
      queryAll(db, 'select session_id, status from session_target').map((row) => [row.session_id, row]),
    )

    for (const row of rows) {
      const lease = leases.get(row.id)
      const model = lastModel.get(row.id)
      const link = linkByChild.get(row.id)
      const target = targets.get(row.id)
      const updated = row.time_updated ?? null
      const live = presence.has(row.id) || (lease?.busy === 1 && lease?.expires_at > Date.now())
      const terminal =
        row.time_deleted || row.time_archived || row.last_outcome === 'completed' ? 'finished' : null
      const tokens = usage.get(row.id)

      sessions.push(
        session({
          sessionId: row.id,
          harness: 'xkcode',
          title: row.title ?? null,
          cwd: row.directory ?? row.path ?? null,
          repoScope: repoScopeOf(row.directory ?? row.path),
          status: deriveStatus({
            ageMs: updated ? Date.now() - updated : Number.POSITIVE_INFINITY,
            terminal,
            live,
            harnessStatus: target?.status,
          }),
          statusConfidence: live ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
          model: model?.model_id ?? link?.model ?? null,
          provider: model?.provider_id ?? null,
          agentType: model?.agent ?? link?.agent_type ?? null,
          parentSessionId: row.parent_id ?? link?.parent_session_id ?? null,
          spawnDepth: link?.depth ?? (row.task_type === 'subagent_child' ? 1 : 0),
          role: link?.role ?? null,
          label: link?.label ?? null,
          pid: lease?.pid ?? null,
          permission: row.permission ?? null,
          taskType: row.task_type ?? null,
          startedAt: iso(row.time_created),
          lastActivityAt: iso(updated),
          tokens: tokens
            ? {
                input: tokens.input_tokens ?? 0,
                output: tokens.output_tokens ?? 0,
                reasoning: tokens.reasoning_tokens ?? 0,
                turns: tokens.turns ?? 0,
              }
            : null,
          source: 'sqlite',
        }),
      )
    }
  } finally {
    try {
      db.close()
    } catch {
      /* ignore */
    }
  }

  return { harness: 'xkcode', availability, sessions }
}

export function collectAntigravity(home: string): HarnessResult {
  const dbPath = path.join(home, '.gemini', 'antigravity', 'conversation_summaries.db')
  const availability = { available: false, reason: null as string | null }
  if (!exists(dbPath)) {
    availability.reason = 'session store not found'
    return { harness: 'antigravity', availability, sessions: [] }
  }

  const db = openDb(dbPath)
  if (!db) {
    availability.reason = 'node:sqlite unavailable'
    return { harness: 'antigravity', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  try {
    availability.available = true
    const rows = queryAll(
      db,
      'select conversation_id, title, preview, step_count, last_modified_time, workspace_uris, status, source, project_id, agent_name, parent_conversation_id from conversation_summaries order by last_modified_time desc limit 150',
    )
    for (const row of rows) {
      sessions.push(
        session({
          sessionId: row.conversation_id,
          harness: 'antigravity',
          title: row.title ?? null,
          cwd: row.workspace_uris ?? null,
          status: deriveStatus({ ageMs: ageOf(row.last_modified_time), harnessStatus: row.status }),
          statusConfidence: row.status ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
          agentType: row.agent_name ?? null,
          parentSessionId: row.parent_conversation_id ?? null,
          spawnDepth: row.parent_conversation_id ? 1 : 0,
          lastActivityAt: toIso(row.last_modified_time),
          source: 'sqlite',
        }),
      )
    }
  } finally {
    try {
      db.close()
    } catch {
      /* ignore */
    }
  }

  return { harness: 'antigravity', availability, sessions }
}

export function collectOpencode(home: string): HarnessResult {
  const dbPath = path.join(home, '.local', 'share', 'opencode', 'opencode.db')
  const availability = { available: false, reason: null as string | null }
  if (!exists(dbPath)) {
    availability.reason = 'session store not found'
    return { harness: 'opencode', availability, sessions: [] }
  }

  const db = openDb(dbPath)
  if (!db) {
    availability.reason = 'node:sqlite unavailable'
    return { harness: 'opencode', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  try {
    const tables = queryAll(db, "select name from sqlite_master where type='table'").map((r) => r.name)
    // The table name is read from the store, so it is matched against a fixed
    // allowlist before it reaches a statement. A value read from a file is
    // never interpolated into SQL.
    const KNOWN_SESSION_TABLES = ['session_v2', 'session'] as const
    const table = KNOWN_SESSION_TABLES.find((name) => tables.includes(name))
    if (!table) {
      availability.reason = 'session table absent'
      return { harness: 'opencode', availability, sessions: [] }
    }
    availability.available = true

    const sessionQuery = table === 'session_v2'
      ? 'select * from session_v2 limit 150'
      : 'select * from session limit 150'

    for (const row of queryAll(db, sessionQuery)) {
      const busyAt = row.time_busy ?? null
      const idleAt = row.time_idle ?? null
      const live = Boolean(busyAt && (!idleAt || busyAt >= idleAt))
      const updated = row.time_updated ?? null
      const model = parseModel(row.model)

      sessions.push(
        session({
          sessionId: row.id ?? null,
          harness: 'opencode',
          title: row.title ?? null,
          cwd: row.directory ?? row.path ?? null,
          repoScope: repoScopeOf(row.directory ?? row.path),
          status: deriveStatus({
            ageMs: updated ? Date.now() - updated : Number.POSITIVE_INFINITY,
            terminal: row.idle_outcome === 'failed' ? 'finished' : null,
            live,
            harnessStatus: row.idle_outcome,
          }),
          statusConfidence: live ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
          model: model?.id ?? null,
          provider: model?.providerID ?? null,
          effort: model?.variant ?? null,
          agentType: row.agent ?? null,
          parentSessionId: row.parent_id ?? null,
          spawnDepth: row.parent_id ? 1 : 0,
          startedAt: iso(row.time_created),
          lastActivityAt: iso(updated),
          tokens: {
            input: row.tokens_input ?? 0,
            output: row.tokens_output ?? 0,
            reasoning: row.tokens_reasoning ?? 0,
            cacheRead: row.tokens_cache_read ?? 0,
          },
          costUsd: typeof row.cost === 'number' ? row.cost : null,
          source: 'sqlite',
        }),
      )
    }
  } finally {
    try {
      db.close()
    } catch {
      /* ignore */
    }
  }

  return { harness: 'opencode', availability, sessions }
}

export function collectCursor(home: string): HarnessResult {
  const root = path.join(home, '.cursor', 'projects')
  const availability = { available: false, reason: null as string | null }
  if (!exists(root)) {
    availability.reason = 'session store not found'
    return { harness: 'cursor', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  for (const file of listFiles(root, (name) => name.endsWith('.db'), 40)) {
    const db = openDb(file)
    if (!db) continue
    try {
      const tables = queryAll(db, "select name from sqlite_master where type='table'").map((r) => r.name)
      if (!tables.includes('agents')) continue
      availability.available = true
      const runs = new Map(
        queryAll(db, 'select run_id, status, model, usage_json, finished_at from runs').map((r) => [
          r.run_id,
          r,
        ]),
      )
      for (const agent of queryAll(
        db,
        'select agent_id, workspace_ref, status, active_run_id, name, updated_at from agents order by updated_at desc limit 100',
      )) {
        const run = runs.get(agent.active_run_id)
        let usage: any = null
        try {
          usage = run?.usage_json ? JSON.parse(run.usage_json) : null
        } catch {
          usage = null
        }
        const live = String(agent.status ?? '').toUpperCase() === 'RUNNING'
        sessions.push(
          session({
            sessionId: agent.agent_id,
            harness: 'cursor',
            title: agent.name ?? null,
            cwd: agent.workspace_ref ?? null,
            repoScope: repoScopeOf(agent.workspace_ref),
            status: deriveStatus({
              ageMs: ageOf(agent.updated_at),
              terminal: run?.finished_at ? 'finished' : null,
              live,
              harnessStatus: agent.status,
            }),
            statusConfidence: live ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
            model: run?.model ?? null,
            lastActivityAt: toIso(agent.updated_at),
            tokens: usage
              ? { input: usage.input_tokens ?? 0, output: usage.output_tokens ?? 0 }
              : null,
            source: 'sqlite',
          }),
        )
      }
    } finally {
      try {
        db.close()
      } catch {
        /* ignore */
      }
    }
  }

  if (!availability.available) availability.reason = 'no sdk-agent-store database'
  return { harness: 'cursor', availability, sessions }
}

export function collectTranscriptHarness(
  id: string,
  root: string,
  options: { limit?: number } = {},
): HarnessResult {
  const availability = { available: false, reason: null as string | null }
  if (!exists(root)) {
    availability.reason = 'session store not found'
    return { harness: id, availability, sessions: [] }
  }

  availability.available = true
  const sessions: AgentSession[] = []
  const files = listFiles(root, (name) => name.endsWith('.jsonl'), options.limit ?? 120)
  for (const file of files) {
    const stat = statSafe(file)
    if (!stat) continue
    const records = tailJsonl(file, 65536, 40)
    sessions.push(
      session({
        sessionId: path.basename(file).replace(/\.jsonl$/, ''),
        harness: id,
        status: deriveStatus({ ageMs: Date.now() - stat.mtimeMs }),
        model: modelFromRecords(records),
        lastActivityAt: iso(stat.mtimeMs),
        source: 'transcript',
      }),
    )
  }
  return { harness: id, availability, sessions }
}
