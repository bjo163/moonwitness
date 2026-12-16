# ◈ dev-console

**Classification Tier:** TIER 6 — Application (Next.js)

Single-sentence core responsibility: present the development plan, the local
coding-agent fleet, and the repository governance state in one console.

## Overview

The dev console is the single user interface for development state. It reads
everything from the local fleet observatory over the loopback interface, so
there is one process that owns the `.dev/` state and one place to look at it.

The console covers six views:

| View | Content |
| --- | --- |
| Overview | Plan and task counts, registry totals, hook status |
| Plan | Every plan with its tasks, status, and validation command |
| Fleet | Live coding-agent sessions reported by the installed harnesses |
| Agents | Harness coverage, model distribution, and session lineage |
| Notes | The brain notes that record why a decision was made |
| Hooks | Whether the repository git hooks are installed and what they guard |

## Running locally

The console needs the fleet observatory running, because the observatory owns
the development state and the collectors.

```bash
# terminal 1 — the state server
bun run fleet:dev

# terminal 2 — the console
bun run dev:console
```

The console listens on `http://127.0.0.1:3002`. The observatory listens on
`http://127.0.0.1:3012`.

Override the ports with `DEV_CONSOLE_PORT` and `FLEET_OBSERVATORY_PORT`.

## Public API surface

| Route | Method | Purpose |
| --- | --- | --- |
| `/` | GET | The console view |
| `/api/state` | GET | Development state snapshot as JSON |
| `/api/fleet` | GET | Agent fleet snapshot as JSON |
| `/api/brief` | GET | The bounded session briefing as Markdown |
| `/api/fleet/stream` | GET | Agent fleet event stream |

Each route proxies the matching observatory endpoint. The console never reads
the `.dev/` directory itself.

## Dependency topology

```text
apps/dev-console (TIER 6)
  -> @workspace/ui      shared primitives and theme
  -> @workspace/state   theme and language providers
  -> @moon/fleet-observatory  read-only development state server
```

The console holds no domain state. Every mutation of the development plan
goes through the `mw dev` command line interface, which owns the contract in
`@moon/fleet-observatory/plan`.

## Verification

```bash
bun run --filter=dev-console typecheck
bun run --filter=dev-console build
bun run --filter=dev-console test
```

## Usage

Open `http://127.0.0.1:3002`. The console refreshes the fleet on a timer and
polls the development state, so a task closed in the command line interface
appears without a manual reload.
