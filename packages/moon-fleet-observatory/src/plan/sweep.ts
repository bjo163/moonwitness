/**
 * Archive finished work.
 *
 * The repository keeps no stale drafts in its tree, and the development state
 * is committed. Without a sweep, a plan file would grow one entry per task
 * forever and a finished plan would still read as open.
 *
 * Sweeping is conservative: a task is only removed when it is finished and no
 * live task still depends on it.
 */

import fs from "node:fs"
import path from "node:path"

import { isTerminal } from "./state.js"
import { listPlans, readPlan, writePlan } from "./store.js"
import type { PacketStatus, PlanPacket, PlanTask } from "./types.js"

const CLOSED_STATUSES = new Set<PacketStatus>([
  "COMPLETED",
  "LOCKED",
  "REJECTED",
])

/** What may be pruned from a plan, and what must be kept. */
export interface SweepAnalysis {
  removable: PlanTask[]
  retained: PlanTask[]
  allFinished: boolean
}

/** The outcome of sweeping one plan. */
export interface SweepPlanResult {
  planId: string
  ok: boolean
  reason?: string
  applied?: boolean
  removed: string[] | number
  removableCount?: number
  retainedCount?: number
  planFinished?: boolean
}

/** The outcome of moving an archived plan out of the live directory. */
export interface ArchivePlanResult {
  ok: boolean
  reason?: string
  message?: string
  archived?: string
  path?: string
}

/**
 * Decide what may be pruned from a plan.
 *
 * A completed task that another task depends on stays in place, because
 * removing it would change the readiness of its dependents.
 */
export function planSweepPlan(plan: PlanPacket): SweepAnalysis {
  const tasks = plan.todos ?? []
  const dependedOn = new Set<string>()
  for (const task of tasks) {
    for (const dependency of task.depends_on ?? []) dependedOn.add(dependency)
  }

  const removable: PlanTask[] = []
  const retained: PlanTask[] = []

  for (const task of tasks) {
    const finished = CLOSED_STATUSES.has(task.status)
    const stillNeeded = dependedOn.has(task.code)
    if (finished && !stillNeeded) {
      removable.push(task)
    } else {
      retained.push(task)
    }
  }

  const allFinished = tasks.length > 0 && retained.length === 0
  return { removable, retained, allFinished }
}

/**
 * Sweep one plan. Returns what changed.
 */
export function sweepPlan(
  stateRoot: string,
  planId: string,
  { apply = false }: { apply?: boolean } = {},
): SweepPlanResult {
  const plan = readPlan(stateRoot, planId)
  if (!plan) {
    return { planId, ok: false, reason: "unknown-plan", removed: 0 }
  }

  const analysis = planSweepPlan(plan)
  const removals = analysis.removable.map((task) => task.code)

  if (!apply || removals.length === 0) {
    return {
      planId,
      ok: true,
      applied: false,
      removed: removals,
      removableCount: removals.length,
      retainedCount: analysis.retained.length,
      planFinished: analysis.allFinished,
    }
  }

  plan.todos = analysis.retained
  plan.updated_at = new Date().toISOString()

  if (analysis.allFinished && !CLOSED_STATUSES.has(plan.status)) {
    plan.status = "COMPLETED"
    plan.closed_at = new Date().toISOString()
  }

  writePlan(stateRoot, plan)
  return {
    planId,
    ok: true,
    applied: true,
    removed: removals,
    removableCount: removals.length,
    retainedCount: analysis.retained.length,
    planFinished: analysis.allFinished,
  }
}

/** The aggregate outcome of sweeping every plan in the state. */
export interface SweepAllResult {
  results: SweepPlanResult[]
  removedTotal: number
  finishedPlans: string[]
}

/**
 * Sweep every plan in the state.
 */
export function sweepAll(
  stateRoot: string,
  { apply = false }: { apply?: boolean } = {},
): SweepAllResult {
  const results = listPlans(stateRoot).map((planId) =>
    sweepPlan(stateRoot, planId, { apply }),
  )
  return {
    results,
    removedTotal: results.reduce(
      (sum, result) => sum + (result.removableCount ?? 0),
      0,
    ),
    finishedPlans: results
      .filter((result) => result.planFinished)
      .map((result) => result.planId),
  }
}

/**
 * Move an archived plan out of the live directory.
 */
export function archivePlan(
  stateRoot: string,
  planId: string,
): ArchivePlanResult {
  const plan = readPlan(stateRoot, planId)
  if (!plan) {
    return { ok: false, reason: "unknown-plan" }
  }

  const analysis = planSweepPlan(plan)
  if (analysis.retained.length > 0) {
    return {
      ok: false,
      reason: "plan-not-finished",
      message: `plan ${planId} still has ${analysis.retained.length} open or depended-on task(s)`,
    }
  }

  const archiveDir = path.join(stateRoot, ".dev", "archive")
  fs.mkdirSync(archiveDir, { recursive: true })

  const source = path.join(stateRoot, ".dev", "plans", `${planId}.json`)
  const target = path.join(archiveDir, `${planId}.json`)
  if (fs.existsSync(source)) fs.renameSync(source, target)

  return { ok: true, archived: planId, path: path.relative(stateRoot, target) }
}
