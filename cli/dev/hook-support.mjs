/**
 * Support for repository git hooks.
 *
 * Hooks have to be fast, so the shared logic here answers one question:
 * which parts of the repository actually changed? Checks then run only for the
 * affected area instead of the whole monorepo.
 */

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

/** Files that never justify a check on their own. */
const IGNORED_PATTERNS = [
  /^docs\//,
  /^\.dev\/brain\//,
  /^\.audit\/runtime\//,
  /(^|\/)node_modules\//,
  /\.(md|mdx|txt|lock)$/,
  /^bun\.lock$/,
]

/**
 * Read the staged file list from git.
 *
 * Falls back to an empty list outside a repository so the hook stays inert
 * instead of failing.
 */
export function stagedFiles(rootDir) {
  try {
    const output = execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR"], {
      cwd: rootDir,
      encoding: "utf8",
    })
    return output.split(/\r?\n/).filter(Boolean)
  } catch {
    return []
  }
}

/**
 * Read the unstaged and staged file list, used by the pre-push hook.
 */
export function changedFiles(rootDir, { against } = {}) {
  try {
    const args = ["diff", "--name-only", "--diff-filter=ACMR"]
    if (against) args.push(against)
    const output = execFileSync("git", args, {
      cwd: rootDir,
      encoding: "utf8",
    })
    return output.split(/\r?\n/).filter(Boolean)
  } catch {
    return []
  }
}

/**
 * Keep only the files that can affect behaviour.
 */
export function significantFiles(files) {
  return files.filter((file) => !IGNORED_PATTERNS.some((pattern) => pattern.test(file)))
}

/**
 * Map a changed file to the workspace package that owns it.
 */
export function owningPackage(rootDir, file) {
  const parts = file.split("/")
  if (parts.length < 2) return null
  if (parts[0] !== "apps" && parts[0] !== "packages") return null

  const packageDir = path.join(rootDir, parts[0], parts[1])
  if (!fs.existsSync(path.join(packageDir, "package.json"))) return null
  return `${parts[0]}/${parts[1]}`
}

/**
 * Group changed files by the workspace that owns them.
 */
export function affectedWorkspaces(rootDir, files) {
  const workspaces = new Set()
  for (const file of files) {
    const owner = owningPackage(rootDir, file)
    if (owner) workspaces.add(owner)
  }
  return [...workspaces].sort()
}

/**
 * Detect the changed workspace scope.
 *
 * A change outside any workspace is treated as a repository-wide change,
 * because shared tooling such as the audit rules can be affected by it.
 */
export function detectScope(rootDir, files) {
  const significant = significantFiles(files)
  if (significant.length === 0) {
    return { level: "none", workspaces: [], files: [] }
  }

  const workspaces = affectedWorkspaces(rootDir, significant)
  const outside = significant.filter((file) => !owningPackage(rootDir, file))

  if (outside.length > 0) {
    return { level: "repo", workspaces, files: significant }
  }
  return { level: "workspace", workspaces, files: significant }
}

/**
 * Run a command and report whether it succeeded.
 */
export function runCheck(command, { rootDir, timeoutMs = 180000, env } = {}) {
  const started = Date.now()
  try {
    execFileSync(command, {
      cwd: rootDir,
      encoding: "utf8",
      timeout: timeoutMs,
      stdio: "pipe",
      shell: true,
      env: { ...process.env, ...env },
    })
    return { command, passed: true, durationMs: Date.now() - started }
  } catch (error) {
    const output = `${error.stdout ?? ""}${error.stderr ?? ""}`.trim()
    return {
      command,
      passed: false,
      durationMs: Date.now() - started,
      output: output.slice(-4000),
    }
  }
}
