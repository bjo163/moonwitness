import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isAllowedCommand, ALLOWED_COMMANDS } from '@moon/fleet-observatory/plan'
import { completeTask, describeTasks, selectReadyTasks } from '@moon/fleet-observatory/plan'
import { addTask, createPlan } from '@moon/fleet-observatory/plan'
import { ensureDevLayout, readPlan } from '@moon/fleet-observatory/plan'

/**
 * Verification evidence is always evaluated against the real repository root,
 * so the source checks below reference files that exist there.
 */
const REPO_ROOT = process.cwd()

let root = ''

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'moon-dev-lifecycle-'))
  ensureDevLayout(root)
})

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

describe('dev command allowlist', () => {
  it('accepts the repository validation scripts', () => {
    for (const script of ALLOWED_COMMANDS) {
      expect(isAllowedCommand(`pnpm ${script}`)).toBe(true)
    }
  })

  it('accepts extra arguments on an allowed script', () => {
    expect(isAllowedCommand('bun run test:scripts cli/tests')).toBe(true)
    expect(isAllowedCommand('bun run prompt:validate --dir .dev/plans')).toBe(true)
  })

  it('rejects a command outside the allowlist', () => {
    expect(isAllowedCommand('bun run deploy:docker')).toBe(false)
    expect(isAllowedCommand('rm -rf /')).toBe(false)
    expect(isAllowedCommand('node scripts/anything.mjs')).toBe(false)
  })

  it('rejects shell metacharacters', () => {
    expect(isAllowedCommand('bun run audit:rules && rm -rf .')).toBe(false)
    expect(isAllowedCommand('bun run audit:rules; whoami')).toBe(false)
    expect(isAllowedCommand('pnpm $(whoami)')).toBe(false)
  })

  it('rejects an empty command', () => {
    expect(isAllowedCommand('')).toBe(false)
    expect(isAllowedCommand('   ')).toBe(false)
  })
})

describe('dev ready selection', () => {
  it('lists a task with no dependencies as ready', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })

    const stored = readPlan(root, plan.packet_id)
    expect(selectReadyTasks(stored)).toHaveLength(1)
  })

  it('excludes a task whose dependency is not completed', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })
    addTask(root, plan.packet_id, {
      title: 'Second',
      milestone: 'M1',
      dependsOn: ['T1'],
    })

    const stored = readPlan(root, plan.packet_id)
    const ready = selectReadyTasks(stored)
    expect(ready.map((task) => task.code)).toEqual(['T1'])
    expect(describeTasks(stored).find((task) => task.code === 'T2')?.blockedBy).toEqual(['T1'])
  })
})

describe('dev task closure', () => {
  it('refuses to close a task without verification evidence', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, { title: 'No evidence', milestone: 'M1' })

    const result = completeTask(root, plan.packet_id, 'T1', { repoRoot: REPO_ROOT })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('no-evidence')
  })

  it('refuses to close a blocked task', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })
    addTask(root, plan.packet_id, {
      title: 'Second',
      milestone: 'M1',
      dependsOn: ['T1'],
    })

    const result = completeTask(root, plan.packet_id, 'T2', { repoRoot: REPO_ROOT })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('blocked')
  })

  it('refuses an unknown task', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    const result = completeTask(root, plan.packet_id, 'T99', { repoRoot: REPO_ROOT })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('unknown-task')
  })

  it('keeps the task in VERIFYING when the source check fails', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, {
      title: 'Needs a missing file',
      milestone: 'M1',
      sourceChecks: [{ id: 'missing', type: 'file_exists', path: 'does/not/exist.txt' }],
    })

    const result = completeTask(root, plan.packet_id, 'T1', { repoRoot: REPO_ROOT })
    expect(result.ok).toBe(false)
    expect(result.status).toBe('VERIFYING')

    const stored = readPlan(root, plan.packet_id)
    expect(stored.todos[0].status).toBe('VERIFYING')
  })

  it('completes the task when the source check passes', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, {
      title: 'Needs an existing file',
      milestone: 'M1',
      sourceChecks: [{ id: 'present', type: 'file_exists', path: 'package.json' }],
    })

    const result = completeTask(root, plan.packet_id, 'T1', { repoRoot: REPO_ROOT })
    expect(result.ok).toBe(true)
    expect(result.status).toBe('COMPLETED')

    const stored = readPlan(root, plan.packet_id)
    expect(stored.todos[0].status).toBe('COMPLETED')
    expect(stored.todos[0].last_verification.passed).toBe(true)
  })

  it('refuses to close a task twice', () => {
    const plan = createPlan(root, { type: 'feature', title: 'Plan A' })
    addTask(root, plan.packet_id, {
      title: 'Closable',
      milestone: 'M1',
      sourceChecks: [{ id: 'present', type: 'file_exists', path: 'package.json' }],
    })

    completeTask(root, plan.packet_id, 'T1', { repoRoot: REPO_ROOT })
    const second = completeTask(root, plan.packet_id, 'T1', { repoRoot: REPO_ROOT })
    expect(second.ok).toBe(false)
    expect(second.reason).toBe('already-completed')
  })
})
