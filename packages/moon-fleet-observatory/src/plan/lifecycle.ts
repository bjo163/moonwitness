/**
 * Task selection and closure.
 *
 * `ready` selects the tasks whose dependencies are met. `done` runs the
 * verification evidence attached to a task and closes it only when that
 * evidence is green.
 */

import { evaluateTaskEvidence } from "./checks.js"
import { requirePlan } from "./plan.js"
import { writePlan } from "./store.js"
import {
  assertTransition,
  blockingDependencies,
  dependenciesSatisfied,
  isTerminal,
  stateAfterVerification,
} from "./state.js"
import type {
  EvidenceItem,
  PacketStatus,
  PlanPacket,
  PlanTask,
} from "./types.js"

const CLOSED_STATUSES = new Set<PacketStatus>([
  "COMPLETED",
  "LOCKED",
  "REJECTED",
])

/**
 * Tasks eligible to work on: not closed, dependencies satisfied.
 */
export function selectReadyTasks(plan: PlanPacket): PlanTask[] {
  const tasks = plan.todos ?? []
  const tasksByCode = new Map(tasks.map((task) => [task.code, task]))
  return tasks.filter(
    (task) =>
      !CLOSED_STATUSES.has(task.status) &&
      dependenciesSatisfied(task, tasksByCode),
  )
}

/** A task described with its readiness and blocking dependencies. */
export interface TaskDescription {
  code: string
  title: string
  status: PacketStatus
  milestone: string
  validation: string | null
  ready: boolean
  blockedBy: string[]
}

/**
 * Describe every task with its readiness and blocking dependencies.
 */
export function describeTasks(plan: PlanPacket): TaskDescription[] {
  const tasks = plan.todos ?? []
  const tasksByCode = new Map(tasks.map((task) => [task.code, task]))
  return tasks.map((task) => ({
    code: task.code,
    title: task.title,
    status: task.status,
    milestone: task.milestone_code,
    validation: task.validation ?? null,
    ready:
      !CLOSED_STATUSES.has(task.status) &&
      dependenciesSatisfied(task, tasksByCode),
    blockedBy: blockingDependencies(task, tasksByCode),
  }))
}

/** The structured outcome of a closure attempt. */
export interface TaskOutcome {
  ok: boolean
  /** The failure reason. Absent on a successful outcome. */
  reason?: string
  taskCode?: string
  status?: PacketStatus
  message?: string
  blockedBy?: string[]
  evidence?: EvidenceItem[]
}

/** The options accepted when closing a task. */
export interface CompleteTaskOptions {
  repoRoot?: string
}

/**
 * Verify a task and close it when the evidence is green.
 *
 * Returns a structured outcome; the caller decides the exit code.
 */
export function completeTask(
  stateRoot: string,
  planId: string,
  taskCode: string,
  { repoRoot }: CompleteTaskOptions = {},
): TaskOutcome {
  const plan = requirePlan(stateRoot, planId)
  const tasks = plan.todos ?? []
  const task = tasks.find((item) => item.code === taskCode)

  if (!task) {
    return {
      ok: false,
      reason: "unknown-task",
      taskCode,
      message: `task ${taskCode} not found in plan ${planId}`,
    }
  }
  if (task.status === "COMPLETED") {
    return {
      ok: false,
      reason: "already-completed",
      taskCode,
      message: `task ${taskCode} is already completed`,
    }
  }
  if (task.status === "LOCKED") {
    return {
      ok: false,
      reason: "locked",
      taskCode,
      message: `task ${taskCode} is locked`,
    }
  }

  const tasksByCode = new Map(tasks.map((item) => [item.code, item]))
  const blockers = blockingDependencies(task, tasksByCode)
  if (blockers.length > 0) {
    return {
      ok: false,
      reason: "blocked",
      taskCode,
      message: `task ${taskCode} is blocked by ${blockers.join(", ")}`,
      blockedBy: blockers,
    }
  }

  const result = evaluateTaskEvidence(task, { rootDir: repoRoot ?? stateRoot })

  if (!result.hasEvidence) {
    return {
      ok: false,
      reason: "no-evidence",
      taskCode,
      message: `task ${taskCode} has no validation evidence; attach one with --validate before closing`,
    }
  }

  // A task is only verifiable once it has been started, so the run walks the
  // lifecycle instead of jumping straight to a terminal state.
  if (task.status === "PROPOSED") {
    assertTransition(task.status, "IN_PROGRESS")
    task.status = "IN_PROGRESS"
  }
  if (task.status === "IN_PROGRESS") {
    assertTransition(task.status, "VERIFYING")
    task.status = "VERIFYING"
  }
  if (task.status !== "VERIFYING") {
    return {
      ok: false,
      reason: "invalid-transition",
      taskCode,
      message: `task ${taskCode} is ${task.status}; only a verifying task can be closed`,
    }
  }

  const nextStatus = stateAfterVerification(result.passed)
  task.status = nextStatus
  task.updated_at = new Date().toISOString()
  task.last_verified_at = new Date().toISOString()
  task.last_verification = {
    passed: result.passed,
    evidence: result.evidence.map((item) => ({
      kind: item.kind,
      id: item.id,
      passed: item.passed,
      detail: item.detail,
    })),
  }

  writePlan(stateRoot, plan)

  return {
    ok: result.passed,
    reason: result.passed ? "completed" : "verification-failed",
    taskCode,
    status: nextStatus,
    message: result.passed
      ? `task ${taskCode} verified and completed`
      : `task ${taskCode} verification failed; status stays ${nextStatus}`,
    evidence: result.evidence,
  }
}

/**
 * Advance a task along the lifecycle.
 *
 * The transition is checked against the state table, so a task cannot jump
 * straight to a state the lifecycle does not allow.
 */
export function advanceTask(
  stateRoot: string,
  planId: string,
  taskCode: string,
  nextStatus: PacketStatus,
): TaskOutcome {
  const plan = requirePlan(stateRoot, planId)
  const task = (plan.todos ?? []).find((item) => item.code === taskCode)
  if (!task) {
    return {
      ok: false,
      reason: "unknown-task",
      message: `task ${taskCode} not found in plan ${planId}`,
    }
  }
  if (task.status === nextStatus) {
    return {
      ok: false,
      reason: "no-change",
      message: `task ${taskCode} is already ${nextStatus}`,
    }
  }

  try {
    assertTransition(task.status, nextStatus)
  } catch (error) {
    return {
      ok: false,
      reason: "invalid-transition",
      message: error instanceof Error ? error.message : String(error),
    }
  }

  task.status = nextStatus
  task.updated_at = new Date().toISOString()
  writePlan(stateRoot, plan)
  return { ok: true, taskCode, status: nextStatus, reason: 'transitioned' }
}

/** The structured outcome of closing a plan. */
export interface PlanOutcome {
  ok: boolean
  reason?: string
  planId?: string
  status?: PacketStatus
  message?: string
}

/**
 * Close out a plan whose work has finished. A plan is only complete when every
 * task reached a terminal state.
 */
export function closePlan(stateRoot: string, planId: string): PlanOutcome {
  const plan = requirePlan(stateRoot, planId)
  const tasks = plan.todos ?? []
  // A task counts as finished once it reached a closed state. `COMPLETED` is
  // closed even though it can still be moved to `LOCKED`.
  const open = tasks.filter((task) => !CLOSED_STATUSES.has(task.status))

  if (open.length > 0) {
    return {
      ok: false,
      reason: "plan-not-finished",
      message: `plan ${planId} still has ${open.length} open task(s): ${open.map((task) => task.code).join(", ")}`,
    }
  }

  plan.status = "COMPLETED"
  plan.closed_at = new Date().toISOString()
  for (const project of plan.projects ?? []) project.status = "COMPLETED"
  for (const milestone of plan.milestones ?? []) milestone.status = "COMPLETED"
  writePlan(stateRoot, plan)
  return { ok: true, planId, status: plan.status }
}
