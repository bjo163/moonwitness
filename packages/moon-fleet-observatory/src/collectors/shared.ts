/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY COLLECTORS
 *
 * Read-only readers for the local coding-agent session stores.
 *
 * Rules that every reader obeys:
 *   - A harness that is not installed is a normal condition, never an error.
 *   - Nothing is written to a harness store, and no credential file is read.
 *   - Liveness is reported with a confidence marker, because a status derived
 *     from file modification time is a heuristic, not a fact.
 */

import { readFileSync, readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

let DatabaseSync: any = null
try {
  ;({ DatabaseSync } = await import('node:sqlite'))
} catch {
  DatabaseSync = null
}

export const STATUS = {
  WORKING: 'working',
  WAITING: 'waiting',
  IDLE: 'idle',
  FINISHED: 'finished',
  UNAVAILABLE: 'unavailable',
} as const

export const CONFIDENCE = { EXACT: 'exact', APPROXIMATE: 'approximate' } as const

export type SessionStatus = (typeof STATUS)[keyof typeof STATUS]
export type StatusConfidence = (typeof CONFIDENCE)[keyof typeof CONFIDENCE]

export interface AgentTokenUsage {
  input?: number
  output?: number
  reasoning?: number
  cacheRead?: number
  turns?: number
  calls?: number
}

export interface AgentSession {
  sessionId: string | null
  harness: string
  title: string | null
  cwd: string | null
  repoScope: string | null
  status: SessionStatus
  statusConfidence: StatusConfidence
  model: string | null
  provider: string | null
  effort: string | null
  agentType: string | null
  parentSessionId: string | null
  spawnDepth: number
  role: string | null
  label: string | null
  pid: number | null
  permission: string | null
  taskType: string | null
  sandbox: string | null
  network: string | null
  startedAt?: string | null
  lastActivityAt?: string | null
  tokens: AgentTokenUsage | null
  costUsd: number | null
  source: string | null
}

export interface HarnessResult {
  harness: string
  availability: { available: boolean; reason: string | null }
  sessions: AgentSession[]
}

export interface Fleet {
  generatedAt: string
  harnesses: Array<{ id: string; available: boolean; reason: string | null; sessionCount: number }>
  counts: {
    sessions: number
    byStatus: Record<string, number>
    distinctModels: number
    harnessesAvailable: number
    harnessesTotal: number
  }
  models: Array<{ model: string; count: number }>
  sessions: AgentSession[]
}

export type FleetCollector = () => Promise<Fleet>

const HOME = os.homedir()

/* ── filesystem helpers ────────────────────────────────────────────────── */

export function statSafe(file: string): { size: number; mtimeMs: number } | null {
  try {
    const stat = statSync(file)
    return { size: stat.size, mtimeMs: stat.mtimeMs }
  } catch {
    return null
  }
}

export function exists(target: string): boolean {
  return Boolean(statSafe(target))
}

export function listFiles(dir: string, filter: (name: string) => boolean, limit = 300, maxDepth = 4): string[] {
  const out: string[] = []
  const walk = (current: string, depth: number): void => {
    if (depth > maxDepth || out.length >= limit) return
    let entries: any[] = []
    try {
      entries = readdirSync(current, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        if (['node_modules', '.git', 'cache', 'Cache', 'logs'].includes(entry.name)) continue
        walk(full, depth + 1)
      } else if (!filter || filter(entry.name)) {
        out.push(full)
      }
    }
  }
  walk(dir, 0)
  return out
}

function tailText(file: string, maxBytes = 262144): string {
  const stat = statSafe(file)
  if (!stat || stat.size === 0) return ''
  const readSize = Math.min(stat.size, maxBytes)
  const buffer = Buffer.alloc(readSize)
  let fd: number | null = null
  try {
    fd = openSync(file, 'r')
    readSync(fd, buffer, 0, readSize, stat.size - readSize)
  } catch {
    return ''
  } finally {
    if (fd !== null) {
      try {
        closeSync(fd)
      } catch {
        /* ignore */
      }
    }
  }
  return buffer.toString('utf8')
}

export function tailJsonl(file: string, maxBytes = 262144, maxLines = 400): any[] {
  const out: any[] = []
  for (const line of tailText(file, maxBytes).split(/\r?\n/)) {
    if (!line.trim()) continue
    try {
      out.push(JSON.parse(line))
    } catch {
      /* half-written line while the agent is mid-write */
    }
    if (out.length >= maxLines) break
  }
  return out
}

export function readJson(file: string): any | null {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

export function iso(ms: number | null | undefined): string | undefined {
  return ms ? new Date(ms).toISOString() : undefined
}

/**
 * Normalize a timestamp into an ISO string.
 *
 * Harnesses disagree on the timestamp format: some store an ISO string, some
 * store epoch milliseconds, and some store epoch seconds. The contract
 * requires an ISO string, so the conversion happens at the boundary.
 */
export function toIso(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') {
    // Values below this threshold are epoch seconds, not milliseconds.
    const ms = value < 1e12 ? value * 1000 : value
    const date = new Date(ms)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
  }
  if (typeof value === 'string') {
    const numeric = Number(value)
    if (!Number.isNaN(numeric) && /^\d+$/.test(value.trim())) {
      return toIso(numeric)
    }
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? null : new Date(parsed).toISOString()
  }
  return null
}

export function ageOf(isoValue: string | null | undefined): number {
  const parsed = Date.parse(isoValue ?? '')
  if (Number.isNaN(parsed)) return Number.POSITIVE_INFINITY
  return Date.now() - parsed
}

/* ── session helpers ───────────────────────────────────────────────────── */

export function deriveStatus(input: {
  ageMs: number
  terminal?: string | null
  live?: boolean
  harnessStatus?: string | null
}): SessionStatus {
  if (input.terminal) return STATUS.FINISHED
  if (input.live) return STATUS.WORKING

  const raw = String(input.harnessStatus ?? '').toLowerCase()
  if (raw) {
    if (/running|active|busy/.test(raw)) return STATUS.WORKING
    if (/await|input|pending/.test(raw)) return STATUS.WAITING
    if (/done|complete|finish|closed|stopped/.test(raw)) return STATUS.FINISHED
  }

  if (!Number.isFinite(input.ageMs)) return STATUS.IDLE
  if (input.ageMs < 120000) return STATUS.WORKING
  if (input.ageMs < 600000) return STATUS.WAITING
  if (input.ageMs < 86400000) return STATUS.IDLE
  return STATUS.FINISHED
}

export function repoScopeOf(cwd: string | null | undefined): string | null {
  if (!cwd) return null
  const parts = String(cwd)
    .replace(/\\/g, '/')
    .replace(/\/+$/, '')
    .split('/')
    .filter(Boolean)
  const last = parts[parts.length - 1]
  return last ? last : null
}

export function session(fields: Partial<AgentSession> & { harness: string }): AgentSession {
  return {
    sessionId: fields.sessionId ?? null,
    harness: fields.harness,
    title: fields.title ?? null,
    cwd: fields.cwd ?? null,
    repoScope: fields.repoScope ?? null,
    status: fields.status ?? STATUS.IDLE,
    statusConfidence: fields.statusConfidence ?? CONFIDENCE.APPROXIMATE,
    model: fields.model ?? null,
    provider: fields.provider ?? null,
    effort: fields.effort ?? null,
    agentType: fields.agentType ?? null,
    parentSessionId: fields.parentSessionId ?? null,
    spawnDepth: fields.spawnDepth ?? 0,
    role: fields.role ?? null,
    label: fields.label ?? null,
    pid: fields.pid ?? null,
    permission: fields.permission ?? null,
    taskType: fields.taskType ?? null,
    sandbox: fields.sandbox ?? null,
    network: fields.network ?? null,
    startedAt: fields.startedAt,
    lastActivityAt: fields.lastActivityAt,
    tokens: fields.tokens ?? null,
    costUsd: fields.costUsd ?? null,
    source: fields.source ?? null,
  }
}

export function openDb(file: string): any | null {
  if (!DatabaseSync) return null
  try {
    return new DatabaseSync(file, { readOnly: true })
  } catch {
    return null
  }
}

export function queryAll(db: any, sql: string): any[] {
  try {
    return db.prepare(sql).all()
  } catch {
    return []
  }
}

export function parseModel(raw: unknown): { id?: string; providerID?: string; variant?: string } | null {
  if (!raw) return null
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return { id: raw }
    }
  }
  return raw as any
}

export function modelFromRecords(records: any[]): string | null {
  for (let i = records.length - 1; i >= 0; i -= 1) {
    const record = records[i]
    const candidate =
      record?.model?.modelId ??
      record?.model_id ??
      record?.message?.model ??
      (typeof record?.model === 'string' ? record.model : null)
    if (typeof candidate === 'string' && candidate.length) return candidate
  }
  return null
}
