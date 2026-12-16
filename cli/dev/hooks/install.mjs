#!/usr/bin/env node
/**
 * Install the repository git hooks.
 *
 * The hooks live in `.githooks/` and are shipped with the repository. Git is
 * pointed at them with `core.hooksPath`, which is a local repository setting,
 * so the change travels with a clone rather than with a global machine
 * configuration.
 *
 * A global `core.hooksPath` is common on developer machines and silently
 * disables repository hooks when it is left in place. This installer reports
 * that situation instead of hiding it.
 */

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(HERE, "..", "..", "..")
export const HOOKS_DIR = ".githooks"

const HOOK_NAMES = ["pre-commit", "pre-push", "commit-msg"]

/**
 * Read a git configuration value and report where it came from.
 *
 * `git config --show-origin` prints `<origin>\t<value>` per line. The last
 * entry wins because it is the most specific one.
 */
export function readHooksPath(rootDir) {
  try {
    const output = execFileSync("git", ["config", "--show-origin", "--get-all", "core.hooksPath"], {
      cwd: rootDir,
      encoding: "utf8",
    })
    const lines = output.split(/\r?\n/).filter(Boolean)
    if (lines.length === 0) return null

    const entries = lines.map((line) => {
      const tab = line.indexOf("\t")
      if (tab === -1) return { origin: "unknown", value: line.trim() }
      return { origin: line.slice(0, tab).trim(), value: line.slice(tab + 1).trim() }
    })

    const last = entries[entries.length - 1]
    return { ...last, entries }
  } catch {
    return null
  }
}

/**
 * True when a configuration source outside this repository sets the hooks path.
 *
 * A global setting silently disables repository hooks, so it has to be visible.
 */
function hasGlobalOverride(existing, rootDir) {
  if (!existing?.entries) return false
  const normalizedRoot = rootDir.replace(/\\/g, "/").toLowerCase()
  return existing.entries.some((entry) => {
    const origin = entry.origin.replace(/\\/g, "/").toLowerCase()
    if (origin.startsWith(normalizedRoot)) return false
    return entry.value !== HOOKS_DIR
  })
}

/**
 * Point this repository at the committed hooks.
 */
export function installHooks(rootDir) {
  const hooksDirectory = path.join(rootDir, HOOKS_DIR)
  if (!fs.existsSync(hooksDirectory)) {
    return { ok: false, reason: "missing-hooks-directory", path: HOOKS_DIR }
  }

  const existing = readHooksPath(rootDir)
  const globalOverride = hasGlobalOverride(existing, rootDir)

  execFileSync("git", ["config", "core.hooksPath", HOOKS_DIR], {
    cwd: rootDir,
    encoding: "utf8",
  })

  return {
    ok: true,
    hooksPath: HOOKS_DIR,
    previous: existing,
    globalOverride,
    installed: HOOK_NAMES.filter((name) =>
      fs.existsSync(path.join(hooksDirectory, name)),
    ),
  }
}

/**
 * Remove the local hook configuration.
 */
export function uninstallHooks(rootDir) {
  try {
    execFileSync("git", ["config", "--unset", "core.hooksPath"], {
      cwd: rootDir,
      encoding: "utf8",
    })
    return { ok: true }
  } catch {
    return { ok: true, removed: false }
  }
}

/**
 * Report whether the hooks are active.
 */
export function hooksStatus(rootDir) {
  const current = readHooksPath(rootDir)
  const active = current?.value === HOOKS_DIR
  const globalOverride = hasGlobalOverride(current, rootDir)
  return {
    active,
    hooksPath: current?.value ?? null,
    origin: current?.origin ?? null,
    sources: current?.entries ?? [],
    globalOverride,
    hooks: HOOK_NAMES.filter((name) => fs.existsSync(path.join(rootDir, HOOKS_DIR, name))),
  }
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))

if (invokedDirectly) {
  const action = process.argv[2] ?? "status"
  const rootDir = path.resolve(process.argv[3] ?? REPO_ROOT)

  if (action === "install") {
    const result = installHooks(rootDir)
    if (!result.ok) {
      console.error(`Cannot install hooks: ${result.reason} (${result.path})`)
      process.exitCode = 1
    } else {
      console.log(`Git hooks are now active from ${result.hooksPath}/`)
      console.log(`  hooks: ${result.installed.join(", ") || "none found"}`)
      if (result.globalOverride) {
        console.log("")
        console.log(
          `A global core.hooksPath (${result.previous.value}) was in effect and has been overridden for this repository.`,
        )
      }
    }
  } else if (action === "uninstall") {
    uninstallHooks(rootDir)
    console.log("Removed the local core.hooksPath setting.")
  } else {
    const status = hooksStatus(rootDir)
    console.log(`hooks active: ${status.active ? "yes" : "no"}`)
    console.log(`hooks path:   ${status.hooksPath ?? "(not set)"}`)
    console.log(`hooks:        ${status.hooks.join(", ") || "none found"}`)
    if (status.sources.length > 0) {
      console.log("")
      console.log("configuration sources, most specific last:")
      for (const source of status.sources) {
        console.log(`  ${source.origin} -> ${source.value}`)
      }
    }
    if (status.globalOverride) {
      console.log("")
      if (status.active) {
        console.log(
          "A global core.hooksPath is set, but this repository overrides it, so the hooks are active.",
        )
      } else {
        console.log("A global core.hooksPath is overriding the repository hooks.")
        console.log("Run `node cli/dev/hooks/install.mjs install` to fix it.")
      }
    }
  }
}
