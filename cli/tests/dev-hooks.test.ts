import { describe, expect, it } from 'vitest'
import { ALLOWED_TYPES } from '../../packages/moon-fleet-observatory/src/plan/commit-message.js'
import { validateCommitMessage, validateCommitSubject, suggestSubject } from '../../packages/moon-fleet-observatory/src/plan/commit-message.js'
import { PRE_PUSH_CHECKS, runChecks } from '../dev/hooks/checks.mjs'
import { PRE_COMMIT_CHECKS } from '../dev/hooks/checks.mjs'
import {
  affectedWorkspaces,
  detectScope,
  owningPackage,
  significantFiles,
} from '../dev/hook-support.mjs'

const ROOT = process.cwd()

describe('commit message validation', () => {
  it('accepts a conventional subject', () => {
    expect(validateCommitSubject('fix(orm): create real transaction context')).toEqual([])
    expect(validateCommitSubject('docs: explain the promotion path clearly')).toEqual([])
    expect(validateCommitSubject('feat(ui): add matrix pivot grid view')).toEqual([])
  })

  it('rejects a subject without the conventional shape', () => {
    const failures = validateCommitSubject('updated stuff')
    expect(failures).toHaveLength(1)
    expect(failures[0]).toContain('type(scope): description')
  })

  it('rejects an empty message', () => {
    expect(validateCommitSubject('')).toContain('the commit message is empty')
    expect(validateCommitSubject('   ')).toContain('the commit message is empty')
  })

  it('rejects an unknown commit type', () => {
    const failures = validateCommitSubject('wibble: change a thing')
    expect(failures[0]).toContain('not an allowed commit type')
  })

  it('rejects a description that is too short', () => {
    const failures = validateCommitSubject('fix: x')
    expect(failures[0]).toContain('at least 10 characters')
  })

  it('rejects a trailing period', () => {
    const failures = validateCommitSubject('fix(orm): create real transaction context.')
    expect(failures[0]).toContain('must not end with a period')
  })

  it('rejects an overlong subject', () => {
    const failures = validateCommitSubject(`fix: ${"x".repeat(120)}`)
    expect(failures.some((failure) => failure.includes('under 100'))).toBe(true)
  })

  it('rejects an invalid scope', () => {
    const failures = validateCommitSubject('fix(ORM Core): create real context')
    expect(failures.some((failure) => failure.includes('not a valid scope'))).toBe(true)
  })

  it('rejects a breaking marker on a non-behaviour type', () => {
    const failures = validateCommitSubject('chore!: upgrade the toolchain version')
    expect(failures.some((failure) => failure.includes('breaking marker'))).toBe(true)
  })

  it('accepts a breaking marker on a behaviour type', () => {
    expect(validateCommitSubject('feat(orm)!: replace the transaction helper')).toEqual([])
  })

  it('requires a blank line between subject and body', () => {
    const failures = validateCommitMessage('fix(orm): create real transaction context\nBody here')
    expect(failures.some((failure) => failure.includes('blank line'))).toBe(true)
  })

  it('accepts a subject with a separated body', () => {
    const failures = validateCommitMessage(
      'fix(orm): create real transaction context\n\nThe previous implementation opened a connection per call.',
    )
    expect(failures).toEqual([])
  })

  it('exposes the documented commit types', () => {
    expect(ALLOWED_TYPES).toContain('feat')
    expect(ALLOWED_TYPES).toContain('fix')
    expect(ALLOWED_TYPES).toContain('docs')
  })
})

describe('commit message suggestion', () => {
  it('leaves a valid subject untouched', () => {
    expect(suggestSubject('fix(orm): create real transaction context')).toBe(
      'fix(orm): create real transaction context',
    )
  })

  it('wraps a plain subject in a conventional type', () => {
    expect(suggestSubject('updated stuff')).toBe('chore: updated stuff')
  })

  it('produces a suggestion for an empty message', () => {
    expect(suggestSubject('')).toBe('chore: describe the change')
  })
})

describe('hook file scoping', () => {
  it('maps a source file to its owning workspace', () => {
    expect(owningPackage(ROOT, 'packages/moon-orm/src/index.ts')).toBe('packages/moon-orm')
    expect(owningPackage(ROOT, 'apps/web/app/page.tsx')).toBe('apps/web')
  })

  it('returns null for a file outside the workspaces', () => {
    expect(owningPackage(ROOT, 'scripts/audit.mjs')).toBeNull()
    expect(owningPackage(ROOT, 'README.md')).toBeNull()
  })

  it('groups changed files by workspace', () => {
    const workspaces = affectedWorkspaces(ROOT, [
      'packages/moon-orm/src/index.ts',
      'packages/moon-orm/src/other.ts',
      'apps/web/app/page.tsx',
    ])
    expect(workspaces).toEqual(['apps/web', 'packages/moon-orm'])
  })

  it('ignores documentation and lockfiles', () => {
    expect(significantFiles(['README.md', 'docs/plan.md', 'bun.lock'])).toEqual([])
    expect(significantFiles(['packages/moon-orm/src/index.ts'])).toHaveLength(1)
  })

  it('reports a repository-wide scope for a change outside any workspace', () => {
    const scope = detectScope(ROOT, ['scripts/audit.mjs'])
    expect(scope.level).toBe('repo')
  })

  it('reports a workspace scope for a change inside one workspace', () => {
    const scope = detectScope(ROOT, ['packages/moon-orm/src/index.ts'])
    expect(scope.level).toBe('workspace')
    expect(scope.workspaces).toEqual(['packages/moon-orm'])
  })

  it('reports no scope when nothing significant changed', () => {
    expect(detectScope(ROOT, ['README.md']).level).toBe('none')
  })
})

describe('hook check selection', () => {
  it('skips a check when no changed file matches it', () => {
    const outcome = runChecks(PRE_COMMIT_CHECKS, ['README.md'], { rootDir: ROOT, dryRun: true })
    const skipped = outcome.results.filter((result) => result.skipped)
    expect(skipped.length).toBeGreaterThan(0)
    expect(outcome.blockingFailures).toEqual([])
  })

  it('selects the plan contract check only for plan files', () => {
    const withPlans = runChecks(PRE_COMMIT_CHECKS, ['.dev/plans/x.json'], {
      rootDir: ROOT,
      dryRun: true,
    })
    const planCheck = withPlans.results.find((result) => result.id === 'plan-contract')
    expect(planCheck?.selected).toBe(true)

    const withoutPlans = runChecks(PRE_COMMIT_CHECKS, ['packages/moon-orm/src/index.ts'], {
      rootDir: ROOT,
      dryRun: true,
    })
    expect(withoutPlans.results.find((result) => result.id === 'plan-contract')?.selected).toBe(false)
  })

  it('selects the workflow policy check only for workflow files', () => {
    const withWorkflow = runChecks(PRE_COMMIT_CHECKS, ['.github/workflows/foundation-ci.yml'], {
      rootDir: ROOT,
      dryRun: true,
    })
    expect(withWorkflow.results.find((result) => result.id === 'workflow-policy')?.selected).toBe(true)

    const withoutWorkflow = runChecks(PRE_COMMIT_CHECKS, ['packages/moon-orm/src/index.ts'], {
      rootDir: ROOT,
      dryRun: true,
    })
    expect(
      withoutWorkflow.results.find((result) => result.id === 'workflow-policy')?.selected,
    ).toBe(false)
  })

  it('separates blocking failures from advisory failures', () => {
    const outcome = runChecks(PRE_COMMIT_CHECKS, ['README.md'], { rootDir: ROOT, dryRun: true })
    expect(outcome.advisoryFailures).toEqual([])
    expect(outcome.blockingFailures).toEqual([])
  })

  it('marks the audit advisory and the governance check blocking', () => {
    const audit = PRE_COMMIT_CHECKS.find((check) => check.id === 'audit')
    const governance = PRE_COMMIT_CHECKS.find((check) => check.id === 'governance')
    expect(audit?.severity).toBe('advisory')
    expect(governance?.severity).toBe('blocking')
  })

  it('treats the push-level checks as blocking', () => {
    for (const check of PRE_PUSH_CHECKS) {
      expect(check.severity).toBe('blocking')
    }
  })
})
