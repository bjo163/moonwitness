# ◈ @moon/fleet-observatory

```
╔══════════════════════════════════════════════════════════════════╗
║  PACKAGE:        @moon/fleet-observatory                          ║
║  SYSTEM VERSION: MoonWitness OS V9.5 (Divine Operating System)   ║
║  PKG VERSION:    0.1.0                                           ║
║  CLASSIFICATION: TIER 2 — LOCAL OBSERVABILITY TOOL                ║
║  STATUS:         ACTIVE                                          ║
╚══════════════════════════════════════════════════════════════════╝
```

## Overview

`@moon/fleet-observatory` is a local-first state server that observes the AI
coding agents running on this machine. It reads the session stores those
agents already write, normalizes them into one shape, and publishes the
sessions, their lineage, the models in use, the governance coverage of the
repository, and the development plan.

It is strictly read-only and API-only. It never writes to a harness store,
never reads a credential file, and never spawns, stops, or controls an agent.
The user interface lives in `apps/dev-console`, which reads these endpoints.

---

## Why it exists

A machine running several coding agents accumulates state in a dozen places:
SQLite databases, JSONL transcripts, and gateway rosters. Each harness reports
a different subset of what happened — which session is running, which model it
selected, which sub-agent it spawned, how many tokens it burned. Reading them
one by one is slow and error-prone.

The observatory is the single read surface. It answers three questions:

1. **What is running right now?** — live sessions across every installed harness.
2. **What is the shape of the work?** — the parent/child lineage of sessions.
3. **What is the repository's own coverage?** — the governance registry
   topology that the observed work maps onto.

---

## Harness Coverage

| Harness | Store | Live signal |
|---|---|---|
| `xkcode` | `~/.xkcode/cli/db/db.sqlite` | `session_runtime_presence` + `session_lease.busy` |
| `codex` | `~/.codex/sessions/**/rollout-*.jsonl` | last `event_msg` (`task_complete`) |
| `claude-code` | `~/.claude/projects/**/*.jsonl` | last record type; subagent `meta.finished` |
| `antigravity` | `~/.gemini/antigravity/conversation_summaries.db` | `status` (`CASCADE_RUN_STATUS_*`) |
| `magpie` | `~/.cache/magpie/agents-state.json`, `usage-tree/today.json` | gateway roster, not a session store |
| `opencode` | `~/.local/share/opencode/opencode.db` | `session_v2.time_busy` vs `time_idle` |
| `cursor` | `~/.cursor/projects/**/sdk-agent-store/*/index.db` | `agents.status = RUNNING` |
| `copilot` | `~/.copilot/session-store.db` | `turns.assistant_response IS NULL` |
| `qoder` | `%APPDATA%/com.qoder.app.stable/main.sqlite` | `chat_session_active_turns` |
| `workbuddy` | `~/.workbuddy-ai/workbuddy.db` | `sessions.status` |

A harness that is not installed produces an `unavailable` entry. That is a
normal condition, never an error.

---

## Usage

```bash
# development server with reload
bun run fleet:dev

# production build
bun run fleet:build

# standalone executable
bun run fleet:exe

# tests
bun run fleet:test
```

Then start the console in a second terminal and open <http://127.0.0.1:3002>.

```bash
bun run dev:console
```

---

## Endpoints

| Route | Purpose |
|---|---|
| `GET /api/fleet` | fleet snapshot, validated against the protocol contract |
| `GET /api/fleet/graph` | session lineage graph |
| `GET /api/fleet/stream` | Server-Sent Events stream, topic `agent_fleet` |
| `GET /api/registry` | governance registry topology |
| `GET /api/state` | development plan and task snapshot |
| `GET /api/brief` | the bounded session briefing |
| `GET /api/plan/<plan_id>` | one plan packet |
| `GET /api/note/<slug>` | one recorded note |

---

## Design

- **Contracts live in `@moon/protocol`.** `contracts/agent-telemetry.ts` owns
  every payload shape, and the SSE topic `agent_fleet` is registered in the
  shared topic map.
- **Readers are isolated per harness.** A format change in one store cannot
  break the others.
- **Liveness carries a confidence marker.** A status derived from file
  modification time is an estimate, and the view says so with a `?` suffix.
- **The governance graph is derived.** The registry topology is read from
  `.agents/registry/*.json` at request time and never copied into a store.
- **The view belongs to the console.** This package publishes state; the
  console in `apps/dev-console` renders it with the shared semantic tokens.

---

## Safety

- Databases are opened with `readOnly: true`. `immutable=1` is never used:
  SQLite documents it as unsafe while another process is writing.
- Transcripts are read from the tail. A session log can be hundreds of
  megabytes.
- Malformed lines are skipped. An agent writes its transcript incrementally.
- Prompt bodies are never exposed by default.

---

## Canonical Source Files

| Path | Responsibility |
|---|---|
| `src/collectors/shared.ts` | normalization helpers, status derivation, timestamp coercion |
| `src/collectors/readers-sqlite.ts` | xkcode, antigravity, opencode, cursor |
| `src/collectors/readers-sqlite-2.ts` | copilot, qoder, workbuddy, magpie |
| `src/collectors/readers-jsonl.ts` | codex, claude-code |
| `src/routes.ts` | Fastify routes and the SSE stream |
| `src/routes-dev.ts` | the development state routes |
| `src/plan/` | the plan and task contract |
| `apps/dev-console/views/` | the console view |
| `packages/moon-protocol/src/contracts/agent-telemetry.ts` | the contract |

---

## Verification

```bash
bun run fleet:test
bun run governance:validate
bun run contracts:verify
node scripts/audit-rules.mjs
```
