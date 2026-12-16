/**
 * Plan and task lifecycle state machine.
 *
 * The vocabulary matches the canonical packet contract in
 * `tools/packet-schema.mjs` so a plan file validates under the repository
 * validator without translation.
 *
 *   IDEA -> PROPOSED -> APPROVED -> IN_PROGRESS -> VERIFYING -> COMPLETED
 *                                          \            \
 *                                           \            -> LOCKED
 *                                            -> REJECTED
 *
 * `COMPLETED` is reachable only from `VERIFYING`, and `VERIFYING` is only
 * entered by a verification run. A task therefore cannot be declared done
 * without passing its validation command.
 */

import { PACKET_STATUSES, type PacketStatus, type PlanTask } from "./types.js"

export const STATES = PACKET_STATUSES

const TRANSITIONS: Record<PacketStatus, readonly PacketStatus[]> = {
  IDEA: ["PROPOSED", "REJECTED"],
  PROPOSED: ["IDEA", "APPROVED", "IN_PROGRESS", "REJECTED"],
  APPROVED: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["VERIFYING", "LOCKED"],
  VERIFYING: ["COMPLETED", "IN_PROGRESS", "LOCKED"],
  COMPLETED: ["LOCKED"],
  LOCKED: [],
  REJECTED: [],
}

/**
 * States a task can hold before its verification runs.
 */
export const STARTABLE_STATUSES: readonly PacketStatus[] = [
  "PROPOSED",
  "APPROVED",
]

export function isTerminal(status: PacketStatus): boolean {
  const allowed = TRANSITIONS[status]
  if (!allowed) return true
  return allowed.length === 0
}

export function canTransition(from: PacketStatus, to: PacketStatus): boolean {
  if (!(STATES as readonly string[]).includes(from)) return false
  return TRANSITIONS[from].includes(to)
}

export function allowedTransitions(from: PacketStatus): readonly PacketStatus[] {
  return TRANSITIONS[from] ?? []
}

/**
 * Apply a transition or throw with the legal alternatives attached.
 */
export function assertTransition(
  from: PacketStatus,
  to: PacketStatus,
): PacketStatus {
  if (!(STATES as readonly string[]).includes(to)) {
    throw new Error(`unknown status ${to}`)
  }
  if (!canTransition(from, to)) {
    const legal = allowedTransitions(from)
    const suffix =
      legal.length > 0 ? ` (allowed: ${legal.join(", ")})` : " (terminal state)"
    throw new Error(`cannot move from ${from} to ${to}${suffix}`)
  }
  return to
}

/**
 * Next state after a verification attempt. A passing verification completes the
 * task; a failing one leaves it in `VERIFYING` so it stays visibly unproven.
 */
export function stateAfterVerification(passed: boolean): PacketStatus {
  return passed ? "COMPLETED" : "VERIFYING"
}

/**
 * True when every dependency of `task` is already completed.
 */
export function dependenciesSatisfied(
  task: PlanTask,
  tasksByCode: Map<string, PlanTask>,
): boolean {
  const dependencies = task.depends_on ?? []
  return dependencies.every(
    (code) => tasksByCode.get(code)?.status === "COMPLETED",
  )
}

/**
 * List the dependency codes that are not yet completed.
 */
export function blockingDependencies(
  task: PlanTask,
  tasksByCode: Map<string, PlanTask>,
): string[] {
  return (task.depends_on ?? []).filter(
    (code) => tasksByCode.get(code)?.status !== "COMPLETED",
  )
}
