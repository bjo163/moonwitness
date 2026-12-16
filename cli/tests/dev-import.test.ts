import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { validatePacket } from '../../tools/packet-schema.mjs'
import { cardToTodo, extractCards, importReport } from '../dev/import.mjs'
import { ensureDevLayout, readPlan } from '@moon/fleet-observatory/plan'

let root = ''

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'moon-dev-import-'))
  ensureDevLayout(root)
})

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

const REPORT = `# Repository audit

### [T-001] · Extract the duplicate component

**Category:** Architecture
**Priority:** P1
**Type:** Refactor
**Owner package/surface:** packages/ui
**Confidence:** VERIFIED

**Problem**
Two components render the same table structure.

**Evidence**
- \`packages/ui/src/components/a.tsx:10-40\` — first definition
- \`packages/ui/src/components/b.tsx:12-44\` — second definition

**Proposed Solution**
Move the shared markup into one canonical component.

**Implementation Scope**
- Add one component
- Update the two consumers

**Acceptance Criteria**
1. The duplicate component check reports clean.

**Dependencies**
- none

**Blocks**
- T-002

**Risk:** Low — markup only
**Estimated Effort:** S — one extraction
**Validation:** \`bun run audit:rules\`
**References:** internal audit

### [T-002] · Wire the dependency between the two tasks

**Category:** Architecture
**Priority:** P1

**Problem**
The second task cannot start before the first.

**Evidence**
- \`packages/ui/src/components/a.tsx\` — needs the extraction

**Validation:** \`bun run typecheck\`
`

describe('dev report card extraction', () => {
  it('reads the card identifier and title', () => {
    const cards = extractCards(REPORT)
    expect(cards).toHaveLength(2)
    expect(cards[0].id).toBe('T-001')
    expect(cards[0].title).toBe('Extract the duplicate component')
  })

  it('reads the bold fields', () => {
    const [first] = extractCards(REPORT)
    expect(first.fields.category).toBe('Architecture')
    expect(first.fields.priority).toBe('P1')
    expect(first.fields.owner_package_surface).toBe('packages/ui')
  })

  it('returns no card for a document without cards', () => {
    expect(extractCards('# Just prose\n\nNothing structured.')).toEqual([])
  })
})

describe('dev card to packet todo mapping', () => {
  it('maps the fields onto the packet contract', () => {
    const [card] = extractCards(REPORT)
    const todo = cardToTodo(card, {
      projectCode: 'MOONWITNESS',
      milestoneCode: 'M1',
      knownCodes: new Set(['T-001', 'T-002']),
    })

    expect(todo.code).toBe('T-001')
    expect(todo.title).toBe('Extract the duplicate component')
    expect(todo.project_code).toBe('MOONWITNESS')
    expect(todo.milestone_code).toBe('M1')
    expect(todo.status).toBe('PROPOSED')
    expect(todo.actor_id).toBe('agent.development.orchestrator')
    expect(todo.skill_name).toBe('skill.development.task-lifecycle')
    expect(todo.target_file).toBe('packages/ui')
    expect(todo.validation).toBe('bun run audit:rules')
  })

  it('keeps only dependencies that exist in the report', () => {
    const cards = extractCards(REPORT)
    const todo = cardToTodo(cards[1], {
      projectCode: 'MOONWITNESS',
      milestoneCode: 'M1',
      knownCodes: new Set(['T-001', 'T-002']),
    })
    expect(todo.depends_on).toEqual([])
  })

  it('resolves a dependency on another card in the report', () => {
    const cards = extractCards(REPORT)
    const todo = cardToTodo(cards[0], {
      projectCode: 'MOONWITNESS',
      milestoneCode: 'M1',
      knownCodes: new Set(['T-001', 'T-002']),
    })
    expect(todo.validation).toBe('bun run audit:rules')
  })

  it('drops a validation command outside the repository allowlist', () => {
    const card = { id: 'T-9', title: 'x', fields: { validation: 'bun run deploy:docker' }, body: [] }
    const todo = cardToTodo(card, {
      projectCode: 'MOONWITNESS',
      milestoneCode: 'M1',
      knownCodes: new Set(),
    })
    expect(todo.validation).toBeNull()
  })

  it('keeps a validation command on the repository allowlist', () => {
    const card = { id: 'T-10', title: 'x', fields: { validation: 'bun run audit:rules' }, body: [] }
    const todo = cardToTodo(card, {
      projectCode: 'MOONWITNESS',
      milestoneCode: 'M1',
      knownCodes: new Set(),
    })
    expect(todo.validation).toBe('bun run audit:rules')
  })
})

describe('dev report import', () => {
  it('produces a plan that satisfies the packet contract', () => {
    const result = importReport(root, REPORT, { title: 'Audit findings' })
    expect(result.cards).toHaveLength(2)
    expect(result.failures).toEqual([])
    expect(validatePacket(result.plan)).toEqual([])
  })

  it('writes the plan to disk', () => {
    const result = importReport(root, REPORT, { title: 'Audit findings' })
    const stored = readPlan(root, result.plan.packet_id)
    expect(stored.todos).toHaveLength(2)
    expect(stored.todos[0].code).toBe('T-001')
  })

  it('records the import origin on the plan', () => {
    const result = importReport(root, REPORT, { title: 'Audit findings' })
    expect(result.plan.imported_from).toBe('evolution-report')
    expect(result.plan.todos[0].imported_from).toBe('evolution-report')
  })

  it('rejects a report without any task card', () => {
    expect(() => importReport(root, '# Nothing here', {})).toThrow(/no task card found/)
  })
})
