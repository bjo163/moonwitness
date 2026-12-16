---
name: development-task-lifecycle
description: >-
  Use this skill to operate the development plan and task lifecycle: create plans, add tasks,
  select ready work, close tasks against verified evidence, and emit a bounded session briefing.
---

# Development Task Lifecycle Skill

Owns the dev-time brain, plan, and task state stored under `.dev/`.

## State Layout

```text
.dev/
  config.json          schema_version, active_plan_id
  plans/<plan_id>.json plan packets (projects -> milestones -> todos)
  brain/<slug>.md      notes with frontmatter
```

Plan files are canonical packets. They satisfy the same contract enforced by
`tools/validate-prompt-packets.mjs`, so `bun run prompt:validate --dir .dev/plans`
is the gate for plan integrity.

## Commands

```bash
# Create the state layout
node cli/mw.mjs dev init

# Create a plan (type: brainstorm, feature, audit)
node cli/mw.mjs dev plan new --type feature --title "Wire the dev CLI"

# Inspect and switch between plans
node cli/mw.mjs dev plan list
node cli/mw.mjs dev plan use <plan_id>
node cli/mw.mjs dev plan close <plan_id>

# Append a task with its verification evidence
node cli/mw.mjs dev task add <plan_id> --milestone M1 --title "..." --validate "bun run audit:rules"

# Move a task along the lifecycle
node cli/mw.mjs dev task approve <task_code>
node cli/mw.mjs dev task start <task_code>
node cli/mw.mjs dev task reject <task_code>
node cli/mw.mjs dev task lock <task_code>

# Import task cards from a research report
node cli/mw.mjs dev plan import --file report.md --title "Audit findings"

# List the tasks whose dependencies are met
node cli/mw.mjs dev ready

# Verify a task and close it; the close is refused when the evidence fails
node cli/mw.mjs dev done <task_code>

# Inspect the current state
node cli/mw.mjs dev status
node cli/mw.mjs dev status --json

# Record and list notes
node cli/mw.mjs dev brain add "Design decision" --body "Why it matters"
node cli/mw.mjs dev brain list

# Archive finished work
node cli/mw.mjs dev sweep --apply --archive

# Emit a bounded session briefing for an agent
node cli/mw.mjs dev brief

# Start the fleet state server on http://127.0.0.1:3012
node cli/mw.mjs dev serve
```

Add `--root <path>` to point the state at another directory.

## Task Contract

Each task carries the fields the packet validator requires:

```text
code           task identifier within the plan
title          action-oriented summary
project_code   parent project
milestone_code  parent milestone
status         lifecycle state
actor_id       agent or role responsible
skill_name     skill that governs the work
target_file    primary file affected
action_type    modify | create | remove | investigate
evidence_required  human-readable acceptance evidence
validation     repository command that must exit zero
depends_on     task codes that must complete first
source_checks  structured checks evaluated by the shared source evaluator
```

## Lifecycle

```text
IDEA -> PROPOSED -> APPROVED -> IN_PROGRESS -> VERIFYING -> COMPLETED
                                           \            \
                                            \            -> LOCKED
                                             -> REJECTED
```

`COMPLETED` is reachable only from `VERIFYING`, and `VERIFYING` is entered only
by a verification run. A task therefore cannot be declared done without passing
its validation command.

The transitions are enforced, not decorative. `dev task start` refuses to move
a task to a state the lifecycle does not allow, and `dev done` walks a task
through `IN_PROGRESS` and `VERIFYING` before it can complete.

## Verification Evidence

Two evidence kinds are accepted:

- `validation` — a repository validation command. The allowlist covers
  `audit:rules`, `audit:umbrella:validate`, `build`, `contracts:verify`,
  `governance:validate`, `lint`, `prompt:validate`, `prompt:validate:dev`,
  `test`, `test:scripts`, `testability:check`, `typecheck`,
  `verify:foundation`, and `workflow:check`.
- `source_checks` — structured checks evaluated by the shared evaluator in
  `scripts/umbrella-evidence.mjs`, using the same predicate vocabulary as
  `.audit/config/progress.v1.json`.

A command outside the allowlist is dropped at creation rather than carried into
the plan, because such a task could never close.

## Retaining the State

The repository keeps no stale drafts in its tree, and the development state is
committed. `dev sweep` removes finished tasks that no live task depends on and
closes the plans whose work is done. `--archive` moves a finished plan out of
the live directory; it requires `--apply`.

## Session Briefing

`dev brief` produces a briefing bounded to 150 lines. Agent context budgets are
small, and every line is paid for on every task, so the briefing is the only
planning artifact that should be loaded into a session.

## Console

The development console is a Next.js application in `apps/dev-console`. It is
the only user interface for development state, so there is one place to look at
the plan and the agents working on it.

```bash
# terminal 1 — the read-only state server
bun run fleet:dev

# terminal 2 — the console
bun run dev:console
```

The console listens on `http://127.0.0.1:3002` and the state server on
`http://127.0.0.1:3012`. The console reads the state server through its own
proxy routes, so it never touches the `.dev/` directory itself.

```text
Console views:  overview · plan · fleet · agents · notes · hooks
```

The state server publishes:

```text
GET /api/state              JSON state snapshot
GET /api/brief              Markdown session briefing
GET /api/ready              tasks whose dependencies are met
GET /api/plan/<plan_id>     one plan packet
GET /api/note/<slug>        one note
GET /api/fleet              agent fleet snapshot
GET /api/fleet/graph        agent session lineage
GET /api/fleet/stream       agent fleet event stream
```

The server is read-only. Every mutation of the plan goes through the command
line interface, which owns the contract.

## Canonical Source Files

The plan contract and the task lifecycle live in one package, and the console
reads them through that package.

- `packages/moon-fleet-observatory/src/plan/` — the plan and task contract
- `packages/moon-fleet-observatory/src/routes-dev.ts` — the development routes
- `packages/moon-fleet-observatory/src/routes.ts` — the fleet routes
- `apps/dev-console/app/` — the console routes and proxy layer
- `apps/dev-console/views/` — the console views
- `cli/dev/index.mjs` — command router
- `cli/dev/commands-plan.mjs` — plan and note commands
- `cli/dev/commands-task.mjs` — task, readiness, and status commands
- `cli/dev/import.mjs` — research report to plan packet conversion
- `tools/packet-schema.mjs` — canonical packet contract

## Verification Command

```bash
bun run prompt:validate:dev
bun run governance:validate
bunx vitest run cli/tests/dev-router.test.ts cli/tests/dev-lifecycle.test.ts cli/tests/dev-brief.test.ts
```
