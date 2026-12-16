/**
 * Hook checks.
 *
 * Each check declares the files it reacts to, so a commit that touches only
 * documentation does not pay for the type checker. Checks are grouped into two
 * tiers: blocking checks that protect the repository contract, and advisory
 * checks that report without refusing the commit.
 */

import { detectScope, runCheck } from "../hook-support.mjs"

/**
 * A blocking check runs when its trigger files are present.
 */
export function blockingCheck({ id, command, description, when, timeoutMs }) {
  return { id, command, description, when, severity: "blocking", timeoutMs }
}

/**
 * An advisory check reports its finding but never refuses the commit.
 */
export function advisoryCheck({ id, command, description, when, timeoutMs }) {
  return { id, command, description, when, severity: "advisory", timeoutMs }
}

/**
 * Checks that apply to any change touching the audited surfaces.
 */
export const AUDITED_SURFACES = [
  "apps/",
  "packages/",
  "scripts/",
  "tools/",
  "cli/",
  ".agents/",
  "package.json",
  "docker-compose.yml",
]

const touchesAuditedSurface = (files) =>
  files.some((file) =>
    AUDITED_SURFACES.some((surface) => file === surface || file.startsWith(surface)),
  )

/**
 * The check set applied before a commit.
 *
 * The governance checks are cheap and protect the repository contract, so they
 * block. The build and test checks are slow and are advisory at commit time;
 * the pipeline runs them as blocking gates.
 */
export const PRE_COMMIT_CHECKS = [
  blockingCheck({
    id: "governance",
    command: "bun run governance:validate",
    description: "governance registry references",
    when: touchesAuditedSurface,
    timeoutMs: 60000,
  }),
  blockingCheck({
    id: "workflow-policy",
    command: "bun run workflow:check",
    description: "workflow action pinning policy",
    when: (files) => files.some((file) => file.startsWith(".github/")),
    timeoutMs: 60000,
  }),
  blockingCheck({
    id: "plan-contract",
    command: "bun run prompt:validate:dev",
    description: "development plan packet contract",
    when: (files) => files.some((file) => file.startsWith(".dev/plans/")),
    timeoutMs: 60000,
  }),
  advisoryCheck({
    id: "audit",
    command: "bun run audit:rules",
    description: "constitutional audit",
    when: touchesAuditedSurface,
    timeoutMs: 180000,
  }),
]

/**
 * The check set applied before a push.
 *
 * These are the heavier graph-level checks, scoped to the affected workspaces.
 */
export const PRE_PUSH_CHECKS = [
  blockingCheck({
    id: "typecheck",
    command: "bun run typecheck",
    description: "workspace type check",
    when: (files) => files.length > 0,
    timeoutMs: 600000,
  }),
  blockingCheck({
    id: "audit",
    command: "bun run audit:rules",
    description: "constitutional audit",
    when: (files) => files.length > 0,
    timeoutMs: 180000,
  }),
  blockingCheck({
    id: "contract-drift",
    command: "bun run contracts:verify",
    description: "contract drift check",
    when: (files) =>
      files.some((file) => file.startsWith("packages/moon-protocol/") || file.startsWith("packages/moon-server/")),
    timeoutMs: 180000,
  }),
]

/**
 * Run a check set against the changed files.
 */
export function runChecks(checks, files, { rootDir, dryRun = false } = {}) {
  const scope = detectScope(rootDir, files)
  const results = []

  for (const check of checks) {
    const applies = check.when ? check.when(scope.files) : true
    if (!applies) {
      results.push({
        id: check.id,
        selected: false,
        skipped: true,
        reason: "no matching changed files",
      })
      continue
    }

    if (dryRun) {
      results.push({
        id: check.id,
        selected: true,
        skipped: true,
        reason: "dry run",
        severity: check.severity,
        command: check.command,
        description: check.description,
      })
      continue
    }

    const outcome = runCheck(check.command, { rootDir, timeoutMs: check.timeoutMs })
    results.push({
      id: check.id,
      selected: true,
      skipped: false,
      severity: check.severity,
      command: check.command,
      description: check.description,
      passed: outcome.passed,
      durationMs: outcome.durationMs,
      output: outcome.output,
    })
  }

  const failures = results.filter((result) => result.selected && !result.passed)
  return {
    scope,
    results,
    failures,
    blockingFailures: failures.filter((result) => result.severity === "blocking"),
    advisoryFailures: failures.filter((result) => result.severity === "advisory"),
  }
}
