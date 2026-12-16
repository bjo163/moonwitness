import { describe, expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildLineage, deriveStatus, repoScopeOf, STATUS } from '../src/collectors/index.js'

describe('fleet status derivation', () => {
  it('marks a live session as working', () => {
    expect(deriveStatus({ ageMs: 1000, live: true })).toBe(STATUS.WORKING)
  })

  it('marks a terminal session as finished', () => {
    expect(deriveStatus({ ageMs: 1000, terminal: 'finished' })).toBe(STATUS.FINISHED)
  })

  it('honours a harness supplied status', () => {
    expect(deriveStatus({ ageMs: 999999, harnessStatus: 'CASCADE_RUN_STATUS_RUNNING' })).toBe(
      STATUS.WORKING,
    )
    expect(deriveStatus({ ageMs: 999999, harnessStatus: 'awaiting_input' })).toBe(STATUS.WAITING)
  })

  it('falls back to recency when no signal exists', () => {
    expect(deriveStatus({ ageMs: 5000 })).toBe(STATUS.WORKING)
    expect(deriveStatus({ ageMs: 300000 })).toBe(STATUS.WAITING)
    expect(deriveStatus({ ageMs: 5000000 })).toBe(STATUS.IDLE)
    expect(deriveStatus({ ageMs: Number.POSITIVE_INFINITY })).toBe(STATUS.IDLE)
  })
})

describe('fleet repository scope', () => {
  it('takes the last path segment', () => {
    expect(repoScopeOf('Z:\\REZZA\\DX\\moonwitness')).toBe('moonwitness')
    expect(repoScopeOf('/home/user/code/app')).toBe('app')
    expect(repoScopeOf(null)).toBeNull()
  })
})

describe('fleet lineage graph', () => {
  it('links a child to its parent and marks unknown parents unresolved', () => {
    const sessions = [
      {
        sessionId: 'root',
        harness: 'xkcode',
        title: null,
        cwd: null,
        repoScope: null,
        status: STATUS.WORKING,
        statusConfidence: 'exact' as const,
        model: 'm',
        provider: null,
        effort: null,
        agentType: null,
        parentSessionId: null,
        spawnDepth: 0,
        role: null,
        label: null,
        pid: null,
        permission: null,
        taskType: null,
        sandbox: null,
        network: null,
        tokens: null,
        costUsd: null,
        source: 'sqlite',
      },
      {
        sessionId: 'child',
        harness: 'xkcode',
        title: null,
        cwd: null,
        repoScope: null,
        status: STATUS.IDLE,
        statusConfidence: 'approximate' as const,
        model: 'm',
        provider: null,
        effort: null,
        agentType: null,
        parentSessionId: 'root',
        spawnDepth: 1,
        role: null,
        label: null,
        pid: null,
        permission: null,
        taskType: null,
        sandbox: null,
        network: null,
        tokens: null,
        costUsd: null,
        source: 'sqlite',
      },
    ]

    const lineage = buildLineage(sessions as any)
    expect(lineage.nodes).toHaveLength(2)
    expect(lineage.edges).toHaveLength(1)
    expect(lineage.edges[0]).toEqual({ from: 'root', to: 'child', resolved: true })
  })
})

