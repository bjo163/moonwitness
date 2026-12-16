/**
 * Dev lifecycle command router.
 *
 * The router only dispatches. Each command family lives in its own module so
 * no file grows past the repository size limit.
 *
 *   commands-plan.mjs   plan and note commands
 *   commands-task.mjs   task, readiness, and status commands
 *
 * The development state lives in `@moon/fleet-observatory`, which owns the
 * plan contract, the task lifecycle, and the read-only state server. The
 * console in `apps/dev-console` renders that state.
 *
 * `--root <path>` redirects the development state to another directory. The
 * validation evidence always resolves against the repository root, so a
 * relocated state still verifies against the real workspace.
 */

import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs, readFlag, readBooleanFlag } from "./args.mjs"
import { commandBrain, commandPlan, resolvePlanId } from "./commands-plan.mjs"
import {
  commandDone,
  commandReady,
  commandStatus,
  commandTask,
} from "./commands-task.mjs"
import {
  collectNotes,
  renderBrief,
  resolveBriefPlan,
} from "@moon/fleet-observatory/plan"
import {
  archivePlan,
  ensureDevLayout,
  isInitialized,
  listPlans,
  readPlan,
  sweepAll,
} from "@moon/fleet-observatory/plan"

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(HERE, "..", "..")

export function runDev(argv = [], { rootDir = REPO_ROOT, log = console.log } = {}) {
  const { positional, flags } = parseArgs(argv)
  const command = positional[0]
  const stateRoot = path.resolve(readFlag(flags, "root") ?? rootDir)
  // The repository root owns the validation commands; the state root only
  // holds the plan data.
  const repoRoot = path.resolve(rootDir)

  switch (command) {
    case "init":
      return commandInit({ stateRoot, log })
    case "plan":
      return withState(stateRoot, () => commandPlan({ stateRoot, log, positional, flags }))
    case "task":
      return withState(stateRoot, () => commandTask({ stateRoot, log, positional, flags }))
    case "ready":
      return withState(stateRoot, () => commandReady({ stateRoot, log, flags }))
    case "done":
      return withState(stateRoot, () =>
        commandDone({ stateRoot, repoRoot, log, positional, flags }),
      )
    case "status":
      return withState(stateRoot, () => commandStatus({ stateRoot, log, flags }))
    case "brain":
      return withState(stateRoot, () => commandBrain({ stateRoot, log, positional, flags }))
    case "sweep":
      return withState(stateRoot, () => commandSweep({ stateRoot, log, flags }))
    case "brief":
      return withState(stateRoot, () => commandBrief({ stateRoot, log }))
    case "serve":
      return withState(stateRoot, () => commandServe({ stateRoot, log, flags }))
    case "help":
    case "--help":
    case "-h":
      printDevHelp(log)
      return { ok: true }
    default:
      printDevHelp(log)
      throw new Error(`unknown command "${command}"`)
  }
}

/**
 * Refuse a command before the state exists, with an actionable message.
 */
function withState(stateRoot, run) {
  if (!isInitialized(stateRoot)) {
    throw new Error("dev state is not initialized; run `node cli/mw.mjs dev init` first")
  }
  return run()
}

function printDevHelp(log) {
  log("Usage: node cli/mw.mjs dev <command> [options]")
  log("")
  log("Plan commands:")
  log("  init                       Create the .dev/ layout")
  log("  plan new --type <type> --title <title>")
  log("                             Create a plan packet (type: brainstorm|feature|audit)")
  log("  plan list                  List the plans and show the active one")
  log("  plan use <plan_id>         Make a plan the active one")
  log("  plan close <plan_id>       Close a plan whose tasks have all finished")
  log("  plan import --file <report.md>")
  log("                             Import task cards from a research report")
  log("")
  log("Task commands:")
  log("  task add <plan_id> --milestone <code> --title <title> [--validate <command>]")
  log("                             Append a task to a plan")
  log("  task approve <task_code>   Approve a proposed task")
  log("  task start <task_code>     Move a task into progress")
  log("  task reject <task_code>    Reject a task")
  log("  task lock <task_code>      Freeze a task")
  log("  ready [--plan <plan_id>]    List tasks whose dependencies are met")
  log("  done <task_code> [--plan <plan_id>]")
  log("                             Verify a task and close it when the evidence is green")
  log("  status [--plan <plan_id>]  Show the plan and task state")
  log("")
  log("State commands:")
  log("  brain add <title> [--body <text>] [--tags <a,b>]")
  log("                             Record a note under .dev/brain")
  log("  brain list                 List the recorded notes")
  log("  sweep [--apply] [--archive] Archive finished work")
  log("")
  log("Output commands:")
  log("  brief                      Emit a bounded session briefing")
  log("  serve                      Start the fleet state server for the console")
  log("")
  log("Common options:")
  log("  --root <path>              Directory holding the .dev/ state")
  log("  --plan <plan_id>           Target a specific plan")
  log("  --json                     Emit machine-readable output where supported")
}

function commandInit({ stateRoot, log }) {
  const paths = ensureDevLayout(stateRoot)
  log("Initialized development state:")
  log(`  plans: ${path.relative(stateRoot, paths.plans).replaceAll(path.sep, "/")}/`)
  log(`  notes: ${path.relative(stateRoot, paths.brain).replaceAll(path.sep, "/")}/`)
  log(`  config: ${path.relative(stateRoot, paths.config).replaceAll(path.sep, "/")}`)
  return { ok: true }
}

function commandBrief({ stateRoot, log }) {
  const plans = listPlans(stateRoot)
    .map((planId) => readPlan(stateRoot, planId))
    .filter(Boolean)
  const { plan, config } = resolveBriefPlan(stateRoot, plans)
  const notes = collectNotes(stateRoot)
  log(renderBrief({ plan, notes, config }))
  return { ok: true }
}

function commandSweep({ stateRoot, log, flags }) {
  const apply = readBooleanFlag(flags, "apply")
  const shouldArchive = readBooleanFlag(flags, "archive")

  if (shouldArchive && !apply) {
    throw new Error("--archive requires --apply")
  }

  const summary = sweepAll(stateRoot, { apply })
  const archived = []

  if (shouldArchive) {
    for (const planId of summary.finishedPlans) {
      const result = archivePlan(stateRoot, planId)
      if (result.ok) archived.push(planId)
    }
  }

  if (readBooleanFlag(flags, "json")) {
    log(JSON.stringify({ ...summary, archived }, null, 2))
    return { ok: true }
  }

  if (summary.removedTotal === 0 && archived.length === 0) {
    log("Nothing to sweep; the state is already clean.")
    return { ok: true }
  }

  for (const result of summary.results) {
    if (result.removableCount > 0) {
      log(
        `${result.applied ? "Swept" : "Would sweep"} ${result.planId}: ${result.removableCount} finished task(s)`,
      )
    }
  }
  for (const planId of archived) {
    log(`Archived plan ${planId}.`)
  }

  if (!apply) {
    log("")
    log("This was a dry run. Re-run with --apply to make the change.")
  }
  return { ok: true }
}

/**
 * Start the fleet state server.
 *
 * The server is the read-only API behind the console. It owns the development
 * state and the agent collectors; the console view lives in the Next.js
 * application.
 */
async function commandServe({ stateRoot, log, flags }) {
  const { startObservatory, DEFAULT_HOST, DEFAULT_PORT } = await import(
    "@moon/fleet-observatory"
  )

  const port = Number(readFlag(flags, "port", String(DEFAULT_PORT)))
  const host = readFlag(flags, "host", DEFAULT_HOST)
  const app = await startObservatory({ rootDir: stateRoot, port, host })

  log(`Fleet state server is serving on http://${host}:${port}`)
  log("  GET /api/state        development state snapshot")
  log("  GET /api/brief        Markdown session briefing")
  log("  GET /api/fleet        agent fleet snapshot")
  log("  GET /api/fleet/stream agent fleet event stream")
  log("")
  log("Start the console view with `bun run dev:console` and open port 3002.")
  log("Press Ctrl+C to stop.")

  const shutdown = () => {
    app.close().then(() => process.exit(0))
  }
  process.on("SIGINT", shutdown)
  process.on("SIGTERM", shutdown)

  return { ok: true, port, host }
}
