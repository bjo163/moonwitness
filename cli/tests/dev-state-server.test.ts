import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildServer } from '../../packages/moon-fleet-observatory/src/server.js'
import { addTask, createPlan, ensureDevLayout, writeBrainNote } from '@moon/fleet-observatory/plan'

let root = ''
let app = null

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'moon-dev-server-'))
  ensureDevLayout(root)
  app = await buildServer({ rootDir: root })
  await app.ready()
})

afterEach(async () => {
  if (app) await app.close()
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
})

describe('observatory server routes', () => {
  it('serves no view of its own, because the console owns it', async () => {
    const result = await app.inject({ method: 'GET', url: '/' })
    expect(result.statusCode).toBe(404)
  })

  it('serves no view assets, because the console owns them', async () => {
    for (const asset of ['/observatory.css', '/observatory.js', '/globals.css']) {
      const result = await app.inject({ method: 'GET', url: asset })
      expect(result.statusCode).toBe(404)
    }
  })

  it('serves JSON state for agents', async () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })

    const result = await app.inject({ method: 'GET', url: '/api/state' })
    expect(result.statusCode).toBe(200)
    expect(result.headers['content-type']).toContain('application/json')

    const payload = JSON.parse(result.body)
    expect(payload.schema_version).toBe(1)
    expect(payload.counts.tasks).toBe(1)
    expect(payload.plans[0].packet_id).toBe(plan.packet_id)
  })

  it('serves the Markdown briefing', async () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    addTask(root, plan.packet_id, { title: 'First', milestone: 'M1' })

    const result = await app.inject({ method: 'GET', url: '/api/brief' })
    expect(result.statusCode).toBe(200)
    expect(result.headers['content-type']).toContain('text/markdown')
    expect(result.body).toContain('# Development briefing')
  })

  it('serves the agent fleet snapshot', async () => {
    const result = await app.inject({ method: 'GET', url: '/api/fleet' })
    expect(result.statusCode).toBe(200)
    const payload = JSON.parse(result.body)
    expect(Array.isArray(payload.sessions)).toBe(true)
    expect(Array.isArray(payload.harnesses)).toBe(true)
  })

  it('serves the session lineage graph', async () => {
    const result = await app.inject({ method: 'GET', url: '/api/fleet/graph' })
    expect(result.statusCode).toBe(200)
    const payload = JSON.parse(result.body)
    expect(Array.isArray(payload.nodes)).toBe(true)
    expect(Array.isArray(payload.edges)).toBe(true)
  })

  it('serves the governance registry topology', async () => {
    const result = await app.inject({ method: 'GET', url: '/api/registry' })
    expect(result.statusCode).toBe(200)
    const payload = JSON.parse(result.body)
    expect(typeof payload.agents).toBe('number')
    expect(typeof payload.skills).toBe('number')
  })

  it('serves a single plan', async () => {
    const plan = createPlan(root, { type: 'feature', title: 'Wire the tool' })
    const result = await app.inject({ method: 'GET', url: `/api/plan/${plan.packet_id}` })
    expect(result.statusCode).toBe(200)
    expect(JSON.parse(result.body).packet_id).toBe(plan.packet_id)
  })

  it('serves a single note', async () => {
    writeBrainNote(root, 'alpha', {
      attributes: { slug: 'alpha', title: 'Design decision' },
      body: 'Body.',
    })
    const result = await app.inject({ method: 'GET', url: '/api/note/alpha' })
    expect(result.statusCode).toBe(200)
    expect(JSON.parse(result.body).attributes.title).toBe('Design decision')
  })

  it('returns 404 for an unknown plan', async () => {
    const result = await app.inject({ method: 'GET', url: '/api/plan/does-not-exist' })
    expect(result.statusCode).toBe(404)
    expect(JSON.parse(result.body).error).toBe('plan not found')
  })

  it('returns 404 for an unknown route', async () => {
    const result = await app.inject({ method: 'GET', url: '/nope' })
    expect(result.statusCode).toBe(404)
  })
})
