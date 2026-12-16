import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { validatePacket } from '../../tools/packet-schema.mjs'
import { addTask, createPlan, normalizePacketType } from '@moon/fleet-observatory/plan'
import {
  ensureDevLayout,
  listPlans,
  parseFrontmatter,
  readBrainNote,
  readPlan,
  slugify,
  writeBrainNote,
} from '@moon/fleet-observatory/plan'

let root = ''

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'moon-dev-store-'))
  ensureDevLayout(root)
})

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

describe('dev store layout', () => {
  it('creates the plans, notes, and config directories', () => {
    expect(existsSync(join(root, '.dev', 'plans'))).toBe(true)
    expect(existsSync(join(root, '.dev', 'brain'))).toBe(true)
    expect(existsSync(join(root, '.dev', 'config.json'))).toBe(true)
  })

  it('lists plans written to disk', () => {
    createPlan(root, { type: 'feature', title: 'First plan' })
    createPlan(root, { type: 'audit', title: 'Second plan' })
    expect(listPlans(root)).toEqual(['first-plan', 'second-plan'])
  })
})

describe('dev plan packets', () => {
  it('normalizes the short packet type to the canonical value', () => {
    expect(normalizePacketType('feature')).toBe('feature_packet')
    expect(normalizePacketType('audit')).toBe('audit_packet')
    expect(normalizePacketType('brainstorm')).toBe('brainstorm_packet')
    expect(normalizePacketType('feature_packet')).toBe('feature_packet')
    expect(normalizePacketType('nonsense')).toBeNull()
  })

  it('creates a plan that satisfies the canonical packet contract', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    expect(validatePacket(plan)).toEqual([])
  })

  it('rejects an unknown packet type', () => {
    expect(() => createPlan(root, { type: 'nonsense', title: 'x' })).toThrow(/unknown packet type/)
  })

  it('rejects a missing title', () => {
    expect(() => createPlan(root, { type: 'feature', title: '  ' })).toThrow(/title is required/)
  })

  it('adds a task that still satisfies the contract', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, {
      title: 'Implement the command',
      milestone: 'M1',
      validation: 'bun run audit:rules',
    })

    const stored = readPlan(root, plan.packet_id)
    expect(stored.todos).toHaveLength(1)
    expect(stored.todos[0].code).toBe('T1')
    expect(stored.todos[0].validation).toBe('bun run audit:rules')
    expect(validatePacket(stored)).toEqual([])
  })

  it('rejects a task pointing at an unknown milestone', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    expect(() =>
      addTask(root, plan.packet_id, { title: 'x', milestone: 'M9' }),
    ).toThrow(/unknown milestone/)
  })

  it('rejects a dependency on an unknown task', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, {
      title: 'Second',
      milestone: 'M1',
      dependsOn: ['T99'],
    })
    const stored = readPlan(root, plan.packet_id)
    expect(validatePacket(stored).some((failure) => failure.includes('T99'))).toBe(true)
  })
})

describe('dev notes', () => {
  it('parses frontmatter attributes and body', () => {
    const parsed = parseFrontmatter('---\nslug: alpha\ntags: one,two\n---\n\nBody text here.')
    expect(parsed.attributes.slug).toBe('alpha')
    expect(parsed.attributes.tags).toBe('one,two')
    expect(parsed.body).toBe('Body text here.')
  })

  it('treats a document without frontmatter as pure body', () => {
    const parsed = parseFrontmatter('Just a body.')
    expect(parsed.attributes).toEqual({})
    expect(parsed.body).toBe('Just a body.')
  })

  it('round-trips a note through disk', () => {
    writeBrainNote(root, 'alpha', {
      attributes: { slug: 'alpha', created: '2026-01-01' },
      body: 'Why this decision matters.',
    })
    const note = readBrainNote(root, 'alpha')
    expect(note.attributes.slug).toBe('alpha')
    expect(note.body).toBe('Why this decision matters.')
  })
})

describe('dev slugify', () => {
  it('produces a filesystem safe identifier', () => {
    expect(slugify('Wire the Tool!')).toBe('wire-the-tool')
    expect(slugify('  spaced  out  ')).toBe('spaced-out')
    expect(slugify('')).toBe('')
  })
})
