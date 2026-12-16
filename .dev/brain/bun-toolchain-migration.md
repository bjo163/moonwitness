---
slug: bun-toolchain-migration
title: Repository toolchain moved from pnpm to bun
created: 2026-12-16
tags: toolchain,ci,migration
status: active
---

The repository runs on bun, not pnpm. This was a deliberate migration, not a
leftover from an install accident.

## What changed

- `packageManager` is `bun@1.4.5`.
- `bun.lock` is the only lockfile. `pnpm-lock.yaml` and `pnpm-workspace.yaml`
  were removed so the install has a single source of truth.
- The workspace declaration lives in the `workspaces` field of `package.json`.
  Bun reads that field directly.
- `allowBuilds` from the old pnpm workspace file became `trustedDependencies`
  in `package.json`.
- CI installs through `oven-sh/setup-bun`, pinned to an immutable commit SHA
  as the workflow policy requires.

## Why bun rather than keeping pnpm

The workstation and the container images were already bun-based. Keeping two
package managers meant the same repository installed differently in different
places, which is exactly the kind of drift the audit scores penalise.

## What bun changed about the scripts

Bun executes TypeScript directly, so the `tsx` indirection is gone:

```text
pnpm --filter=api exec tsx ../../scripts/verify-contracts.ts
  -> bun run scripts/verify-contracts.ts
```

The contract scripts resolve paths from their own location, so they run from
the repository root without changing behaviour.

## Constraint worth remembering

`bun run --filter <package> <script>` only resolves scripts that the target
package actually declares. Several skills referenced a `test` script that most
packages never had, so those commands could not run under either package
manager. That gap predates this migration and is still open.

## Verification

```bash
bun run verify:foundation
bun run prompt:validate:dev
```
