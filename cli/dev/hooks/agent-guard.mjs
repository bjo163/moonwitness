/**
 * Guardrails for coding agents.
 *
 * A linter evaluates committed text. An agent guard evaluates what the agent
 * is about to do, which is a different surface: a destructive shell command,
 * a secret written to a file, an edit that breaks the repository contract.
 *
 * The guard is advisory by default and blocking when the caller asks for it.
 */

/**
 * Shell patterns that must not run against this repository.
 */
export const FORBIDDEN_PATTERNS = [
  {
    id: "recursive-delete",
    pattern: /\brm\s+(-[a-zA-Z]*\s+)*-?[a-zA-Z]*[rR][a-zA-Z]*\s+(\/|\*|~|\.\s*$)/,
    reason: "a recursive delete against the filesystem root or home directory",
  },
  {
    id: "force-push",
    pattern: /\bgit\s+push\b[^|;&]*(--force\b|--force-with-lease\b|-f\b)/,
    reason: "a force push can discard other people's commits",
  },
  {
    id: "history-rewrite",
    pattern: /\bgit\s+(reset\s+--hard\b|clean\s+-[a-zA-Z]*[fd]|filter-branch\b|reflog\s+expire\b)/,
    reason: "the command discards local work irrecoverably",
  },
  {
    id: "branch-delete",
    pattern: /\bgit\s+branch\b[^|;&]*\s-D\b/,
    reason: "a forced branch delete discards unmerged commits",
  },
  {
    id: "disk-write",
    pattern: /\b(mkfs(\.\w+)?|dd\s+if=|>\s*\/dev\/[sh]d[a-z])/,
    reason: "the command writes directly to a block device",
  },
]

/**
 * Paths that must not be written by an agent without an explicit review.
 */
export const PROTECTED_PATHS = [
  ".github/workflows/",
  "packages/moon-protocol/src/contracts/",
  "packages/moon-orm/src/",
  ".agents/registry/",
  "scripts/audit-rules.mjs",
]

/**
 * Inspect a shell command and report what it would do.
 */
export function inspectCommand(command) {
  const findings = []
  const text = String(command ?? "")

  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.pattern.test(text)) {
      findings.push({ id: rule.id, severity: "blocking", reason: rule.reason })
    }
  }

  return findings
}

/**
 * Inspect a file write and report whether the target is protected.
 */
export function inspectWrite(filePath) {
  const target = String(filePath ?? "").replace(/\\/g, "/")
  const findings = []

  for (const protectedPath of PROTECTED_PATHS) {
    if (target.startsWith(protectedPath) || target.includes(`/${protectedPath}`)) {
      findings.push({
        id: "protected-path",
        severity: "advisory",
        reason: `${protectedPath} is governed by the repository contract; review the change`,
        path: target,
      })
    }
  }

  if (/\.(env|env\.local)$/.test(target) || /(^|\/)\.env$/.test(target)) {
    findings.push({
      id: "environment-file",
      severity: "blocking",
      reason: "writing an environment file can expose a credential",
      path: target,
    })
  }

  return findings
}

/**
 * Evaluate one agent action.
 *
 * `action` is either `{ kind: "command", command }` or
 * `{ kind: "write", path }`.
 */
export function evaluateAction(action) {
  const findings =
    action?.kind === "write" ? inspectWrite(action.path) : inspectCommand(action?.command)
  return {
    allowed: !findings.some((finding) => finding.severity === "blocking"),
    findings,
  }
}

/**
 * Format the findings for a terminal.
 */
export function formatFindings(findings) {
  if (findings.length === 0) return ""
  const lines = []
  for (const finding of findings) {
    const mark = finding.severity === "blocking" ? "BLOCK" : "WARN"
    lines.push(`  [${mark}] ${finding.reason}`)
  }
  return lines.join("\n")
}
