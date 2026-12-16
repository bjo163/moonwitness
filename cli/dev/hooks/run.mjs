#!/usr/bin/env node
/**
 * Git hook entry point.
 *
 * One executable serves every hook so the repository does not carry several
 * shell scripts with duplicated logic. The hook name decides which checks run.
 *
 * Usage:
 *   node cli/dev/hooks/run.mjs pre-commit
 *   node cli/dev/hooks/run.mjs pre-push
 *   node cli/dev/hooks/run.mjs commit-msg <message-file>
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { changedFiles, stagedFiles } from "../hook-support.mjs"
import { PRE_COMMIT_CHECKS, PRE_PUSH_CHECKS, runChecks } from "./checks.mjs"
import { suggestSubject, validateCommitMessage } from "./commit-message.mjs"

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(HERE, "..", "..", "..")

const GREEN = "\x1b[32m"
const YELLOW = "\x1b[33m"
const RED = "\x1b[31m"
const DIM = "\x1b[2m"
const BOLD = "\x1b[1m"
const RESET = "\x1b[0m"

function report(line = "") {
  process.stdout.write(`${line}\n`)
}

function runPreCommit(rootDir) {
  const files = stagedFiles(rootDir)
  if (files.length === 0) {
    report(`${DIM}no staged files; nothing to check${RESET}`)
    return 0
  }

  report(`${BOLD}Pre-commit checks${RESET} ${DIM}(${files.length} staged file(s))${RESET}`)
  const outcome = runChecks(PRE_COMMIT_CHECKS, files, { rootDir })

  for (const result of outcome.results) {
    if (result.skipped) {
      report(`  ${DIM}skip${RESET}  ${result.id} ${DIM}(${result.reason})${RESET}`)
      continue
    }
    const mark = result.passed ? `${GREEN}pass${RESET}` : `${RED}fail${RESET}`
    report(`  ${mark}  ${result.id} ${DIM}${result.durationMs}ms${RESET}`)
  }

  for (const failure of outcome.advisoryFailures) {
    report("")
    report(`${YELLOW}advisory failure: ${failure.id}${RESET} — ${failure.description}`)
    report(failure.output ?? "")
  }

  if (outcome.blockingFailures.length > 0) {
    report("")
    for (const failure of outcome.blockingFailures) {
      report(`${RED}blocking failure: ${failure.id}${RESET} — ${failure.description}`)
      report(failure.output ?? "")
    }
    report("")
    report(`${RED}commit refused${RESET}`)
    return 1
  }

  if (outcome.advisoryFailures.length > 0) {
    report("")
    report(`${YELLOW}the commit was allowed; the advisory failures above still need attention${RESET}`)
  }
  return 0
}

function runPrePush(rootDir) {
  const files = changedFiles(rootDir, { against: "origin/main" })
  const effective = files.length > 0 ? files : changedFiles(rootDir)

  if (effective.length === 0) {
    report(`${DIM}no changes against the base branch; nothing to check${RESET}`)
    return 0
  }

  report(`${BOLD}Pre-push checks${RESET} ${DIM}(${effective.length} changed file(s))${RESET}`)
  const outcome = runChecks(PRE_PUSH_CHECKS, effective, { rootDir })

  for (const result of outcome.results) {
    if (result.skipped) {
      report(`  ${DIM}skip${RESET}  ${result.id} ${DIM}(${result.reason})${RESET}`)
      continue
    }
    const mark = result.passed ? `${GREEN}pass${RESET}` : `${RED}fail${RESET}`
    report(`  ${mark}  ${result.id} ${DIM}${result.durationMs}ms${RESET}`)
  }

  if (outcome.blockingFailures.length > 0) {
    report("")
    for (const failure of outcome.blockingFailures) {
      report(`${RED}blocking failure: ${failure.id}${RESET} — ${failure.description}`)
      report(failure.output ?? "")
    }
    report("")
    report(`${RED}push refused${RESET}`)
    return 1
  }
  return 0
}

function runCommitMsg(rootDir, messageFile) {
  if (!messageFile) {
    report(`${RED}commit-msg hook requires the message file path${RESET}`)
    return 1
  }
  if (!fs.existsSync(messageFile)) {
    report(`${DIM}commit message file not found; nothing to check${RESET}`)
    return 0
  }

  const message = fs.readFileSync(messageFile, "utf8")
  const failures = validateCommitMessage(message)

  if (failures.length === 0) {
    report(`${GREEN}commit message accepted${RESET}`)
    return 0
  }

  report("")
  for (const failure of failures) {
    report(`${RED}commit message rejected${RESET} — ${failure}`)
  }
  report("")
  report(`  suggested subject: ${suggestSubject(message)}`)
  report("")
  report(`${DIM}see DEVELOPMENT.md for the commit guidance${RESET}`)
  return 1
}

/**
 * Dispatch a hook by name.
 */
export function runHook(name, args = [], { rootDir = REPO_ROOT } = {}) {
  switch (name) {
    case "pre-commit":
      return runPreCommit(rootDir)
    case "pre-push":
      return runPrePush(rootDir)
    case "commit-msg":
      return runCommitMsg(rootDir, args[0])
    default:
      report(`unknown hook "${name}"`)
      return 2
  }
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))

if (invokedDirectly) {
  const hookName = process.argv[2]
  if (!hookName) {
    report("usage: node cli/dev/hooks/run.mjs <pre-commit|pre-push|commit-msg> [args]")
    process.exit(2)
  }
  process.exitCode = runHook(hookName, process.argv.slice(3))
}
