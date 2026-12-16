/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY COLLECTORS
 *
 * Public collector surface. Every reader is read-only and every harness is
 * optional: a missing store produces an `unavailable` entry, never an error.
 */

import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  collectAntigravity,
  collectCursor,
  collectOpencode,
  collectXkcode,
} from './readers-sqlite.js'
import {
  collectCopilot,
  collectMagpie,
  collectQoder,
  collectWorkbuddy,
} from './readers-sqlite-2.js'
import { collectClaudeCode, collectCodex } from './readers-jsonl.js'
import { STATUS, type Fleet, type HarnessResult } from './shared.js'

export * from './shared.js'

const HOME = process.env.USERPROFILE ?? process.env.HOME ?? ''

function collectorsFor(home: string): Array<() => HarnessResult> {
  return [
    () => collectXkcode(home),
    () => collectCodex(home),
    () => collectClaudeCode(home),
    () => collectAntigravity(home),
    () => collectMagpie(home),
    () => collectOpencode(home),
    () => collectCursor(home),
    () => collectCopilot(home),
    () => collectQoder(home),
    () => collectWorkbuddy(home),
  ]
}

/**
 * Collect every session the machine can report on.
 */
export async function collectFleet(options: { home?: string } = {}): Promise<Fleet> {
  const home = options.home ?? HOME
  const results: HarnessResult[] = []
  for (const collector of collectorsFor(home)) {
    try {
      results.push(collector())
    } catch (error) {
      results.push({
        harness: 'unknown',
        availability: { available: false, reason: (error as Error).message },
        sessions: [],
      })
    }
  }

  const sessions = results.flatMap((result) => result.sessions)
  const byStatus: Record<string, number> = {
    [STATUS.WORKING]: 0,
    [STATUS.WAITING]: 0,
    [STATUS.IDLE]: 0,
    [STATUS.FINISHED]: 0,
    [STATUS.UNAVAILABLE]: 0,
  }
  for (const item of sessions) byStatus[item.status] = (byStatus[item.status] ?? 0) + 1

  const models = new Map<string, number>()
  for (const item of sessions) {
    if (!item.model) continue
    models.set(item.model, (models.get(item.model) ?? 0) + 1)
  }

  return {
    generatedAt: new Date().toISOString(),
    harnesses: results.map((result) => ({
      id: result.harness,
      available: result.availability.available,
      reason: result.availability.reason,
      sessionCount: result.sessions.length,
    })),
    counts: {
      sessions: sessions.length,
      byStatus,
      distinctModels: models.size,
      harnessesAvailable: results.filter((result) => result.availability.available).length,
      harnessesTotal: results.length,
    },
    models: [...models.entries()]
      .map(([model, count]) => ({ model, count }))
      .sort((a, b) => b.count - a.count),
    sessions,
  }
}

/* ── registry topology ─────────────────────────────────────────────────── */

export interface RegistryStats {
  agents: number
  skills: number
  rules: number
  schedules: number
  agentsByScope: Record<string, number>
}

export function collectRegistry(rootDir: string): { stats: RegistryStats } {
  const dir = path.join(rootDir, '.agents', 'registry')
  const read = (name: string): any[] => {
    try {
      return JSON.parse(readFileSync(path.join(dir, name), 'utf8')).entries ?? []
    } catch {
      return []
    }
  }
  const agents = read('agents.json')
  const skills = read('skills.json')
  const rules = read('rules.json')
  const schedules = read('schedules.json')

  const agentsByScope: Record<string, number> = {}
  for (const agent of agents) {
    agentsByScope[agent.scope] = (agentsByScope[agent.scope] ?? 0) + 1
  }

  return {
    stats: {
      agents: agents.length,
      skills: skills.length,
      rules: rules.length,
      schedules: schedules.length,
      agentsByScope,
    },
  }
}

/* ── lineage graph ─────────────────────────────────────────────────────── */

export interface LineageNode {
  id: string
  harness: string
  title: string | null
  model: string | null
  status: string
  depth: number
  cwd: string | null
  lastActivityAt?: string
}

export interface LineageEdge {
  from: string
  to: string
  resolved: boolean
}

export function buildLineage(sessions: any[]): { nodes: LineageNode[]; edges: LineageEdge[] } {
  const byId = new Map(sessions.map((item) => [item.sessionId, item]))
  const nodes: LineageNode[] = sessions.map((item) => ({
    id: item.sessionId ?? '',
    harness: item.harness,
    title: item.title ?? null,
    model: item.model ?? null,
    status: item.status,
    depth: item.spawnDepth ?? 0,
    cwd: item.cwd ?? null,
    lastActivityAt: item.lastActivityAt,
  }))

  const edges: LineageEdge[] = []
  for (const item of sessions) {
    if (!item.parentSessionId) continue
    edges.push({
      from: item.parentSessionId,
      to: item.sessionId ?? '',
      resolved: byId.has(item.parentSessionId),
    })
  }
  return { nodes, edges }
}
