/**
 * Task, readiness, and status commands.
 *
 * Split out of the router so each file keeps one responsibility and stays
 * within the repository size limit.
 */

import { readFlag, readBooleanFlag } from "./args.mjs"
import {
  advanceTask,
  addTask,
  completeTask,
  describeTasks,
  requirePlan,
  selectReadyTasks,
} from "@moon/fleet-observatory/plan"
import { resolvePlanId } from "./commands-plan.mjs"

/**
 * The task states a command can move a task into.
 */
export const TASK_TRANSITIONS = {
  approve: "APPROVED",
  start: "IN_PROGRESS",
  reject: "REJECTED",
  lock: "LOCKED",
}

export function commandTask({ stateRoot, log, positional, flags }) {
  const action = positional[1]

  if (action && action !== "add" && action in TASK_TRANSITIONS) {
    return commandTaskTransition({ stateRoot, log, positional, flags, action })
  }

  if (action !== "add") {
    throw new Error("usage: dev task <add|approve|start|reject|lock> (see `dev help`)")
  }

  const planId = positional[2] ?? resolvePlanId(stateRoot, flags)
  const title = readFlag(flags, "title")
  if (!title) throw new Error("--title is required")

  const milestone = readFlag(flags, "milestone", "M1")
  const dependsOn = readFlag(flags, "depends-on")
  const task = addTask(stateRoot, planId, {
    title,
    milestone,
    actorId: readFlag(flags, "actor", "agent.development.orchestrator"),
    skillName: readFlag(flags, "skill", "skill.development.task-lifecycle"),
    targetFile: readFlag(flags, "target", "AGENTS.md"),
    actionType: readFlag(flags, "action", "modify"),
    evidenceRequired: readFlag(flags, "evidence", "bun run audit:rules"),
    validation: readFlag(flags, "validate", null),
    dependsOn: dependsOn
      ? dependsOn.split(",").map((item) => item.trim()).filter(Boolean)
      : [],
  })

  log(`Added task ${task.code} to plan ${planId}`)
  log(`  title: ${task.title}`)
  log(`  status: ${task.status}`)
  if (task.validation) log(`  validation: ${task.validation}`)
  return { ok: true, taskCode: task.code }
}

function commandTaskTransition({ stateRoot, log, positional, flags, action }) {
  const taskCode = positional[2]
  if (!taskCode) throw new Error(`usage: dev task ${action} <task_code>`)

  const planId = resolvePlanId(stateRoot, flags)
  const result = advanceTask(stateRoot, planId, taskCode, TASK_TRANSITIONS[action])

  if (!result.ok) {
    log(`Task ${taskCode} was not moved: ${result.message}`)
    process.exitCode = 1
    return { ok: false, reason: result.reason }
  }

  log(`Task ${taskCode} is now ${result.status}.`)
  return { ok: true, taskCode, status: result.status }
}

export function commandReady({ stateRoot, log, flags }) {
  const planId = resolvePlanId(stateRoot, flags)
  const plan = requirePlan(stateRoot, planId)

  const ready = selectReadyTasks(plan)
  const described = describeTasks(plan)

  if (readBooleanFlag(flags, "json")) {
    log(JSON.stringify({ plan_id: planId, ready, tasks: described }, null, 2))
    return { ok: true, count: ready.length }
  }

  log(`Plan ${planId}: ${ready.length} ready of ${described.length} tasks`)
  if (ready.length === 0) {
    log("")
    log("No task is ready. Every task is closed or still waiting on a dependency.")
    return { ok: true, count: 0 }
  }

  log("")
  for (const task of ready) {
    log(`  ${task.code}  ${task.title}`)
    log(`      status: ${task.status}  milestone: ${task.milestone_code}`)
    if (task.validation) log(`      validation: ${task.validation}`)
  }
  return { ok: true, count: ready.length }
}

export function commandDone({ stateRoot, repoRoot, log, positional, flags }) {
  const taskCode = positional[1]
  if (!taskCode) throw new Error("usage: dev done <task_code> [--plan <plan_id>]")

  const planId = resolvePlanId(stateRoot, flags)
  // The verification command runs against the repository, while the plan
  // state may live in a different directory.
  const result = completeTask(stateRoot, planId, taskCode, { repoRoot: repoRoot ?? stateRoot })

  if (result.ok) {
    log(`Task ${taskCode} verified and completed.`)
    for (const item of result.evidence ?? []) {
      log(`  [pass] ${item.kind}: ${item.id}`)
    }
    return { ok: true }
  }

  log(`Task ${taskCode} was not closed: ${result.message}`)
  for (const item of result.evidence ?? []) {
    log(`  [${item.passed ? "pass" : "fail"}] ${item.kind}: ${item.id} — ${item.detail}`)
    if (!item.passed && item.output) {
      for (const line of item.output.split(/\r?\n/).slice(-12)) {
        log(`         ${line}`)
      }
    }
  }
  process.exitCode = 1
  return { ok: false, reason: result.reason }
}

export function commandStatus({ stateRoot, log, flags }) {
  const planId = resolvePlanId(stateRoot, flags)
  const plan = requirePlan(stateRoot, planId)
  const tasks = describeTasks(plan)

  if (readBooleanFlag(flags, "json")) {
    log(
      JSON.stringify(
        {
          plan_id: planId,
          title: plan.title,
          status: plan.status,
          counts: {
            total: tasks.length,
            ready: tasks.filter((task) => task.ready).length,
            completed: tasks.filter((task) => task.status === "COMPLETED").length,
          },
          tasks,
        },
        null,
        2,
      ),
    )
    return { ok: true }
  }

  log(`Plan ${planId}: ${plan.title ?? ""}`)
  log(`  status: ${plan.status}`)
  log(`  tasks: ${tasks.length}`)
  log("")
  for (const task of tasks) {
    const blocker =
      task.blockedBy.length > 0 ? ` (blocked by ${task.blockedBy.join(", ")})` : ""
    log(`  ${task.code.padEnd(6)} ${task.status.padEnd(12)} ${task.title}${blocker}`)
  }
  return { ok: true }
}
