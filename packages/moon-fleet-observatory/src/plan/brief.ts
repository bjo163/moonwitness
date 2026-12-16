/**
 * Session briefing for coding agents.
 *
 * The output is deliberately bounded. Agent memory files are documented to
 * stay small (roughly 200 lines) because every line is paid for on every
 * task; the same budget applies here.
 */

import { blockingDependencies, dependenciesSatisfied } from "./state.js"
import { listBrainNotes, readBrainNote, readConfig } from "./store.js"
import { EMPTY_CONFIG } from "./types.js"
import type { BrainNote, DevConfig, PlanPacket } from "./types.js"

export const BRIEF_LINE_BUDGET = 150

/** The inputs a briefing is rendered from. */
export interface BriefInput {
  plan: PlanPacket | null
  notes?: BrainNote[]
  config?: DevConfig
}

/**
 * Build the briefing lines for a plan.
 */
export function buildBriefLines({
  plan,
  notes = [],
  config = EMPTY_CONFIG,
}: BriefInput): string[] {
  const lines: string[] = []

  if (!plan) {
    lines.push("# Development briefing", "")
    lines.push(
      "No active plan. Run `node cli/mw.mjs dev plan new` to start one.",
      "",
    )
    return lines
  }

  const tasks = plan.todos ?? []
  const tasksByCode = new Map(tasks.map((task) => [task.code, task]))
  const ready = tasks.filter(
    (task) =>
      task.status !== "COMPLETED" &&
      task.status !== "LOCKED" &&
      task.status !== "REJECTED" &&
      dependenciesSatisfied(task, tasksByCode),
  )
  const blocked = tasks.filter(
    (task) =>
      task.status !== "COMPLETED" &&
      task.status !== "LOCKED" &&
      task.status !== "REJECTED" &&
      !dependenciesSatisfied(task, tasksByCode),
  )

  lines.push(`# Development briefing — ${plan.title ?? plan.packet_id}`, "")
  lines.push(`- Plan: \`${plan.packet_id}\` (${plan.packet_type})`)
  lines.push(`- Plan status: ${plan.status}`)
  lines.push(
    `- Tasks: ${tasks.length} total, ${ready.length} ready, ${blocked.length} blocked`,
  )
  lines.push("")

  lines.push("## Ready tasks", "")
  if (ready.length === 0) {
    lines.push("No task is ready. Check dependencies or add a task.", "")
  } else {
    for (const task of ready) {
      lines.push(`- \`${task.code}\` ${task.title}`)
      lines.push(`  - status: ${task.status}`)
      lines.push(`  - milestone: ${task.milestone_code}`)
      if (task.validation) lines.push(`  - validation: \`${task.validation}\``)
    }
    lines.push("")
  }

  if (blocked.length > 0) {
    lines.push("## Blocked tasks", "")
    for (const task of blocked) {
      const blockers = blockingDependencies(task, tasksByCode)
      lines.push(`- \`${task.code}\` ${task.title}`)
      lines.push(`  - status: ${task.status}`)
      lines.push(`  - blocked by ${blockers.join(", ")}`)
    }
    lines.push("")
  }

  const open = tasks.filter(
    (task) => task.status !== "COMPLETED" && task.status !== "REJECTED",
  )
  if (open.length > 0) {
    lines.push("## Open tasks", "")
    for (const task of open) {
      lines.push(`- \`${task.code}\` [${task.status}] ${task.title}`)
    }
    lines.push("")
  }

  if (notes.length > 0) {
    lines.push("## Notes", "")
    for (const note of notes) {
      const title = note.attributes?.title ?? note.slug
      lines.push(`- ${title} (\`.dev/brain/${note.slug}.md\`)`)
    }
    lines.push("")
  }

  lines.push("## Repository commands", "")
  lines.push(
    "- `node cli/mw.mjs dev ready` — list tasks whose dependencies are met",
  )
  lines.push("- `node cli/mw.mjs dev done <task>` — verify and close a task")
  lines.push("- `bun run audit:rules` — constitutional audit")
  lines.push("- `bun run typecheck` — type check")
  lines.push("- `bun run test` — test suite")

  return lines
}

/**
 * Render the briefing and enforce the line budget.
 */
export function renderBrief({ plan, notes = [], config = EMPTY_CONFIG }: BriefInput): string {
  const lines = buildBriefLines({ plan, notes, config })
  if (lines.length <= BRIEF_LINE_BUDGET) return lines.join("\n")

  // Reserve the blank separator and the truncation notice inside the budget.
  const truncationNote = "_Briefing truncated to the agent context budget._"
  const available = BRIEF_LINE_BUDGET - 2
  const trimmed = lines.slice(0, available)
  trimmed.push("", truncationNote)
  return trimmed.join("\n")
}

/**
 * Collect the notes that should appear in a briefing.
 */
export function collectNotes(rootDir: string, limit = 10): BrainNote[] {
  return listBrainNotes(rootDir)
    .slice(0, limit)
    .map((slug) => readBrainNote(rootDir, slug))
    .filter((note): note is BrainNote => Boolean(note))
}

/**
 * Resolve the plan a briefing should describe: the active plan when set,
 * otherwise the most recently updated plan.
 */
export function resolveBriefPlan(
  rootDir: string,
  plans: PlanPacket[],
): { plan: PlanPacket | null; config: DevConfig } {
  const config = readConfig(rootDir)
  if (config.active_plan_id) {
    const plan = plans.find((item) => item.packet_id === config.active_plan_id)
    if (plan) return { plan, config }
  }
  return { plan: mostRecentPlan(plans) ?? null, config }
}

/**
 * Pick the plan with the newest activity rather than the alphabetically last.
 */
export function mostRecentPlan(plans: PlanPacket[]): PlanPacket | null {
  let newest: PlanPacket | null = null
  let newestAt = -Infinity
  for (const plan of plans) {
    const timestamps = [
      plan.updated_at,
      plan.created_at,
      ...(plan.todos ?? []).map(
        (task) => task.last_verified_at ?? task.created_at,
      ),
    ].filter(Boolean)
    const latest = timestamps.reduce(
      (max, value) => Math.max(max, value ? Date.parse(value) || 0 : 0),
      0,
    )
    if (latest > newestAt) {
      newestAt = latest
      newest = plan
    }
  }
  return newest
}
