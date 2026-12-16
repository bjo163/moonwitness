import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, rmSync, writeFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { removeSupersededMigrations } from '../src/migrator.js'

/**
 * A baseline snapshot replaces the migrations it supersedes.
 *
 * A baseline is stamped with the time it was taken, so it sorts after the
 * migrations it replaces. Those earlier migrations describe a state the
 * baseline already covers, and leaving them behind would apply the same
 * change twice on a fresh database.
 */
describe('Removing the migrations a baseline supersedes', () => {
  let dir: string

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'moon-migrator-snapshot-'))
  })

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  const write = (name: string) => {
    writeFileSync(join(dir, name), 'export async function up() {}\n')
  }

  it('removes the migrations that sort before the baseline', () => {
    write('20260101000000_auto.ts')
    write('20260202000000_additive.ts')
    write('20260303000000_baseline.ts')

    const removed = removeSupersededMigrations(dir, '20260303000000_baseline.ts')

    expect(removed.sort()).toEqual(['20260101000000_auto.ts', '20260202000000_additive.ts'])
    expect(readdirSync(dir)).toEqual(['20260303000000_baseline.ts'])
  })

  it('keeps the migrations that sort after the baseline', () => {
    write('20260303000000_baseline.ts')
    write('20270202000000_additive.ts')

    const removed = removeSupersededMigrations(dir, '20260303000000_baseline.ts')

    expect(removed).toEqual([])
    expect(readdirSync(dir).sort()).toEqual([
      '20260303000000_baseline.ts',
      '20270202000000_additive.ts',
    ])
  })

  it('removes every migration when the baseline was taken from an empty database', () => {
    write('20260101000000_auto.ts')
    write('20270202000000_additive.ts')
    write('20260303000000_baseline.ts')

    const removed = removeSupersededMigrations(dir, '20260303000000_baseline.ts', true)

    expect(removed.sort()).toEqual(['20260101000000_auto.ts', '20270202000000_additive.ts'])
    expect(readdirSync(dir)).toEqual(['20260303000000_baseline.ts'])
  })

  it('never removes the baseline itself', () => {
    write('20260303000000_baseline.ts')

    removeSupersededMigrations(dir, '20260303000000_baseline.ts', true)

    expect(readdirSync(dir)).toEqual(['20260303000000_baseline.ts'])
  })

  it('ignores files that are not migrations', () => {
    write('20260303000000_baseline.ts')
    writeFileSync(join(dir, 'README.md'), '# migrations\n')

    removeSupersededMigrations(dir, '20260303000000_baseline.ts', true)

    expect(readdirSync(dir).sort()).toEqual(['20260303000000_baseline.ts', 'README.md'])
  })
})
