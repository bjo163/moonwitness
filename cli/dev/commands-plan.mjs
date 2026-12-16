/**
 * Plan and note commands.
 *
 * Split out of the router so each file keeps one responsibility and stays
 * within the repository size limit.
 */

import fs from "node:fs"
import path from "node:path"
import { readFlag, readBooleanFlag } from "./args.mjs"
import {
  closePlan,
  createPlan,
  listBrainNotes,
  listPlans,
  readBrainNote,
  readConfig,
  readPlan,
  setActivePlan,
  slugify,
  writeBrainNote,
} from "@moon/fleet-observatory/plan"
import { importReport } from "./import.mjs"

/**
 * Resolve the plan a command targets.
 *
 * An explicit flag wins, then the active plan, then the most recently used
 * plan. The fallback is chronological rather than alphabetical, because a
 * filename ordering is not a meaningful notion of recency.
 */
export function resolvePlanId(stateRoot, flags) {
  const explicit = readFlag(flags, "plan")
  if (explicit) return explicit

  const config = readConfig(stateRoot)
  if (config.active_plan_id) return config.active_plan_id

  const plans = listPlans(stateRoot)
  if (plans.length === 0) {
    throw new Error("no plan found; run `node cli/mw.mjs dev plan new` first")
  }
  return mostRecentPlanId(stateRoot, plans)
}

/**
 * Pick the plan with the newest activity.
 */
export function mostRecentPlanId(stateRoot, planIds) {
  let newest = planIds[0]
  let newestAt = -Infinity

  for (const planId of planIds) {
    const plan = readPlan(stateRoot, planId)
    if (!plan) continue
    const latest = latestActivity(plan)
    if (latest > newestAt) {
      newestAt = latest
      newest = planId
    }
  }
  return newest
}

/**
 * The newest timestamp recorded anywhere in a plan.
 */
export function latestActivity(plan) {
  const timestamps = [
    plan.updated_at,
    plan.created_at,
    ...(plan.todos ?? []).map((task) => task.last_verified_at ?? task.created_at),
  ].filter(Boolean)

  return timestamps.reduce((max, value) => Math.max(max, Date.parse(value) || 0), 0)
}

export function commandPlan({ stateRoot, log, positional, flags }) {
  const action = positional[1]

  if (action === "import") return commandPlanImport({ stateRoot, log, flags })
  if (action === "list") return commandPlanList({ stateRoot, log, flags })
  if (action === "use") return commandPlanUse({ stateRoot, log, positional })
  if (action === "close") return commandPlanClose({ stateRoot, log, positional })

  if (action !== "new") {
    throw new Error("usage: dev plan <new|list|use|close|import> (see `dev help`)")
  }

  const type = readFlag(flags, "type")
  const title = readFlag(flags, "title")
  if (!type) throw new Error("--type is required (brainstorm|feature|audit)")
  if (!title) throw new Error("--title is required")

  const plan = createPlan(stateRoot, {
    type,
    title,
    project: readFlag(flags, "project", "MOONWITNESS"),
  })

  log(`Created plan ${plan.packet_id} (${plan.packet_type})`)
  log(`  project: ${plan.projects[0].code}`)
  log(`  milestone: ${plan.milestones[0].code}`)
  log("")
  log(
    `Next: node cli/mw.mjs dev task add ${plan.packet_id} --milestone ${plan.milestones[0].code} --title "..."`,
  )
  return { ok: true, planId: plan.packet_id }
}

function commandPlanImport({ stateRoot, log, flags }) {
  const file = readFlag(flags, "file")
  if (!file) throw new Error("--file is required (path to a research report)")

  const filePath = path.resolve(process.cwd(), file)
  if (!fs.existsSync(filePath)) {
    throw new Error(`report not found: ${filePath}`)
  }

  const markdown = fs.readFileSync(filePath, "utf8")
  const result = importReport(stateRoot, markdown, {
    title: readFlag(flags, "title", "Imported research tasks"),
    type: readFlag(flags, "type", "audit"),
    project: readFlag(flags, "project", "MOONWITNESS"),
  })

  log(`Imported ${result.cards.length} task card(s) into plan ${result.plan.packet_id}`)
  for (const card of result.cards) {
    log(`  ${card.id}  ${card.title}`)
  }

  if (result.failures.length > 0) {
    log("")
    log("The imported plan does not satisfy the packet contract:")
    for (const failure of result.failures) log(`  - ${failure}`)
    process.exitCode = 2
    return { ok: false, reason: "invalid-packet" }
  }

  log("")
  log("Validate with: bun run prompt:validate:dev")
  return { ok: true, planId: result.plan.packet_id, imported: result.cards.length }
}

function commandPlanList({ stateRoot, log, flags }) {
  const config = readConfig(stateRoot)
  const planIds = listPlans(stateRoot)

  if (readBooleanFlag(flags, "json")) {
    const payload = {
      active_plan_id: config.active_plan_id ?? null,
      plans: planIds.map((planId) => {
        const plan = readPlan(stateRoot, planId)
        const tasks = plan?.todos ?? []
        return {
          packet_id: planId,
          title: plan?.title ?? planId,
          status: plan?.status ?? "IDEA",
          counts: {
            total: tasks.length,
            ready: tasks.filter((task) => task.status === "COMPLETED").length,
            completed: tasks.filter((task) => task.status === "COMPLETED").length,
          },
        }
      }),
    }
    log(JSON.stringify(payload, null, 2))
    return { ok: true, count: planIds.length }
  }

  if (planIds.length === 0) {
    log("No plan yet. Create one with `node cli/mw.mjs dev plan new`.")
    return { ok: true, count: 0 }
  }

  log(`${planIds.length} plan(s):`)
  for (const planId of planIds) {
    const plan = readPlan(stateRoot, planId)
    const tasks = plan?.todos ?? []
    const done = tasks.filter((task) => task.status === "COMPLETED").length
    const marker = planId === config.active_plan_id ? "*" : " "
    log(
      `  ${marker} ${planId.padEnd(28)} ${String(done).padStart(3)}/${String(tasks.length).padEnd(3)} done  [${plan?.status ?? "IDEA"}]`,
    )
  }
  log("")
  log("* marks the active plan")
  return { ok: true, count: planIds.length }
}

function commandPlanUse({ stateRoot, log, positional }) {
  const planId = positional[2]
  if (!planId) throw new Error("usage: dev plan use <plan_id>")

  const planIds = listPlans(stateRoot)
  if (!planIds.includes(planId)) {
    throw new Error(`plan "${planId}" not found (available: ${planIds.join(", ") || "none"})`)
  }

  setActivePlan(stateRoot, planId)
  log(`Active plan is now ${planId}`)
  return { ok: true, planId }
}

function commandPlanClose({ stateRoot, log, positional }) {
  const planId = positional[2]
  if (!planId) throw new Error("usage: dev plan close <plan_id>")

  const result = closePlan(stateRoot, planId)
  if (!result.ok) {
    log(`Plan ${planId} was not closed: ${result.message}`)
    process.exitCode = 1
    return { ok: false, reason: result.reason }
  }

  log(`Plan ${planId} closed.`)
  return { ok: true, planId }
}

export function commandBrain({ stateRoot, log, positional, flags }) {
  const action = positional[1]

  if (action === "list") {
    const notes = listBrainNotes(stateRoot)
    if (notes.length === 0) {
      log("No note recorded yet.")
      return { ok: true, count: 0 }
    }
    for (const slug of notes) {
      const note = readBrainNoteSafe(stateRoot, slug)
      log(`  ${slug.padEnd(32)} ${note?.attributes?.title ?? ""}`)
    }
    return { ok: true, count: notes.length }
  }

  if (action !== "add") {
    throw new Error("usage: dev brain <add|list> (see `dev help`)")
  }

  const title = positional[2] ?? readFlag(flags, "title")
  if (!title) throw new Error("a note title is required")

  const slug = slugify(title)
  writeBrainNote(stateRoot, slug, {
    attributes: {
      slug,
      title,
      created: new Date().toISOString().slice(0, 10),
      tags: readFlag(flags, "tags", ""),
      status: readFlag(flags, "status", "active"),
    },
    body: readFlag(flags, "body", ""),
  })

  log(`Recorded note ${slug}.`)
  return { ok: true, slug }
}

function readBrainNoteSafe(stateRoot, slug) {
  try {
    return readBrainNote(stateRoot, slug)
  } catch {
    return null
  }
}
