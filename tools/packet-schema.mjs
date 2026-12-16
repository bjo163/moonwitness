/**
 * Canonical plan/task packet contract.
 *
 * Single source of truth for packet validation. The repository validator
 * (`tools/validate-prompt-packets.mjs`) and the dev-time CLI (`cli/dev/`) both
 * read this module so the contract cannot drift between them.
 *
 * The vocabulary extends the original prompt-packet schema with the two fields
 * the dev-time lifecycle needs: per-task `depends_on` edges and an explicit
 * `validation` command.
 */

export const PACKET_TYPES = ["brainstorm_packet", "feature_packet", "audit_packet"]

export const PACKET_STATUSES = [
  "IDEA",
  "PROPOSED",
  "APPROVED",
  "IN_PROGRESS",
  "VERIFYING",
  "COMPLETED",
  "LOCKED",
  "REJECTED",
]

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
export function validatePacket(packet) {
  if (!packet || typeof packet !== "object" || Array.isArray(packet)) {
    return ["packet must be a JSON object"]
  }

  const failures = []

  for (const field of ["packet_type", "packet_id", "status"]) {
    if (!packet[field]) failures.push(`missing ${field}`)
  }
  if (!PACKET_TYPES.includes(packet.packet_type)) failures.push("invalid packet_type")
  if (!PACKET_STATUSES.includes(packet.status)) failures.push("invalid status")

  if (packet.status === "APPROVED") {
    const approval = packet.approval
    const complete =
      approval &&
      approval.status === "APPROVED" &&
      APPROVAL_REQUIRED_FIELDS.every((field) => Boolean(approval[field]))
    if (!complete) failures.push("approved packet lacks complete approval record")
  }

  const projects = new Set((packet.projects ?? []).map((item) => item.code))
  const milestones = new Set((packet.milestones ?? []).map((item) => item.code))

  for (const milestone of packet.milestones ?? []) {
    if (!projects.has(milestone.project_code)) {
      failures.push(`milestone ${milestone.code} has no project parent`)
    }
  }

  const todoCodes = new Set()
  for (const todo of packet.todos ?? []) {
    todoCodes.add(todo.code)
  }

  for (const todo of packet.todos ?? []) {
    if (!projects.has(todo.project_code) || !milestones.has(todo.milestone_code)) {
      failures.push(`todo ${todo.code} has invalid parent`)
    }
    for (const field of TODO_REQUIRED_FIELDS) {
      if (!todo[field]) failures.push(`todo ${todo.code} missing ${field}`)
    }
    for (const dependency of todo.depends_on ?? []) {
      if (!todoCodes.has(dependency)) {
        failures.push(`todo ${todo.code} depends on unknown task ${dependency}`)
      }
    }
  }

  return failures
}
