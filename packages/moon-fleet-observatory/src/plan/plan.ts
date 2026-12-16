/**
 * Plan and task construction.
 *
 * A plan file is a packet that satisfies the canonical contract in
 * `tools/packet-schema.mjs`: `projects[]` -> `milestones[]` -> `todos[]`.
 * Every plan starts with one project and one milestone so a task always has a
 * valid parent, which is what the repository validator requires.
 */

import { validatePacket } from "./packet-schema.js"
import { readPlan, setActivePlan, uniquePlanId, writePlan } from "./store.js"
import { PACKET_TYPES, type PacketType, type PlanPacket, type PlanTask, type SourceCheck } from "./types.js"

export { PACKET_TYPES }

/**
 * Accept the short form used on the command line (`feature`) and normalise it
 * to the canonical contract value (`feature_packet`).
 */
export function normalizePacketType(value: unknown): PacketType | null {
  const candidate = String(value ?? "").trim()
  if ((PACKET_TYPES as readonly string[]).includes(candidate)) {
    return candidate as PacketType
  }
  const short = candidate.endsWith("_packet") ? candidate : `${candidate}_packet`
  if ((PACKET_TYPES as readonly string[]).includes(short)) {
    return short as PacketType
  }
  return null
}

/** The options accepted when creating a plan. */
export interface CreatePlanOptions {
  type: string
  title: string
  project?: string
}

export function createPlan(
  rootDir: string,
  { type, title, project = "MOONWITNESS" }: CreatePlanOptions,
): PlanPacket {
  const packetType = normalizePacketType(type)
  if (!packetType) {
    throw new Error(
      `unknown packet type "${type}" (expected one of ${PACKET_TYPES.join(", ")})`,
    )
  }
  if (!title || !title.trim()) {
    throw new Error("plan title is required")
  }

  const packetId = uniquePlanId(rootDir, title)
  const projectCode = project.toUpperCase().replace(/[^A-Z0-9_]/g, "_")
  const milestoneCode = "M1"

  const plan: PlanPacket = {
    packet_type: packetType,
    packet_id: packetId,
    status: "IDEA",
    title: title.trim(),
    created_at: new Date().toISOString(),
    approval: null,
    projects: [
      {
        code: projectCode,
        title: project.trim(),
        status: "IDEA",
      },
    ],
    milestones: [
      {
        code: milestoneCode,
        project_code: projectCode,
        title: "First milestone",
        status: "IDEA",
      },
    ],
    todos: [],
  }

  writePlan(rootDir, plan)
  setActivePlan(rootDir, packetId)
  return plan
}

/** The options accepted when appending a task to a plan. */
export interface AddTaskOptions {
  title: string
  milestone: string
  actorId?: string
  skillName?: string
  targetFile?: string
  actionType?: string
  evidenceRequired?: string
  validation?: string | null
  dependsOn?: string[]
  sourceChecks?: SourceCheck[]
}

/**
 * Append a task to a plan. The task inherits the plan's project and the
 * requested milestone.
 */
export function addTask(
  rootDir: string,
  planId: string,
  {
    title,
    milestone,
    actorId = "agent.development.orchestrator",
    skillName = "skill.development.task-lifecycle",
    targetFile = "AGENTS.md",
    actionType = "modify",
    evidenceRequired = "bun run audit:rules",
    validation = null,
    dependsOn = [],
    sourceChecks = [],
  }: AddTaskOptions,
): PlanTask {
  if (!title || !title.trim()) {
    throw new Error("task title is required")
  }

  const plan = requirePlan(rootDir, planId)
  const milestones = plan.milestones ?? []
  const milestoneEntry = milestones.find((item) => item.code === milestone)
  if (!milestoneEntry) {
    throw new Error(
      `unknown milestone "${milestone}" (available: ${milestones.map((item) => item.code).join(", ")})`,
    )
  }

  const taskCode = nextTaskCode(plan)
  const projectCode = milestoneEntry.project_code

  const task: PlanTask = {
    code: taskCode,
    title: title.trim(),
    project_code: projectCode,
    milestone_code: milestoneEntry.code,
    status: "PROPOSED",
    actor_id: actorId,
    skill_name: skillName,
    target_file: targetFile,
    action_type: actionType,
    evidence_required: evidenceRequired,
    validation,
    depends_on: dependsOn,
    source_checks: sourceChecks,
    created_at: new Date().toISOString(),
    last_verified_at: null,
    last_verification: null,
  }

  plan.todos = [...(plan.todos ?? []), task]
  writePlan(rootDir, plan)
  return task
}

export function nextTaskCode(plan: PlanPacket): string {
  const used = new Set((plan.todos ?? []).map((task) => task.code))
  let index = 1
  let candidate = `T${index}`
  while (used.has(candidate)) {
    index += 1
    candidate = `T${index}`
  }
  return candidate
}

export function requirePlan(rootDir: string, planId: string): PlanPacket {
  const plan = readPlan(rootDir, planId)
  if (!plan) {
    throw new Error(`plan "${planId}" not found`)
  }
  return plan
}

/**
 * Validate a plan against the canonical contract.
 */
export function validatePlan(plan: PlanPacket): string[] {
  return validatePacket(plan)
}
