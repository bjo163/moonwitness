import { describe, expect, it } from 'vitest'
import {
  allowedTransitions,
  assertTransition,
  canTransition,
  dependenciesSatisfied,
  isTerminal,
  stateAfterVerification,
} from '@moon/fleet-observatory/plan'

describe('dev lifecycle state machine', () => {
  it('allows the documented forward path', () => {
    expect(canTransition('IDEA', 'PROPOSED')).toBe(true)
    expect(canTransition('PROPOSED', 'APPROVED')).toBe(true)
    expect(canTransition('APPROVED', 'IN_PROGRESS')).toBe(true)
    expect(canTransition('IN_PROGRESS', 'VERIFYING')).toBe(true)
    expect(canTransition('VERIFYING', 'COMPLETED')).toBe(true)
  })

  it('forbids skipping approval', () => {
    expect(canTransition('IDEA', 'IN_PROGRESS')).toBe(false)
    expect(canTransition('IDEA', 'COMPLETED')).toBe(false)
    expect(canTransition('PROPOSED', 'COMPLETED')).toBe(false)
  })

  it('only reaches COMPLETED from VERIFYING', () => {
    const reaching = ['IDEA', 'PROPOSED', 'APPROVED', 'IN_PROGRESS'].filter((status) =>
      canTransition(status, 'COMPLETED'),
    )
    expect(reaching).toEqual([])
  })

  it('treats LOCKED and REJECTED as terminal', () => {
    expect(isTerminal('LOCKED')).toBe(true)
    expect(isTerminal('REJECTED')).toBe(true)
    expect(isTerminal('IDEA')).toBe(false)
    expect(allowedTransitions('LOCKED')).toEqual([])
  })

  it('throws with the legal alternatives on an illegal transition', () => {
    expect(() => assertTransition('IDEA', 'COMPLETED')).toThrow(/allowed: PROPOSED, REJECTED/)
    expect(() => assertTransition('LOCKED', 'IDEA')).toThrow(/terminal state/)
    expect(() => assertTransition('IDEA', 'NOT_A_STATE')).toThrow(/unknown status/)
  })

  it('keeps a failed verification in VERIFYING', () => {
    expect(stateAfterVerification(true)).toBe('COMPLETED')
    expect(stateAfterVerification(false)).toBe('VERIFYING')
  })
})

describe('dev dependency resolution', () => {
  const tasksByCode = new Map([
    ['T1', { code: 'T1', status: 'COMPLETED' }],
    ['T2', { code: 'T2', status: 'IN_PROGRESS' }],
    ['T3', { code: 'T3', status: 'PROPOSED' }],
  ])

  it('treats a task with completed dependencies as satisfied', () => {
    expect(dependenciesSatisfied({ depends_on: ['T1'] }, tasksByCode)).toBe(true)
  })

  it('treats a task with an unfinished dependency as blocked', () => {
    expect(dependenciesSatisfied({ depends_on: ['T1', 'T2'] }, tasksByCode)).toBe(false)
  })

  it('treats a task without dependencies as satisfied', () => {
    expect(dependenciesSatisfied({ depends_on: [] }, tasksByCode)).toBe(true)
  })
})
