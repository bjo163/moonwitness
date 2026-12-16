/**
 * Import task cards from a research report into a plan packet.
 *
 * The repository evolution prompt emits task cards in a fixed Markdown shape.
 * This module converts those cards into plan packets that satisfy the canonical
 * contract in `tools/packet-schema.mjs`, so an emitted report can be executed
 * with `dev done` instead of being retyped by hand.
 *
 * Card shape:
 *
 *   ### [TASK-ID] · Title
 *   **Category:** ...
 *   **Evidence:** ...
 *   **Validation:** ...
 *   **Dependencies:** ...
 */

import { createPlan, validatePacket, writePlan } from "@moon/fleet-observatory/plan"
import { isAllowedCommand } from "./checks.mjs"

const CARD_HEADING = /^#{2,4}\s*\[\s*([A-Za-z0-9._-]+)\s*\]\s*[·|-]?\s*(.+)$/
const FIELD = /^\*\*([A-Za-z][A-Za-z /_-]*):\*\*\s*(.*)$/

/**
 * Split a report into task card blocks.
 */
export function extractCards(markdown) {
  const lines = markdown.split(/\r?\n/)
  const cards = []
  let current = null

  for (const line of lines) {
    const heading = CARD_HEADING.exec(line)
    if (heading) {
      if (current) cards.push(current)
      current = { id: heading[1], title: heading[2].trim(), fields: {}, body: [] }
      continue
    }
    if (!current) continue

    const field = FIELD.exec(line.trim())
    if (field) {
      const key = field[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, "_")
      current.fields[key] = field[2].trim()
      continue
    }
    current.body.push(line)
  }

  if (current) cards.push(current)
  return cards
}

/**
 * Collect a field that may span several lines. The card shape writes the
 * descriptive sections as a bold label on its own line followed by content.
 */
function collectSection(card, label) {
  const body = card.body.join("\n")
  const pattern = new RegExp(`\\*\\*${label}\\*\\*\\s*\\n([\\s\\S]*?)(?=\\n\\*\\*[A-Za-z][A-Za-z /_-]*\\*\\*|\\n###|$)`, "i")
  const match = pattern.exec(body)
  return match ? match[1].trim() : ""
}

function firstLine(text) {
  const line = text.split(/\r?\n/).find((item) => item.trim().length > 0)
  return line ? line.replace(/^[-*\d.\s]+/, "").trim() : ""
}

/**
 * Map a task card onto the packet todo shape.
 */
export function cardToTodo(card, { projectCode, milestoneCode, knownCodes }) {
  const evidence = collectSection(card, "Evidence")
  const validationRaw = card.fields.validation ?? collectSection(card, "Validation")
  const dependenciesRaw = card.fields.dependencies ?? collectSection(card, "Dependencies")

  const dependencies = [
    ...(dependenciesRaw.match(/[A-Za-z0-9._-]+/g) ?? []),
  ].filter((code) => knownCodes.has(code) && code !== card.id)

  const evidenceSummary = firstLine(evidence) || card.fields.category || "Imported task card"
  const validation = normalizeValidation(validationRaw)

  return {
    code: card.id,
    title: card.title,
    project_code: projectCode,
    milestone_code: milestoneCode,
    status: "PROPOSED",
    actor_id: "agent.development.orchestrator",
    skill_name: "skill.development.task-lifecycle",
    target_file: card.fields.owner_package_surface ?? card.fields.owner_package ?? "AGENTS.md",
    action_type: "modify",
    evidence_required: evidenceSummary,
    validation,
    depends_on: [...new Set(dependencies)],
    source_checks: [],
    imported_from: "evolution-report",
    priority: card.fields.priority ?? null,
    category: card.fields.category ?? null,
  }
}

/**
 * Keep only a validation command the repository allowlist accepts.
 *
 * A command outside the allowlist would produce a task that can never close,
 * so an unusable command is dropped rather than carried into the plan.
 */
function normalizeValidation(raw) {
  if (!raw) return null
  const match = /((?:bun\s+run|pnpm|npm\s+run)\s+[\w:-]+(?:\s+[^\n`]*)?)/.exec(raw)
  if (!match) return null
  const candidate = match[1].trim().replace(/\s+`.*$/, "")
  if (!candidate.length) return null
  return isAllowedCommand(candidate) ? candidate : null
}

/**
 * Import a report into a new plan. Returns the plan and a per-card report.
 */
export function importReport(rootDir, markdown, { title, type = "audit", project = "MOONWITNESS" } = {}) {
  const cards = extractCards(markdown)
  if (cards.length === 0) {
    throw new Error("no task card found in the report")
  }

  const plan = createPlan(rootDir, { type, title: title ?? "Imported research tasks", project })
  const projectCode = plan.projects[0].code
  const milestoneCode = plan.milestones[0].code
  const knownCodes = new Set(cards.map((card) => card.id))

  const todos = cards.map((card) => cardToTodo(card, { projectCode, milestoneCode, knownCodes }))
  plan.todos = todos
  plan.imported_from = "evolution-report"

  writePlan(rootDir, plan)

  const failures = validatePacket(plan)
  return { plan, cards, failures }
}
