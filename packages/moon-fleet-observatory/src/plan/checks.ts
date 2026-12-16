/**
 * Verification primitives for the dev lifecycle.
 *
 * A task closes only when its validation evidence is green. Two evidence kinds
 * are supported:
 *
 *   - `command`  a repository validation command, executed on demand
 *   - `source`   a structured source check, evaluated by the shared evaluator
 *
 * The command allowlist keeps verification inside repository-owned checks
 * (see `rule.governance.least-privilege` in `.agents/registry/rules.json`).
 *
 * The package manager resolution and the source-check evaluator are ported
 * here so the plan lifecycle never reaches outside the package boundary.
 */

import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import type { EvidenceItem, SourceCheck } from "./types.js"

/* ------------------------------------------------------------------ *
 * Repository command allowlist
 * ------------------------------------------------------------------ */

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
export function isAllowedCommand(command: unknown): boolean {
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

/* ------------------------------------------------------------------ *
 * Package manager resolution
 * ------------------------------------------------------------------ */

const CANDIDATES = ["bun", "pnpm", "npm"]

let cachedRunner: string | null = null

function commandExists(command: string): boolean {
  const probe = process.platform === "win32" ? "where" : "which"
  const result = spawnSync(probe, [command], {
    encoding: "utf8",
    windowsVerbatimArguments: false,
  })
  return result.status === 0 && Boolean(result.stdout?.trim())
}

function readDeclaredPackageManager(rootDir: string): string | null {
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(rootDir, "package.json"), "utf8"),
    ) as { packageManager?: string }
    return String(manifest.packageManager ?? "").split("@")[0] || null
  } catch {
    return null
  }
}

/**
 * Resolve the package manager to use. The repository preference comes first,
 * then any manager that is actually installed.
 */
export function resolvePackageManager(
  rootDir: string = process.cwd(),
): string | null {
  if (cachedRunner) return cachedRunner

  const declared = readDeclaredPackageManager(rootDir)
  const order = declared
    ? [declared, ...CANDIDATES.filter((item) => item !== declared)]
    : CANDIDATES

  for (const candidate of order) {
    if (commandExists(candidate)) {
      cachedRunner = candidate
      return cachedRunner
    }
  }

  cachedRunner = null
  return null
}

/**
 * Resolve the executable to spawn for a package manager.
 *
 * On Windows a package manager is installed as a shim (`bun.cmd`), and the
 * bare command name is not spawnable without its extension. The resolver
 * therefore reports the file the operating system can actually launch.
 */
/**
 * Read the executable a Windows shell shim delegates to.
 */
function readShimTarget(shimPath: string): string | null {
  try {
    const content = fs.readFileSync(shimPath, 'utf8')
    const match = /"([^"]+\.(?:exe|cmd|bat))"/i.exec(content)
    if (!match?.[1]) return null
    return path.resolve(path.dirname(shimPath), match[1])
  } catch {
    return null
  }
}

/**
 * Find the real binary behind a package manager shim.
 *
 * A shim installed through a version manager delegates to a binary that
 * lives beside it, so the binary is located by name when the shim does not
 * name a usable target.
 */
function findSiblingBinary(command: string, shimPath: string): string | null {
  const roots = [
    path.dirname(shimPath),
    path.join(path.dirname(shimPath), 'node_modules', command, 'bin'),
    path.join(path.dirname(path.dirname(shimPath)), 'node_modules', command, 'bin'),
  ]
  for (const root of roots) {
    const candidate = path.join(root, `${command}.exe`)
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

export function resolveExecutable(command: string): string {
  if (process.platform !== 'win32') return command

  const probe = spawnSync('where', [command], {
    encoding: 'utf8',
    windowsVerbatimArguments: false,
  })
  if (probe.status !== 0) return command

  const candidates = (probe.stdout ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line): line is string => Boolean(line))

  for (const candidate of candidates) {
    if (/\.exe$/i.test(candidate) && fs.existsSync(candidate)) return candidate
  }

  for (const candidate of candidates) {
    if (!/\.(cmd|bat)$/i.test(candidate)) continue
    const target = readShimTarget(candidate)
    if (target && fs.existsSync(target) && !/\.(cmd|bat)$/i.test(target)) return target
    const sibling = findSiblingBinary(command, candidate)
    if (sibling) return sibling
  }

  return candidates[0] ?? command
}

/**
 * Report the installed package manager version, or null when none is present.
 */
export function packageManagerVersion(
  rootDir: string = process.cwd(),
): string | null {
  const manager = resolvePackageManager(rootDir)
  if (!manager) return null

  const result = spawnSync(resolveExecutable(manager), ["--version"], {
    cwd: rootDir,
    encoding: "utf8",
    windowsVerbatimArguments: false,
  })
  if (result.status !== 0) return null
  return result.stdout?.trim() || null
}

/**
 * Translate a script invocation into the resolved package manager.
 *
 * `bun run audit:rules` becomes `pnpm audit:rules` when only pnpm is present.
 */
export function buildRunnerCommand(
  command: string,
  manager: string | null = resolvePackageManager(),
): { command: string[]; manager: string | null } {
  const tokens = command.trim().split(/\s+/)
  if (tokens[0] !== "bun") {
    return { command: tokens, manager: null }
  }

  // `bun run <script>` and `bun <script>` both address a repository script.
  const script = tokens[1] === "run" ? tokens[2] : tokens[1]
  const rest = tokens.slice(tokens[1] === "run" ? 3 : 2)
  if (!script) return { command: tokens, manager: null }

  if (manager === "pnpm") {
    return { command: ["pnpm", script, ...rest], manager: "pnpm" }
  }
  if (manager === "npm") {
    return { command: ["npm", "run", script, ...rest], manager: "npm" }
  }
  return { command: ["bun", "run", script, ...rest], manager: "bun" }
}

/* ------------------------------------------------------------------ *
 * Structured source checks
 * ------------------------------------------------------------------ */

function readText(rootDir: string, relativePath: string): string | null {
  const fullPath = path.join(rootDir, relativePath)
  return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, "utf8") : null
}

function contextValue(
  context: Record<string, unknown>,
  dottedPath: string | undefined,
): unknown {
  return String(dottedPath || "")
    .split(".")
    .filter(Boolean)
    .reduce<unknown>(
      (value, key) =>
        (value as Record<string, unknown> | null | undefined)?.[key],
      context,
    )
}

/**
 * Evaluate a structured source check against the repository tree.
 */
export function evaluateSourceCheck(
  rootDir: string,
  check: SourceCheck,
  context: Record<string, unknown> = {},
): boolean {
  if (check.type === "context_equals") {
    return contextValue(context, check.context_path) === check.value
  }
  const fullPath = path.join(rootDir, check.path!)
  if (check.type === "file_exists") return fs.existsSync(fullPath)
  const text = readText(rootDir, check.path!)
  if (text === null) return false
  if (check.type === "contains_all") {
    return check.values!.every((value) => text.includes(value))
  }
  if (check.type === "json_script") {
    try {
      const parsed = JSON.parse(text) as {
        scripts?: Record<string, unknown>
      }
      return (
        typeof parsed?.scripts?.[check.script!] === "string" &&
        (parsed.scripts![check.script!] as string).trim().length > 0
      )
    } catch {
      return false
    }
  }
  throw new Error(`Unknown source check type ${check.type}`)
}

/* ------------------------------------------------------------------ *
 * Task evidence
 * ------------------------------------------------------------------ */

/** Options shared by the evidence evaluators. */
export interface EvidenceOptions {
  rootDir?: string
  timeoutMs?: number
  context?: Record<string, unknown>
}

/** The outcome of a repository validation command. */
export interface ValidationResult {
  passed: boolean
  command: string | null
  exitCode: number | null
  output: string
  skipped: boolean
  manager?: string | null
}

/** The outcome of a structured source check. */
export interface SourceCheckResult {
  passed: boolean
  check: SourceCheck
  error: string | null
}

/** The aggregate evidence attached to a task. */
export interface TaskEvidenceResult {
  passed: boolean
  hasEvidence: boolean
  evidence: EvidenceItem[]
}

/** The task fields the evidence evaluator reads. */
export interface EvidenceTask {
  validation?: string | null
  source_checks?: SourceCheck[]
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Run a validation command inside the repository root.
 * Returns a structured result instead of throwing so callers can record the
 * failure evidence on the task.
 */
export function runValidationCommand(
  command: string | null | undefined,
  { rootDir, timeoutMs = 600000 }: EvidenceOptions = {},
): ValidationResult {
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
      command: command ?? null,
      exitCode: null,
      output: "no package manager found (pnpm, bun, or npm required)",
      skipped: true,
    }
  }

  // The allowlist check above already rejected a missing command.
  const runner = buildRunnerCommand(command as string, manager)
  const [executable = '', ...executableArgs] = runner.command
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
    command: command ?? null,
    exitCode: result.status ?? null,
    output: output.slice(-4000),
    skipped: false,
    manager: runner.manager,
  }
}

/**
 * Evaluate a structured source check with the shared evaluator.
 */
export function runSourceCheck(
  check: SourceCheck,
  { rootDir = process.cwd(), context = {} }: EvidenceOptions = {},
): SourceCheckResult {
  try {
    const passed = evaluateSourceCheck(rootDir, check, context)
    return { passed, check, error: null }
  } catch (error) {
    return { passed: false, check, error: errorMessage(error) }
  }
}

/**
 * Evaluate every piece of evidence attached to a task.
 * All of them must pass for the task to be closable.
 */
export function evaluateTaskEvidence(
  task: EvidenceTask,
  options: EvidenceOptions = {},
): TaskEvidenceResult {
  const evidence: EvidenceItem[] = []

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
