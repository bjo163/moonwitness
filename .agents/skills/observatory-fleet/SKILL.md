---
name: observatory-fleet
description: >-
  Use this skill when observing the local AI coding-agent fleet: reading harness session
  stores, deriving live session state and lineage, and publishing the read-only fleet state.
---

# Fleet Observatory Skill

Governs the read-only observation of every installed coding-agent harness on the
machine, and the local console that renders the result.

## Mission

Read the session stores that local coding agents already write, normalize them
into one shape, and publish the fleet state. The observer never writes to a
harness store, never reads a credential file, and never spawns, stops, or
controls an agent.

## Ownership

| Concern | Owner |
|---|---|
| Payload contracts and SSE topic | `@moon/protocol` → `contracts/agent-telemetry.ts` |
| Harness readers, lineage graph, registry topology | `@moon/fleet-observatory` → `src/collectors/` |
| Fastify routes and SSE stream | `@moon/fleet-observatory` → `src/routes.ts` |
| View, design tokens, lineage rendering | `apps/dev-console` → `views/` |
| Shared semantic colour tokens | `@workspace/ui` → `src/styles/globals.css` |

Do not create a second contract, a second registry reader, or a parallel view.

## Harness Coverage

| Harness | Store | Live signal | Model source |
|---|---|---|---|
| `xkcode` | `~/.xkcode/cli/db/db.sqlite` | `session_runtime_presence` + `session_lease.busy` | `model_usage.model_id` |
| `codex` | `~/.codex/sessions/**/rollout-*.jsonl` | last `event_msg` (`task_complete`) | `turn_context.model` |
| `claude-code` | `~/.claude/projects/**/*.jsonl` | last record type; subagent `meta.finished` | `message.model` |
| `antigravity` | `~/.gemini/antigravity/conversation_summaries.db` | `status` (`CASCADE_RUN_STATUS_*`) | not in the summary store |
| `magpie` | `~/.cache/magpie/agents-state.json` + `usage-tree/today.json` | gateway roster, not a session store | `fields[].model` |
| `opencode` | `~/.local/share/opencode/opencode.db` | `session_v2.time_busy` vs `time_idle` | `session_v2.model` (JSON) |
| `cursor` | `~/.cursor/projects/**/sdk-agent-store/*/index.db` | `agents.status = RUNNING` | `runs.model` |
| `copilot` | `~/.copilot/session-store.db` | `turns.assistant_response IS NULL` | `assistant_usage_events.model` |
| `qoder` | `%APPDATA%/com.qoder.app.stable/main.sqlite` | `chat_session_active_turns` | `chat_sessions.model` |
| `workbuddy` | `~/.workbuddy-ai/workbuddy.db` | `sessions.status` | `sessions.model` |

A harness that is not installed yields an `unavailable` entry. That is a normal
condition, never an error.

## Invariant Rules

1. **Read-only.** Open every database with `readOnly: true`. Never pass
   `immutable=1`: SQLite documents that it is unsafe while another process is
   writing, and it disables the shared-memory locking a WAL reader needs.
2. **Tail, never whole-file.** Read the last portion of a transcript. A
   session log can be hundreds of megabytes.
3. **Skip malformed lines.** An agent writes its transcript incrementally, so a
   partially written JSON line is expected. Skip it and retry on the next poll.
4. **Normalize timestamps at the boundary.** Harnesses store ISO strings, epoch
   milliseconds, and epoch seconds. The contract requires an ISO string, so
   `toIso()` performs the conversion.
5. **Label heuristic liveness.** A status derived from file modification time is
   an estimate. Every session carries `statusConfidence`, and the view marks an
   approximate status with a `?`.
6. **Never expose prompt bodies** by default. Titles, models, and counts are
   enough to observe the fleet.
7. **Keep the governance graph derived.** The registry topology is read from
   `.agents/registry/*.json` at request time. Never copy it into a store.

## Commands

```bash
# development server with reload
bun run fleet:dev

# production build
bun run fleet:build

# standalone executable
bun run fleet:exe

# tests
bun run fleet:test

# the local console
http://127.0.0.1:3013
```

## Endpoints

```text
GET /api/fleet          fleet snapshot, validated against the protocol contract
GET /api/fleet/graph    session lineage graph (nodes and edges)
GET /api/fleet/stream   Server-Sent Events stream, topic `agent_fleet`
GET /api/registry       governance registry topology
```

The server is API-only. The view lives in `apps/dev-console`, which reads these
endpoints through its own proxy routes.

## Canonical Source Files

- `packages/moon-fleet-observatory/src/collectors/shared.ts` — normalization helpers
- `packages/moon-fleet-observatory/src/collectors/readers-sqlite.ts` — xkcode, antigravity, opencode, cursor
- `packages/moon-fleet-observatory/src/collectors/readers-sqlite-2.ts` — copilot, qoder, workbuddy, magpie
- `packages/moon-fleet-observatory/src/collectors/readers-jsonl.ts` — codex, claude-code
- `packages/moon-fleet-observatory/src/routes.ts` — Fastify routes and the SSE stream
- `apps/dev-console/views/dev-console-fleet.tsx` — the fleet view
- `apps/dev-console/views/dev-console-agents.tsx` — the harness and lineage view
- `packages/moon-protocol/src/contracts/agent-telemetry.ts` — the contract

## Verification Command

```bash
bun run fleet:test
bun run governance:validate
bun run contracts:verify
node scripts/audit-rules.mjs
```

