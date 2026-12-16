/**
 * Verification primitives for the dev lifecycle.
 *
 * A task closes only when its validation evidence is green. Two evidence kinds
 * are supported:
 *
 *   - `command`  a repository validation command, executed on demand
 *   - `source`   a structured source check, evaluated by the shared evaluator in
 *                `scripts/umbrella-evidence.mjs`
 *
 * The command allowlist keeps verification inside repository-owned checks
 * (see `rule.governance.least-privilege` in `.agents/registry/rules.json`).
 */

import { spawnSync } from "node:child_process"
import { evaluateSourceCheck } from "../../scripts/umbrella-evidence.mjs"
import { buildRunnerCommand, resolveExecutable, resolvePackageManager } from "./runner.mjs"

/** Repository validation commands that may gate a task. */
export const ALLOWED_COMMANDS = [
  "audit:rules",
  "audit:umbrella:validate",
  "build",
  "contracts:verify",
  "governance:validate",
  "lint",
  "prompt:validate",
  "prompt:validate:dev",
  "test",
  "test:scripts",
  "testability:check",
  "typecheck",
  "verify:foundation",
  "workflow:check",
]

/**
 * A command is allowed when its first token is a known repository script.
 * Extra arguments are permitted so `bun run test:scripts cli/tests` still works.
 */
export function isAllowedCommand(command) {
  if (typeof command !== "string") return false
  const trimmed = command.trim()
  if (!trimmed) return false
  if (/[;&|><`$]/.test(trimmed)) return false
  const tokens = trimmed.split(/\s+/)
  if (tokens[0] !== "bun" && tokens[0] !== "pnpm") return false
  if (tokens[0] === "bun" && tokens[1] !== "run") return false
  const script = tokens[0] === "bun" ? tokens[2] : tokens[1]
  if (!script) return false
  return ALLOWED_COMMANDS.includes(script)
}

/**
 * Run a validation command inside the repository root.
 * Returns a structured result instead of throwing so callers can record the
 * failure evidence on the task.
 */
export function runValidationCommand(command, { rootDir, timeoutMs = 600000 } = {}) {
  if (!isAllowedCommand(command)) {
    return {
      passed: false,
      command: command ?? null,
      exitCode: null,
      output: `command is not in the repository validation allowlist: ${command}`,
      skipped: true,
    }
  }

  const manager = resolvePackageManager()
  if (!manager) {
    return {
      passed: false,
      command,
      exitCode: null,
      output: "no package manager found (pnpm, bun, or npm required)",
      skipped: true,
    }
  }

  const runner = buildRunnerCommand(command, manager)
  const [executable = "", ...executableArgs] = runner.command
  const result = spawnSync(resolveExecutable(executable), executableArgs, {
    cwd: rootDir,
    encoding: "utf8",
    timeout: timeoutMs,
    env: process.env,
    windowsVerbatimArguments: false,
  })

  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim()
  return {
    passed: result.status === 0,
    command,
    exitCode: result.status ?? null,
    output: output.slice(-4000),
    skipped: false,
    manager: runner.manager,
  }
}

/**
 * Evaluate a structured source check with the shared evaluator.
 */
export function runSourceCheck(check, { rootDir, context = {} } = {}) {
  try {
    const passed = evaluateSourceCheck(rootDir, check, context)
    return { passed, check, error: null }
  } catch (error) {
    return { passed: false, check, error: error.message }
  }
}

/**
 * Evaluate every piece of evidence attached to a task.
 * All of them must pass for the task to be closable.
 */
export function evaluateTaskEvidence(task, options = {}) {
  const evidence = []

  for (const check of task.source_checks ?? []) {
    const result = runSourceCheck(check, options)
    evidence.push({
      kind: "source",
      id: check.id ?? check.type,
      passed: result.passed,
      detail: result.error ?? check.path ?? check.type,
    })
  }

  if (task.validation) {
    const result = runValidationCommand(task.validation, options)
    evidence.push({
      kind: "command",
      id: task.validation,
      passed: result.passed,
      detail: result.skipped ? result.output : `exit ${result.exitCode}`,
      output: result.output,
    })
  }

  return {
    passed: evidence.every((item) => item.passed),
    hasEvidence: evidence.length > 0,
    evidence,
  }
}
