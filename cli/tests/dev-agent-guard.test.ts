import { describe, expect, it } from 'vitest'
import {
  evaluateAction,
  formatFindings,
  inspectCommand,
  inspectWrite,
} from '../dev/hooks/agent-guard.mjs'

describe('agent guard command inspection', () => {
  it('allows an ordinary command', () => {
    expect(inspectCommand('bun run test')).toEqual([])
    expect(inspectCommand('git status')).toEqual([])
    expect(inspectCommand('node cli/mw.mjs dev brief')).toEqual([])
  })

  it('blocks a recursive delete against the root', () => {
    const findings = inspectCommand('rm -rf /')
    expect(findings).toHaveLength(1)
    expect(findings[0].severity).toBe('blocking')
  })

  it('blocks a recursive delete against the home directory', () => {
    expect(inspectCommand('rm -rf ~/projects').length).toBeGreaterThan(0)
  })

  it('blocks a force push', () => {
    expect(inspectCommand('git push --force origin dev')[0].severity).toBe('blocking')
    expect(inspectCommand('git push -f origin dev')[0].severity).toBe('blocking')
  })

  it('blocks a hard reset', () => {
    expect(inspectCommand('git reset --hard HEAD~3')[0].severity).toBe('blocking')
  })

  it('blocks a forced branch delete', () => {
    expect(inspectCommand('git branch -D feature/x')[0].severity).toBe('blocking')
  })

  it('blocks a block device write', () => {
    expect(inspectCommand('dd if=/dev/zero of=/dev/sda').length).toBeGreaterThan(0)
  })

  it('does not block a normal delete', () => {
    expect(inspectCommand('rm file.txt')).toEqual([])
    expect(inspectCommand('rm -rf node_modules')).toEqual([])
  })
})

describe('agent guard write inspection', () => {
  it('allows an ordinary source file', () => {
    expect(inspectWrite('packages/moon-account/src/ledger.ts')).toEqual([])
  })

  it('warns about a governance-controlled path', () => {
    const findings = inspectWrite('.github/workflows/foundation-ci.yml')
    expect(findings).toHaveLength(1)
    expect(findings[0].severity).toBe('advisory')
  })

  it('warns about a protected package directory', () => {
    const findings = inspectWrite('packages/moon-orm/src/transaction.ts')
    expect(findings).toHaveLength(1)
    expect(findings[0].severity).toBe('advisory')
  })

  it('blocks an environment file', () => {
    const findings = inspectWrite('.env')
    expect(findings[0].severity).toBe('blocking')
    expect(inspectWrite('apps/web/.env.local')[0].severity).toBe('blocking')
  })

  it('normalises windows separators', () => {
    expect(inspectWrite('.github\\workflows\\ci.yml')[0].severity).toBe('advisory')
  })
})

describe('agent guard verdict', () => {
  it('allows a safe action', () => {
    const result = evaluateAction({ kind: 'command', command: 'bun run test' })
    expect(result.allowed).toBe(true)
    expect(result.findings).toEqual([])
  })

  it('refuses a dangerous action', () => {
    const result = evaluateAction({ kind: 'command', command: 'rm -rf /' })
    expect(result.allowed).toBe(false)
  })

  it('allows a protected path write but reports the finding', () => {
    const result = evaluateAction({ kind: 'write', path: '.github/workflows/ci.yml' })
    expect(result.allowed).toBe(true)
    expect(result.findings).toHaveLength(1)
  })

  it('formats the findings for a terminal', () => {
    expect(formatFindings([])).toBe('')
    const text = formatFindings([{ id: 'x', severity: 'blocking', reason: 'because' }])
    expect(text).toContain('[BLOCK]')
    expect(text).toContain('because')
  })
})
