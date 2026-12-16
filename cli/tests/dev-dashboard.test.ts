import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildDevState } from '../../packages/moon-fleet-observatory/src/routes-dev.js'
import { addTask, createPlan, ensureDevLayout, writeBrainNote } from '@moon/fleet-observatory/plan'

let root = ''

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'moon-dev-dashboard-'))
  ensureDevLayout(root)
})

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

describe('development state snapshot', () => {
  it('reports an empty state when no plan exists', () => {
    const state = buildDevState(root)
    expect(state.schema_version).toBe(1)
    expect(state.counts.plans).toBe(0)
    expect(state.counts.tasks).toBe(0)
    expect(state.plans).toEqual([])
  })

  it('aggregates plan and task counts', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })
    addTask(root, plan.packet_id, {
      title: 'Second',
      milestone: 'M1',
      dependsOn: ['T1'],
    })

    const state = buildDevState(root)
    expect(state.counts.plans).toBe(1)
    expect(state.counts.tasks).toBe(2)
    expect(state.counts.ready).toBe(1)
    expect(state.counts.blocked).toBe(1)
    expect(state.active_plan_id).toBe(plan.packet_id)
  })

  it('counts completed tasks separately from open ones', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, {
      title: 'Closable',
      milestone: 'M1',
      sourceChecks: [{ id: 'present', type: 'file_exists', path: 'package.json' }],
    })

    const state = buildDevState(root)
    expect(state.counts.open).toBe(1)
    expect(state.counts.completed).toBe(0)
  })

  it('lists notes with their attributes', () => {
    writeBrainNote(root, 'alpha', {
      attributes: { slug: 'alpha', title: 'Design decision', tags: 'design,contract' },
      body: 'Body.',
    })

    const state = buildDevState(root)
    expect(state.notes).toHaveLength(1)
    expect(state.notes[0].title).toBe('Design decision')
    expect(state.notes[0].tags).toEqual(['design', 'contract'])
  })
})
