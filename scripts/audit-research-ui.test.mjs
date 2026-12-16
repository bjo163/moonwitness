import { test } from 'vitest'
import assert from 'node:assert/strict'
import { researchUiFindings } from './audit-research-ui.mjs'

const homeFile = 'apps/web/components/home/public-home.tsx'
const authFile = 'apps/web/components/auth/auth-form.tsx'

test('accepts the instrument vocabulary the console is built from', () => {
  assert.deepEqual(
    researchUiFindings(
      homeFile,
      '<h1 className="text-4xl uppercase tracking-[0.3em] py-20 gap-16 backdrop-blur-md bg-gradient-to-b">Title</h1>',
    ),
    [],
  )
})

test('flags a display size that outgrows its panel', () => {
  const findings = researchUiFindings(homeFile, '<h1 className="text-[72px]">Title</h1>')
  assert.equal(findings.length, 1)
  assert.equal(findings[0].line, 1)
  assert.match(findings[0].fix, /display type token/i)
})

test('flags tracking beyond the legible range', () => {
  const findings = researchUiFindings(homeFile, '<span className="tracking-[2em]">Label</span>')
  assert.equal(findings.length, 1)
  assert.match(findings[0].fix, /legible range/i)
})

test('keeps a reading surface readable', () => {
  const findings = researchUiFindings(
    authFile,
    '<p className="leading-tight max-w-[1800px]">Text</p>',
  )
  assert.equal(findings.length, 2)
  assert.ok(findings.some((item) => /line height/i.test(item.fix)))
  assert.ok(findings.some((item) => /readable measure/i.test(item.fix)))
})

test('does not apply the reading rules to the console shell', () => {
  assert.deepEqual(
    researchUiFindings(homeFile, '<p className="leading-tight max-w-[1800px]">Text</p>'),
    [],
  )
})

test('flags a decorative bounce on a structural element', () => {
  const findings = researchUiFindings(homeFile, '<div className="animate-bounce" />')
  assert.equal(findings.length, 1)
  assert.match(findings[0].fix, /bouncing/i)
})

test('flags an interactive control that is too small to reach', () => {
  const findings = researchUiFindings(homeFile, '<button className="h-[24px]" />')
  assert.equal(findings.length, 1)
  assert.match(findings[0].fix, /reachable height/i)
})

test('ignores surfaces outside the mission scope', () => {
  assert.deepEqual(researchUiFindings('apps/web/views/observatory/chart.tsx', '<div className="text-[72px]" />'), [])
  assert.deepEqual(researchUiFindings('apps/web/components/shell/cosmic-3d-background.tsx', '<div className="blur-[160px]" />'), [])
})

test('handles Windows paths and multiline classes', () => {
  const findings = researchUiFindings(
    homeFile.replaceAll('/', '\\'),
    '<div className="text-sm\n text-[80px]" />',
  )
  assert.equal(findings.length, 1)
  assert.equal(findings[0].line, 1)
})
