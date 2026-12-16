/**
 * Canonical plan/task packet contract.
 *
 * Ported from `tools/packet-schema.mjs`, which remains the repository-level
 * single source of truth for the validator. This module carries the same
 * vocabulary and the same exported names so the plan lifecycle can validate a
 * packet without crossing the package boundary.
 *
 * The vocabulary extends the original prompt-packet schema with the two fields
 * the dev-time lifecycle needs: per-task `depends_on` edges and an explicit
 * `validation` command.
 */

import {
  PACKET_STATUSES,
  PACKET_TYPES,
  type PacketDraft,
} from "./types.js"

export { PACKET_TYPES, PACKET_STATUSES }

export const TODO_REQUIRED_FIELDS = [
  "actor_id",
  "skill_name",
  "target_file",
  "action_type",
  "evidence_required",
]

export const APPROVAL_REQUIRED_FIELDS = [
  "status",
  "approved_by",
  "approved_at",
  "approved_feature_id",
]

/**
 * Validate a packet object. Returns a list of human-readable failure
 * descriptions without any file prefix; the caller adds its own context.
 */
export function validatePacket(packet: unknown): string[] {
  if (!packet || typeof packet !== "object" || Array.isArray(packet)) {
    return ["packet must be a JSON object"]
  }

  const draft = packet as PacketDraft
  const failures: string[] = []

  for (const field of ["packet_type", "packet_id", "status"]) {
    if (!draft[field]) failures.push(`missing ${field}`)
  }
  if (!(PACKET_TYPES as readonly string[]).includes(draft.packet_type ?? "")) {
    failures.push("invalid packet_type")
  }
  if (!(PACKET_STATUSES as readonly string[]).includes(draft.status ?? "")) {
    failures.push("invalid status")
  }

  if (draft.status === "APPROVED") {
    const approval = draft.approval
    const complete =
      Boolean(approval) &&
      approval?.status === "APPROVED" &&
      APPROVAL_REQUIRED_FIELDS.every((field) => Boolean(approval?.[field]))
    if (!complete) failures.push("approved packet lacks complete approval record")
  }

  const projects = new Set((draft.projects ?? []).map((item) => item.code))
  const milestones = new Set((draft.milestones ?? []).map((item) => item.code))

  for (const milestone of draft.milestones ?? []) {
    if (!projects.has(milestone.project_code)) {
      failures.push(`milestone ${milestone.code} has no project parent`)
    }
  }

  const todoCodes = new Set<string | undefined>()
  for (const todo of draft.todos ?? []) {
    todoCodes.add(todo.code)
  }

  for (const todo of draft.todos ?? []) {
    if (
      !projects.has(todo.project_code) ||
      !milestones.has(todo.milestone_code)
    ) {
      failures.push(`todo ${todo.code} has invalid parent`)
    }
    for (const field of TODO_REQUIRED_FIELDS) {
      if (!todo[field]) failures.push(`todo ${todo.code} missing ${field}`)
    }
    for (const dependency of todo.depends_on ?? []) {
      if (!todoCodes.has(dependency)) {
        failures.push(
          `todo ${todo.code} depends on unknown task ${dependency}`,
        )
      }
    }
  }

  return failures
}
