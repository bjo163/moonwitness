/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY SQLITE READERS (PART 2)
 *
 * Harnesses whose session store is a SQLite database:
 *   copilot · qoder · workbuddy · magpie
 *
 * These read a different schema generation from part one, so they live in
 * their own module to keep both files inside the repository's line limit.
 */

import path from 'node:path'
import {
  CONFIDENCE,
  ageOf,
  deriveStatus,
  exists,
  openDb,
  queryAll,
  readJson,
  repoScopeOf,
  session,
  toIso,
  type AgentSession,
  type HarnessResult,
} from './shared.js'

export function collectCopilot(home: string): HarnessResult {
  const dbPath = path.join(home, '.copilot', 'session-store.db')
  const availability = { available: false, reason: null as string | null }
  if (!exists(dbPath)) {
    availability.reason = 'session store not found'
    return { harness: 'copilot', availability, sessions: [] }
  }

  const db = openDb(dbPath)
  if (!db) {
    availability.reason = 'node:sqlite unavailable'
    return { harness: 'copilot', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  try {
    const tables = queryAll(db, "select name from sqlite_master where type='table'").map((r) => r.name)
    if (!tables.includes('sessions')) {
      availability.reason = 'sessions table absent'
      return { harness: 'copilot', availability, sessions: [] }
    }
    availability.available = true

    const usage = new Map<string, any>()
    if (tables.includes('assistant_usage_events')) {
      for (const row of queryAll(
        db,
        'select session_id, model, agent_id, parent_tool_call_id, input_tokens, output_tokens from assistant_usage_events order by rowid desc limit 400',
      )) {
        if (!usage.has(row.session_id)) usage.set(row.session_id, row)
      }
    }

    for (const row of queryAll(
      db,
      'select id, cwd, repository, branch, summary, created_at, updated_at from sessions order by updated_at desc limit 150',
    )) {
      const usageRow = usage.get(row.id)
      sessions.push(
        session({
          sessionId: row.id,
          harness: 'copilot',
          title: row.summary ?? null,
          cwd: row.cwd ?? null,
          repoScope: repoScopeOf(row.cwd),
          status: deriveStatus({ ageMs: ageOf(row.updated_at) }),
          model: usageRow?.model ?? null,
          parentSessionId: usageRow?.parent_tool_call_id ?? null,
          spawnDepth: usageRow?.parent_tool_call_id ? 1 : 0,
          lastActivityAt: toIso(row.updated_at),
          tokens: usageRow
            ? { input: usageRow.input_tokens ?? 0, output: usageRow.output_tokens ?? 0 }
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

  return { harness: 'copilot', availability, sessions }
}

export function collectQoder(home: string): HarnessResult {
  const dbPath = path.join(home, 'AppData', 'Roaming', 'com.qoder.app.stable', 'main.sqlite')
  const availability = { available: false, reason: null as string | null }
  if (!exists(dbPath)) {
    availability.reason = 'session store not found'
    return { harness: 'qoder', availability, sessions: [] }
  }

  const db = openDb(dbPath)
  if (!db) {
    availability.reason = 'node:sqlite unavailable'
    return { harness: 'qoder', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  try {
    const tables = queryAll(db, "select name from sqlite_master where type='table'").map((r) => r.name)
    if (!tables.includes('chat_sessions')) {
      availability.reason = 'chat_sessions table absent'
      return { harness: 'qoder', availability, sessions: [] }
    }
    availability.available = true

    const active = new Set(
      tables.includes('chat_session_active_turns')
        ? queryAll(db, 'select session_id from chat_session_active_turns').map((r) => r.session_id)
        : [],
    )

    for (const row of queryAll(
      db,
      'select session_id, title, cwd, model, owner_session_id, origin_session_id, updated_at from chat_sessions order by updated_at desc limit 120',
    )) {
      const live = active.has(row.session_id)
      sessions.push(
        session({
          sessionId: row.session_id,
          harness: 'qoder',
          title: row.title ?? null,
          cwd: row.cwd ?? null,
          repoScope: repoScopeOf(row.cwd),
          status: deriveStatus({ ageMs: ageOf(row.updated_at), live }),
          statusConfidence: live ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
          model: row.model ?? null,
          parentSessionId: row.owner_session_id ?? row.origin_session_id ?? null,
          spawnDepth: row.owner_session_id ?? row.origin_session_id ? 1 : 0,
          lastActivityAt: toIso(row.updated_at),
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

  return { harness: 'qoder', availability, sessions }
}

export function collectWorkbuddy(home: string): HarnessResult {
  const dbPath = path.join(home, '.workbuddy-ai', 'workbuddy.db')
  const availability = { available: false, reason: null as string | null }
  if (!exists(dbPath)) {
    availability.reason = 'session store not found'
    return { harness: 'workbuddy', availability, sessions: [] }
  }

  const db = openDb(dbPath)
  if (!db) {
    availability.reason = 'node:sqlite unavailable'
    return { harness: 'workbuddy', availability, sessions: [] }
  }

  const sessions: AgentSession[] = []
  try {
    const tables = queryAll(db, "select name from sqlite_master where type='table'").map((r) => r.name)
    if (!tables.includes('sessions')) {
      availability.reason = 'sessions table absent'
      return { harness: 'workbuddy', availability, sessions: [] }
    }
    availability.available = true

    for (const row of queryAll(
      db,
      'select id, cwd, model, status, title, thought_level, last_activity_at, updated_at from sessions order by updated_at desc limit 120',
    )) {
      const lastActivity = toIso(row.last_activity_at ?? row.updated_at)
      sessions.push(
        session({
          sessionId: row.id,
          harness: 'workbuddy',
          title: row.title ?? null,
          cwd: row.cwd ?? null,
          repoScope: repoScopeOf(row.cwd),
          status: deriveStatus({
            ageMs: ageOf(lastActivity),
            harnessStatus: row.status,
          }),
          statusConfidence: row.status ? CONFIDENCE.EXACT : CONFIDENCE.APPROXIMATE,
          model: row.model ?? null,
          effort: row.thought_level ?? null,
          lastActivityAt: lastActivity,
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

  return { harness: 'workbuddy', availability, sessions }
}

/**
 * Magpie is a gateway rather than a harness. It exposes the roster of
 * installed agents and the aggregate model usage, not per-session records.
 *
 * The gateway total is attributed once, to a single roster entry, because
 * summing it across the roster would report the same consumption many times
 * over. The remaining entries carry their configured model but no usage.
 */
export function collectMagpie(home: string): HarnessResult {
  const availability = { available: false, reason: null as string | null }
  const state = readJson(path.join(home, '.cache', 'magpie', 'usage-tree', 'today.json'))
  const roster = readJson(path.join(home, '.cache', 'magpie', 'agents-state.json'))
  if (!state && !roster) {
    availability.reason = 'no roster or usage tree'
    return { harness: 'magpie', availability, sessions: [] }
  }

  availability.available = true
  const agents = roster?.state?.agents ?? []
  const summary = state?.data?.summary ?? null

  const sessions = agents.map((agent: any, index: number) => {
    const fields = agent.fields ?? []
    // The gateway total belongs to the gateway, not to each roster entry.
    const carriesUsage = index === 0
    return session({
      sessionId: `magpie:${agent.id}`,
      harness: 'magpie',
      title: agent.name ?? agent.id,
      status: 'idle',
      statusConfidence: CONFIDENCE.EXACT,
      model: fields.find((f: any) => f.key === 'model')?.value ?? null,
      effort: fields.find((f: any) => f.key === 'effort')?.value ?? null,
      agentType: agent.id,
      label: agent.path ?? null,
      lastActivityAt: toIso(state?.data?.generatedAt),
      tokens: carriesUsage && summary
        ? {
            input: summary.input ?? 0,
            output: summary.output ?? 0,
            reasoning: summary.reasoning ?? 0,
            cacheRead: summary.cacheRead ?? 0,
            calls: summary.calls ?? 0,
          }
        : null,
      costUsd: carriesUsage && summary ? (summary.cost ?? null) : null,
      source: 'agents-state',
    })
  })

  return { harness: 'magpie', availability, sessions }
}

