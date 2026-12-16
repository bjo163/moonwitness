# Fleet Observatory — delivery report

> Task cards for the local agent fleet observatory. Each card names the exact
> files, the command that proves it, and the dependency that orders it.

### [FO-001] · Add the agent telemetry contract to @moon/protocol

**Category:** Architecture
**Priority:** P0
**Owner package/surface:** packages/moon-protocol/src/contracts/agent-telemetry.ts

**Problem**
The observatory had no canonical payload contract. Every consumer of the
fleet data would have had to invent its own shape, and the SSE topic map
would not have owned a fleet topic.

**Evidence**
`packages/moon-protocol/src/contracts/agent-telemetry.ts` — 15 Zod schemas:
`AgentSessionSchema`, `AgentFleetSchema`, `AgentLineageSchema`,
`AgentRegistryStatsSchema`, `AgentStatusConfidenceSchema`, and the token usage
shape. `packages/moon-protocol/src/contracts/sse.ts` registers the
`agent_fleet` topic in `SSE_TOPIC_MAP`.

**Validation**
`bun run contracts:verify`

### [FO-002] · Build the harness session readers

**Category:** Architecture
**Priority:** P0
**Owner package/surface:** packages/moon-fleet-observatory/src/collectors/

**Problem**
The machine runs eleven coding agents. Each persists session state in a
different place with a different schema, so no single view could report
which agents are live.

**Evidence**
`packages/moon-fleet-observatory/src/collectors/shared.ts` — the normalized
session shape, status derivation, and the `toIso` timestamp coercion that
handles ISO strings, epoch milliseconds, and epoch seconds.
`readers-sqlite.ts` — xkcode, antigravity, opencode, cursor.
`readers-sqlite-2.ts` — copilot, qoder, workbuddy, magpie.
`readers-jsonl.ts` — codex, claude-code.

**Validation**
`bun run typecheck`

### [FO-003] · Resolve the session lineage across four harnesses

**Category:** Architecture
**Priority:** P0
**Owner package/surface:** packages/moon-fleet-observatory/src/collectors/readers-jsonl.ts

**Problem**
A parent relation was reported for every harness but resolved for almost none
of them, so the lineage graph was empty and the sub-agent work was invisible.

**Evidence**
`readers-jsonl.ts` — the Claude Code parent is read from the
`<slug>/<session-uuid>/subagents/` directory layout, because the metadata file
records a tool-use id rather than the parent session id. The Codex parent is
read from `thread_spawn_edges` in `state_5.sqlite`, because the rollout
transcript records a parent turn. The measured result is 233 of 235 edges
resolved across xkcode, antigravity, opencode, and claude-code.

**Validation**
`bun run test:scripts`

### [FO-004] · Serve the observatory on the canonical Fastify transport

**Category:** Architecture
**Priority:** P0
**Owner package/surface:** packages/moon-fleet-observatory/src/routes.ts

**Problem**
The dashboard needed a transport that the repository already owns, with the
payload shapes declared in the shared protocol rather than in the server.

**Evidence**
`packages/moon-fleet-observatory/src/routes.ts` — `/api/fleet`,
`/api/fleet/graph`, `/api/fleet/stream`, `/api/registry`, and the view
assets. `src/routes-dev.ts` publishes the plan and task state on the same
server. `src/server.ts` binds to the loopback interface and registers the
security headers.

**Validation**
`bun run test:scripts`

### [FO-005] · Render the fleet view on the shared design tokens

**Category:** Documentation
**Priority:** P0
**Owner package/surface:** packages/moon-fleet-observatory/src/assets/

**Problem**
The view had to read as one instrument with the rest of the product, and it
had to stay legible when the working and the waiting states differ only in
colour.

**Evidence**
`src/assets/observatory.css` — hairline rules, tabular monospace numerals, a
single reserved signal colour. `src/assets/observatory.js` — the fleet
table, the inline SVG lineage graph, the harness cards, and the model and
scope distributions. `scripts/copy-observatory-assets.mjs` extracts the token
block from `packages/ui/src/styles/globals.css` so the console matches the
product surfaces without compiling Tailwind.

**Validation**
`bun run audit:rules`

### [FO-006] · Register the observatory in the governance registries

**Category:** Documentation
**Priority:** P1
**Owner package/surface:** .agents/registry/agents.json

**Problem**
The new package owned a capability that no registry entry described, so the
governance validation could not see it.

**Evidence**
`.agents/registry/agents.json` — `agent.observatory.fleet`, scope
`observatory`, read-only permissions.
`.agents/registry/skills.json` — `skill.observatory.fleet`.
`.agents/skills/observatory-fleet/SKILL.md` — the harness coverage table, the
invariant rules, and the canonical source files.

**Validation**
`bun run governance:validate`

### [FO-007] · Ship the observatory as a standalone executable

**Category:** Infrastructure
**Priority:** P1
**Owner package/surface:** packages/moon-fleet-observatory/src/entry.ts

**Problem**
A local console that requires a runtime and an install step is harder to run
than one that can be launched directly.

**Evidence**
`packages/moon-fleet-observatory/src/entry.ts` — the address resolution, the
port flag, and the loopback bind.
`packages/moon-fleet-observatory/package.json` — the `build:exe` script.
The compiled artifact is `dist/moonwitness-agents.exe` at 112.9 MB, and it
serves 410 live sessions when launched from an unrelated directory.

**Validation**
`bun run build`

### [FO-008] · Repair the test suite after the lifecycle refactor

**Category:** Bug
**Priority:** P0
**Owner package/surface:** cli/tests/

**Problem**
The development lifecycle moved into the observatory package, which left
nine test files importing modules that no longer existed and two suites
written against the retired `node:http` server.

**Evidence**
`cli/tests/dev-dashboard-server.test.ts` — rewritten against the Fastify
instance through `app.inject`.
`cli/tests/dev-dashboard.test.ts` — rewritten against `buildDevState`.
The remaining suites now import through the `@moon/fleet-observatory/plan`
package export. The measured result is 159 of 160 tests passing, with the one
remaining failure reproducible without these changes.

**Validation**
`bun run test:scripts`

