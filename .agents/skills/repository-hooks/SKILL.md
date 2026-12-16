---
name: repository-hooks
description: >-
  Use this skill to operate the repository git hooks: install them, understand their
  severity tiers, extend the check set, and review what a coding agent is about to do.
---

# Repository Hooks Skill

Owns the git hooks shipped in `.githooks/` and the coding-agent guardrails.

## Installation

The hooks are plain shell scripts that delegate to one Node entry point. There
is no hook manager and no dependency to keep current.

```bash
bun run hooks:install   # point this repository at .githooks/
bun run hooks:status    # report whether the hooks are active
```

`core.hooksPath` is written to the repository's own git configuration, so it
travels with a clone. A global `core.hooksPath` is common on developer machines
and silently disables repository hooks; the installer reports it when found.

## Hook Surface

| Hook | Runs | Checks |
| --- | --- | --- |
| `pre-commit` | staged files | governance registry, workflow policy, plan contract, constitutional audit |
| `pre-push` | changed files | typecheck, constitutional audit, contract drift |
| `commit-msg` | the message | conventional commit format |

## Severity Tiers

Checks protect different things, so they refuse a commit differently.

| Tier | Checks | Behaviour |
| --- | --- | --- |
| Blocking | governance registry, workflow policy, plan contract | the commit is refused |
| Advisory | constitutional audit | the failure is reported, the commit proceeds |
| Push-level | typecheck, audit, contract drift | the push is refused |

A check runs only when a changed file matches what it inspects, so a
documentation-only commit does not pay for the type checker.

## Adding a Check

Add the check to `cli/dev/hooks/checks.mjs` with a `when` predicate that
selects the files it inspects. A check without a predicate runs on every
commit, which is how slow checks end up being abandoned.

```js
blockingCheck({
  id: "example",
  command: "bun run example",
  description: "what the check protects",
  when: (files) => files.some((file) => file.startsWith("packages/example/")),
  timeoutMs: 60000,
})
```

## Agent Guardrails

The guard reviews what an agent is about to do, which is a different surface
from what it wrote.

```bash
bun run hooks:guard
```

It refuses destructive shell commands, force pushes, hard resets, and writes to
environment files, and warns on paths governed by the repository contract.
The Claude Code hook configuration in `.claude/settings.json` wires it into the
tool-use events of the agent harness.

The guard is a separate layer from the git hooks: the git hooks are the
authoritative gate on what lands in the repository, and the guard is a
guardrail during generation.

## Canonical Source Files

- `.githooks/` — the shipped hook scripts
- `cli/dev/hooks/run.mjs` — hook entry point
- `cli/dev/hooks/checks.mjs` — the check set and severity tiers
- `cli/dev/hooks/commit-message.mjs` — conventional commit validation
- `cli/dev/hooks/agent-guard.mjs` — agent action review
- `cli/dev/hooks/install.mjs` — installation and status
- `cli/dev/hook-support.mjs` — changed file detection and scoping

## Verification Command

```bash
bun run governance:validate
bun run workflow:check
bunx vitest run cli/tests/dev-hooks.test.ts cli/tests/dev-agent-guard.test.ts
```
