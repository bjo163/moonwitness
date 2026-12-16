/**
 * Package manager resolution for validation commands.
 *
 * The repository runs on bun. The runner still detects what is actually
 * installed so a workstation without bun can still verify a task, and so a
 * task recorded with `bun run <script>` is translated to whichever manager is
 * present.
 */

import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const CANDIDATES = ["bun", "pnpm", "npm"]

let cachedRunner = null

function commandExists(command) {
  const probe = process.platform === "win32" ? "where" : "which"
  const result = spawnSync(probe, [command], {
    encoding: "utf8",
    windowsVerbatimArguments: false,
  })
  return result.status === 0 && Boolean(result.stdout?.trim())
}

/**
 * Resolve the package manager to use. The repository preference comes first,
 * then any manager that is actually installed.
 */
export function resolvePackageManager(rootDir = process.cwd()) {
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

function readDeclaredPackageManager(rootDir) {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"))
    return String(manifest.packageManager ?? "").split("@")[0] || null
  } catch {
    return null
  }
}

/**
 * Report the installed package manager version, or null when none is present.
 */
/**
 * Resolve the executable to spawn for a package manager.
 *
 * On Windows a package manager is usually reached through a shell shim that
 * a child process cannot launch. The resolver therefore prefers a native
 * binary, reads a `.cmd` shim for the executable it delegates to, and
 * reports that target instead.
 */
export function resolveExecutable(command) {
  if (process.platform !== "win32") return command

  const probe = spawnSync("where", [command], {
    encoding: "utf8",
    windowsVerbatimArguments: false,
  })
  if (probe.status !== 0) return command

  const candidates = (probe.stdout ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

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
 * Read the executable a Windows shell shim delegates to.
 */
function readShimTarget(shimPath) {
  try {
    const content = fs.readFileSync(shimPath, "utf8")
    const match = /"([^"]+\.(?:exe|cmd|bat))"/i.exec(content)
    if (!match) return null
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
function findSiblingBinary(command, shimPath) {
  const roots = [
    path.dirname(shimPath),
    path.join(path.dirname(shimPath), "node_modules", command, "bin"),
    path.join(path.dirname(path.dirname(shimPath)), "node_modules", command, "bin"),
  ]
  for (const root of roots) {
    const candidate = path.join(root, `${command}.exe`)
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

export function packageManagerVersion(rootDir = process.cwd()) {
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
export function buildRunnerCommand(command, manager = resolvePackageManager()) {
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
