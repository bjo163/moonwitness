# MoonWitness Development Workflow

Status: **Canonical** for branch, validation, database, and promotion flow.

## Branch model

```text
feature
   |
   v
  dev  ──(auto)──▶  main  ──(auto)──▶  release
```

### `main`

Stable/release branch. Normal development does not happen directly on `main`; it receives changes automatically after integration and verification on `dev` and should remain deployable.

### `dev`

Integration branch. Completed feature work lands here for integration, regression, migration, and cross-addon verification before automatic promotion to `main`.

### `feature`

Active development branch. New features, fixes, refactors, and experiments remain here until their applicable checks and review are complete.

## Promotion flow (Automatic)

```text
feature
  -> test + review + Foundation CI
  -> dev (push)
  -> Foundation CI completes successfully on dev
  -> Auto Release workflow triggers automatically:
     1. promotes dev → main (-X theirs, dev wins)
     2. bumps patch version [skip ci]
     3. creates & pushes version tag (vX.Y.Z)
     4. creates GitHub Release (auto-generated notes)
     5. syncs version bump back to dev (fast-forward, [skip ci])
```

Do not skip `dev` for ordinary work. The automatic pipeline handles the rest.

## Database workflow

Canonical production-safe commands:

```text
bun run db:install
bun run --filter api db:verify
```

`db:install` applies pending migrations, validates canonical seed artifacts, loads required base data, and seeds the Witness graph core. Demo/sample data is separate and is loaded only through the explicit demo paths or flags.

`db:verify` checks migration integrity and canonical seed integrity without treating application startup as a schema-mutation mechanism.

Production deployment must complete both install and verification before application services are promoted. The canonical deployment scripts enforce this for Docker Compose and PM2 paths.

Production deployment is triggered automatically by the owner's webhook on `main` push (after Auto Release).

## CI policy

The canonical workflow is:

```text
.github/workflows/foundation-ci.yml
```

Foundation CI runs on pushes to `dev`, pull requests to `main`/`dev`, and manual dispatch. **Runner is hardcoded to `ubuntu-latest`** (no `CI_RUNNER` indirection).

Audit implementation and test commands are documented in [scripts/README.md](scripts/README.md).
Run `bun run test:scripts` for focused audit regression coverage.

Every Foundation CI check is blocking:

```text
bun install --frozen-lockfile
node scripts/audit-rules.mjs
bun run lint
bun run typecheck
bun run test
bun run build
```

The workflow checks out the exact pull-request head SHA for validation. A failed Audit, Lint, Typecheck, Test, or Build check blocks promotion.

## Git hooks

The repository ships its own hooks in `.githooks/`. They are plain shell
scripts that delegate to one Node entry point, so there is no hook manager to
install and no dependency to keep current.

```text
.githooks/pre-commit   fast checks against the staged files
.githooks/pre-push     heavier checks against the changed files
.githooks/commit-msg   conventional commit message validation
```

Install them once per clone:

```bash
bun run hooks:install
```

That writes `core.hooksPath` into the repository's own git configuration, so it
travels with the clone rather than with a machine-wide setting. A global
`core.hooksPath` is common on developer machines and silently disables
repository hooks, so the installer reports it when it finds one.

```bash
bun run hooks:status    # report whether the hooks are active
```

### Severity tiers

Checks are grouped by what they protect:

| Tier | Checks | Behaviour |
| --- | --- | --- |
| Blocking | governance registry, workflow policy, plan contract | the commit is refused |
| Advisory | constitutional audit | the failure is reported, the commit proceeds |
| Push-level | typecheck, audit, contract drift | the push is refused |

A check only runs when a changed file matches what it inspects. A commit that
touches documentation does not pay for the type checker.

### Agent guardrails

The guard in `cli/dev/hooks/agent-guard.mjs` reviews what a coding agent is
about to do rather than what it wrote. It refuses destructive shell commands,
force pushes, hard resets, and writes to environment files, and it warns on
paths governed by the repository contract.

```bash
bun run hooks:guard
```

The Claude Code hook configuration in `.claude/settings.json` wires the guard
into the tool-use events of the agent harness.

The Production PostgreSQL Certification workflow is:

```text
.github/workflows/witness-postgres-certification.yml
```

It validates a clean PostgreSQL lifecycle using the same `apps/api/Dockerfile` artifact used by production Compose:

```text
fresh PostgreSQL
-> build exact candidate API image
-> db:install
-> db:verify
-> Witness graph certification
-> backup/restore smoke
-> API boot
-> /health/ready
-> quality/security regressions
```

**It runs only on manual dispatch** (`workflow_dispatch`). Database or deployment-sensitive changes should be certified manually via dispatch before or after promotion; the automatic pipeline does not block on it.

Additional manual workflow: `.github/workflows/manual-verification.yml` (Python microservices + E2E browser flows).

## Development console

The console shows the development plan, the local coding-agent fleet, and the
governance registry in one place. It is the only user interface for
development state.

```bash
# terminal 1 — the read-only state server
bun run fleet:dev

# terminal 2 — the console
bun run dev:console
```

The console listens on `http://127.0.0.1:3002` and the state server on
`http://127.0.0.1:3012`. The console reads the state server through its own
proxy routes, so the development state has exactly one owner.

```text
Views: overview · plan · fleet · agents · notes · hooks
```

The state server is read-only. Every mutation of the plan goes through the
command line interface:

```bash
node cli/mw.mjs dev plan new --type feature --title "..."
node cli/mw.mjs dev task add <plan_id> --milestone M1 --title "..."
node cli/mw.mjs dev done <task_code>
node cli/mw.mjs dev brief
```

`dev done` runs the task's validation command and refuses the close when that
command fails, so a task cannot be declared done without evidence.

## Change discipline

Before coding:

1. Identify the owning addon/package.
2. Confirm the change follows `ARCHITECTURE.md`.
3. Prefer an existing canonical mechanism over a parallel abstraction.
4. For data changes, identify transaction, security, and migration impact.
5. Add or update tests with behavior changes.

## Commit guidance

Prefer focused conventional commits, for example:

```text
docs: define addon contract
fix(orm): create real transaction context
fix(security): fail closed on missing grants
refactor(server): keep REST handler transport-only
feat(cab): add wisdom model
```

Avoid mixing unrelated UI, ORM, migration, and domain work in one commit.

## Definition of done

A feature is ready for `dev` when its applicable lint, typecheck, tests, build, architecture, security, transaction, and migration checks pass and Foundation CI is green.

A `dev` candidate is ready for `main` when Foundation CI is green — the Auto Release workflow handles promotion and versioning automatically. For database/deployment-sensitive changes, manually run PostgreSQL Certification workflow before or after.

A release is deployable only when the production deployment path can build the intended artifacts, apply and verify migrations, pass readiness checks, and start the public portals reproducibly.

## Emergency fixes

If an urgent production fix must begin from `main`, reconcile the resulting fix back into `dev` and active feature work so branch history does not diverge. The next automatic promotion will include it.
