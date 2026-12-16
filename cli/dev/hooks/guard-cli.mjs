#!/usr/bin/env node
/**
 * Agent guard entry point.
 *
 * Reads a JSON payload describing an agent action and reports whether the
 * action may proceed. The exit code carries the verdict: 0 allows, 1 refuses.
 *
 * Input shapes:
 *   { "kind": "command", "command": "rm -rf /" }
 *   { "kind": "write",   "path": ".github/workflows/ci.yml" }
 *
 * The payload arrives on stdin, which is how Claude Code, Cursor, and other
 * agent harnesses pass hook input.
 */

import fs from "node:fs"
import { evaluateAction, formatFindings } from "./agent-guard.mjs"

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8")
  } catch {
    return ""
  }
}

function parsePayload(raw, fallback) {
  if (!raw.trim()) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function main() {
  const args = process.argv.slice(2)
  const inline = args.find((arg) => !arg.startsWith("--"))
  const fallback = inline
    ? { kind: "command", command: inline }
    : { kind: "command", command: "" }

  const payload = parsePayload(readStdin(), fallback)
  const result = evaluateAction(payload)

  if (result.findings.length > 0) {
    console.error("Agent action review:")
    console.error(formatFindings(result.findings))
  }

  if (!result.allowed) {
    console.error("")
    console.error("Action refused. Rewrite it so it does not risk the repository.")
    process.exitCode = 1
    return
  }

  process.exitCode = 0
}

main()
