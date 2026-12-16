import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  BRIEF_LINE_BUDGET,
  buildBriefLines,
  collectNotes,
  renderBrief,
  resolveBriefPlan,
} from '@moon/fleet-observatory/plan'
import { addTask, createPlan } from '@moon/fleet-observatory/plan'
import { ensureDevLayout, listPlans, readPlan, writeBrainNote } from '@moon/fleet-observatory/plan'

let root = ''

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'moon-dev-brief-'))
  ensureDevLayout(root)
})

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

describe('dev briefing', () => {
  it('describes the plan, the ready tasks, and the repository commands', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, {
      title: 'Implement the command',
      milestone: 'M1',
      validation: 'bun run audit:rules',
    })

    const stored = readPlan(root, plan.packet_id)
    const lines = buildBriefLines({ plan: stored, notes: [], config: {} })
    const text = lines.join('\n')

    expect(text).toContain('Wire the tool')
    expect(text).toContain('Implement the command')
    expect(text).toContain('bun run audit:rules')
    expect(text).toContain('bun run audit:rules')
  })

  it('reports when no plan exists', () => {
    const lines = buildBriefLines({ plan: null, notes: [], config: {} })
    expect(lines.join('\n')).toContain('No active plan')
  })

  it('marks a task blocked by an unfinished dependency', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })
    addTask(root, plan.packet_id, {
      title: 'Second',
      milestone: 'M1',
      dependsOn: ['T1'],
    })

    const stored = readPlan(root, plan.packet_id)
    const text = buildBriefLines({ plan: stored, notes: [], config: {} }).join('\n')
    expect(text).toContain('blocked by T1')
  })

  it('stays within the agent context budget', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    for (let index = 0; index < 80; index += 1) {
      addTask(root, plan.packet_id, {
        title: `Task number ${index}`,
        milestone: 'M1',
        validation: 'bun run audit:rules',
      })
    }

    const stored = readPlan(root, plan.packet_id)
    const rendered = renderBrief({ plan: stored, notes: [], config: {} })
    const lineCount = rendered.split('\n').length

    expect(lineCount).toBeLessThanOrEqual(BRIEF_LINE_BUDGET)
    expect(rendered).toContain('truncated')
  })

  it('lists the notes in the briefing', () => {
    writeBrainNote(root, 'alpha', {
      attributes: { slug: 'alpha', title: 'Design decision' },
      body: 'We chose the plain JSON contract.',
    })

    const notes = collectNotes(root)
    expect(notes).toHaveLength(1)
    expect(notes[0].attributes.title).toBe('Design decision')
  })

  it('resolves the active plan from the config pointer', () => {
    const first = createPlan(root, { type: 'feature', title: 'First plan' })
    const second = createPlan(root, { type: 'feature', title: 'Second plan' })

    const plans = listPlans(root)
      .map((planId) => readPlan(root, planId))
      .filter(Boolean)
    const resolved = resolveBriefPlan(root, plans)

    expect(resolved.plan.packet_id).toBe(second.packet_id)
    expect(first.packet_id).not.toBe(resolved.plan.packet_id)
  })
})
