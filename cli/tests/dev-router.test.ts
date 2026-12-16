import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runDev } from '../dev/index.mjs'
import { readConfig, readPlan, writePlan } from '@moon/fleet-observatory/plan'

let root = ''
let output: string[] = []

/**
 * Run a dev command against an isolated state root and capture its output.
 */
function dev(...args: string[]) {
  output = []
  const log = (line: string) => output.push(line)
  const result = runDev([...args, "--root", root], { rootDir: root, log })
  return { result, text: output.join("\n") }
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "moon-dev-router-"))
  output = []
})

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

describe('dev router basics', () => {
  it('initializes the state layout', () => {
    const { result, text } = dev("init")
    expect(result.ok).toBe(true)
    expect(text).toContain("Initialized development state")
    expect(existsSync(join(root, ".dev", "plans"))).toBe(true)
    expect(existsSync(join(root, ".dev", "brain"))).toBe(true)
  })

  it('prints help without failing', () => {
    const { result, text } = dev("help")
    expect(result.ok).toBe(true)
    expect(text).toContain("Usage: node cli/mw.mjs dev")
  })

  it('rejects an unknown command', () => {
    expect(() => dev("bogus")).toThrow(/unknown command "bogus"/)
  })

  it('refuses to work before initialization', () => {
    expect(() => dev("ready")).toThrow(/not initialized/)
  })

  it('refuses to list plans before initialization', () => {
    expect(() => dev("plan", "list")).toThrow(/not initialized/)
  })
})

describe('dev plan commands', () => {
  beforeEach(() => {
    dev("init")
  })

  it('creates a plan and makes it active', () => {
    const { result, text } = dev("plan", "new", "--type", "feature", "--title", "Alpha plan")
    expect(result.ok).toBe(true)
    expect(text).toContain("Created plan alpha-plan")

    const config = readConfig(root)
    expect(config.active_plan_id).toBe("alpha-plan")
  })

  it('rejects a missing type', () => {
    expect(() => dev("plan", "new", "--title", "No type")).toThrow(/--type is required/)
  })

  it('rejects a missing title', () => {
    expect(() => dev("plan", "new", "--type", "feature")).toThrow(/--title is required/)
  })

  it('lists the plans and marks the active one', () => {
    dev("plan", "new", "--type", "feature", "--title", "Alpha plan")
    dev("plan", "new", "--type", "audit", "--title", "Beta plan")

    const { text } = dev("plan", "list")
    expect(text).toContain("alpha-plan")
    expect(text).toContain("beta-plan")
    expect(text).toContain("* marks the active plan")
  })

  it('lists plans as JSON when asked', () => {
    dev("plan", "new", "--type", "feature", "--title", "Alpha plan")
    const { text } = dev("plan", "list", "--json")
    const payload = JSON.parse(text)
    expect(payload.plans).toHaveLength(1)
    expect(payload.plans[0].packet_id).toBe("alpha-plan")
  })

  it('switches the active plan', () => {
    dev("plan", "new", "--type", "feature", "--title", "Alpha plan")
    dev("plan", "new", "--type", "audit", "--title", "Beta plan")

    const { result } = dev("plan", "use", "alpha-plan")
    expect(result.ok).toBe(true)
    expect(readConfig(root).active_plan_id).toBe("alpha-plan")
  })

  it('refuses to switch to an unknown plan', () => {
    dev("plan", "new", "--type", "feature", "--title", "Alpha plan")
    expect(() => dev("plan", "use", "nope")).toThrow(/not found/)
  })

  it('refuses to close a plan with open tasks', () => {
    const { result } = dev("plan", "new", "--type", "feature", "--title", "Alpha plan")
    dev("task", "add", result.planId, "--milestone", "M1", "--title", "Work")
    const closed = dev("plan", "close", result.planId)
    expect(closed.result.ok).toBe(false)
    expect(closed.result.reason).toBe("plan-not-finished")
    expect(closed.text).toContain("open task")
  })
})

describe('dev task commands', () => {
  let planId = ""

  beforeEach(() => {
    dev("init")
    planId = dev("plan", "new", "--type", "feature", "--title", "Alpha plan").result.planId
  })

  it('adds a task with a validation command', () => {
    const { result, text } = dev(
      "task",
      "add",
      planId,
      "--milestone",
      "M1",
      "--title",
      "Do the work",
      "--validate",
      "bun run audit:rules",
    )
    expect(result.ok).toBe(true)
    expect(text).toContain("Added task T1")

    const plan = readPlan(root, planId)
    expect(plan.todos[0].validation).toBe("bun run audit:rules")
  })

  it('rejects a missing title', () => {
    expect(() => dev("task", "add", planId, "--milestone", "M1")).toThrow(/--title is required/)
  })

  it('rejects an unknown milestone', () => {
    expect(() =>
      dev("task", "add", planId, "--milestone", "M9", "--title", "x"),
    ).toThrow(/unknown milestone/)
  })

  it('approves a proposed task', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const { text } = dev("task", "approve", "T1")
    expect(text).toContain("T1 is now APPROVED")
    expect(readPlan(root, planId).todos[0].status).toBe("APPROVED")
  })

  it('starts a task', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    dev("task", "start", "T1")
    expect(readPlan(root, planId).todos[0].status).toBe("IN_PROGRESS")
  })

  it('rejects an illegal transition', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const moved = dev("task", "lock", "T1")
    expect(moved.result.ok).toBe(false)
    expect(moved.result.reason).toBe("invalid-transition")
    expect(moved.text).toContain("cannot move from PROPOSED to LOCKED")
  })

  it('rejects a transition on an unknown task', () => {
    const moved = dev("task", "start", "T99")
    expect(moved.result.ok).toBe(false)
    expect(moved.result.reason).toBe("unknown-task")
    expect(moved.text).toContain("not found in plan")
  })
})

describe('dev ready and status', () => {
  let planId = ""

  beforeEach(() => {
    dev("init")
    planId = dev("plan", "new", "--type", "feature", "--title", "Alpha plan").result.planId
  })

  it('lists a task with no dependencies as ready', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const { text } = dev("ready")
    expect(text).toContain("1 ready of 1 tasks")
    expect(text).toContain("Work")
  })

  it('emits JSON when asked', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const { text } = dev("ready", "--json")
    const payload = JSON.parse(text)
    expect(payload.tasks).toHaveLength(1)
    expect(payload.tasks[0].code).toBe("T1")
  })

  it('shows the task state through status', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const { text } = dev("status")
    expect(text).toContain("Plan alpha-plan")
    expect(text).toContain("PROPOSED")
  })

  it('emits status as JSON when asked', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const { text } = dev("status", "--json")
    const payload = JSON.parse(text)
    expect(payload.counts.total).toBe(1)
  })
})

describe('dev brain commands', () => {
  beforeEach(() => {
    dev("init")
  })

  it('records a note', () => {
    const { result, text } = dev("brain", "add", "Design decision", "--body", "Why it matters")
    expect(result.ok).toBe(true)
    expect(text).toContain("Recorded note design-decision")
    expect(existsSync(join(root, ".dev", "brain", "design-decision.md"))).toBe(true)
  })

  it('requires a title', () => {
    expect(() => dev("brain", "add")).toThrow(/note title is required/)
  })

  it('lists the notes', () => {
    dev("brain", "add", "Design decision")
    const { text } = dev("brain", "list")
    expect(text).toContain("design-decision")
  })

  it('reports an empty note list', () => {
    const { text } = dev("brain", "list")
    expect(text).toContain("No note recorded yet")
  })
})

describe('dev sweep', () => {
  let planId = ""

  beforeEach(() => {
    dev("init")
    planId = dev("plan", "new", "--type", "feature", "--title", "Alpha plan").result.planId
  })

  it('reports a clean state', () => {
    const { text } = dev("sweep")
    expect(text).toContain("Nothing to sweep")
  })

  it('requires --apply before archiving', () => {
    expect(() => dev("sweep", "--archive")).toThrow(/--archive requires --apply/)
  })

  it('removes a finished task on apply', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const plan = readPlan(root, planId)
    plan.todos[0].status = "COMPLETED"
    plan.todos[0].depends_on = []
    writePlan(root, plan)

    const { text } = dev("sweep", "--apply")
    expect(text).toContain("Swept alpha-plan")
    expect(readPlan(root, planId).todos).toHaveLength(0)
  })

  it('keeps a finished task that another task depends on', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "First")
    dev("task", "add", planId, "--milestone", "M1", "--title", "Second", "--depends-on", "T1")

    const plan = readPlan(root, planId)
    plan.todos[0].status = "COMPLETED"
    writePlan(root, plan)

    dev("sweep", "--apply")
    const swept = readPlan(root, planId)
    expect(swept.todos).toHaveLength(2)
  })
})

describe('dev done', () => {
  let planId = ""

  beforeEach(() => {
    dev("init")
    planId = dev("plan", "new", "--type", "feature", "--title", "Alpha plan").result.planId
  })

  it('refuses a task without evidence', () => {
    dev("task", "add", planId, "--milestone", "M1", "--title", "Work")
    const { result } = dev("done", "T1")
    expect(result.ok).toBe(false)
    expect(result.reason).toBe("no-evidence")
  })

  it('requires a task code', () => {
    expect(() => dev("done")).toThrow(/usage: dev done/)
  })

  it('reports an unknown task', () => {
    const { result } = dev("done", "T99")
    expect(result.ok).toBe(false)
    expect(result.reason).toBe("unknown-task")
  })
})
