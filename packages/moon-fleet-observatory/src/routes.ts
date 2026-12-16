/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY ROUTES
 *
 * The observatory is read-only and API-only. It observes the local agent
 * fleet and the development plan, and it publishes both as JSON plus an event
 * stream. It never mutates a harness store and never controls an agent.
 *
 * The user interface lives in `apps/dev-console`, which reads these routes.
 * Keeping the view out of this package means there is exactly one console.
 *
 * Contract ownership: every payload shape is defined in `@moon/protocol`.
 */

import type { FastifyInstance } from 'fastify'
import { AgentFleetSchema } from '@moon/protocol'
import {
  buildLineage,
  collectFleet,
  collectRegistry,
  type FleetCollector,
} from './collectors/index.js'

export interface FleetRoutesOptions {
  rootDir: string
  collect?: FleetCollector
  pollIntervalMs?: number
}

/**
 * Register the observatory routes on a Fastify instance.
 */
export async function registerFleetRoutes(
  app: FastifyInstance,
  options: FleetRoutesOptions,
): Promise<void> {
  const collect = options.collect ?? collectFleet
  const pollIntervalMs = options.pollIntervalMs ?? 4000

  let cache: { at: number; fleet: Awaited<ReturnType<FleetCollector>> } | null = null

  /**
   * Collect the fleet once per poll window so several endpoints share one pass
   * over the harness stores.
   */
  const collectOnce = async () => {
    const now = Date.now()
    if (cache && now - cache.at < pollIntervalMs) return cache.fleet
    const fleet = await collect()
    cache = { at: now, fleet }
    return fleet
  }

  app.get('/api/fleet', async (_request, reply) => {
    const fleet = await collectOnce()
    const parsed = AgentFleetSchema.safeParse(fleet)
    if (!parsed.success) {
      reply.code(500)
      return { error: 'fleet schema mismatch', issues: parsed.error.issues.slice(0, 5) }
    }
    return parsed.data
  })

  app.get('/api/fleet/graph', async () => {
    const fleet = await collectOnce()
    return buildLineage(fleet.sessions)
  })

  app.get('/api/registry', async () => {
    return collectRegistry(options.rootDir).stats
  })

  app.get('/api/fleet/stream', (request, reply) => {
    reply.raw.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    })

    let closed = false
    const write = (event: string, data: unknown) => {
      if (closed || reply.raw.writableEnded) return
      reply.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
    }

    write('ready', { connectedAt: new Date().toISOString() })

    const push = async () => {
      try {
        const fleet = await collectOnce()
        write('agent_fleet', fleet)
      } catch {
        write('error', { message: 'fleet collection failed' })
      }
    }

    const timer = setInterval(() => {
      void push()
    }, pollIntervalMs)

    const heartbeat = setInterval(() => {
      if (closed || reply.raw.writableEnded) return
      reply.raw.write(`: heartbeat ${Date.now()}\n\n`)
    }, 15000)

    const close = () => {
      if (closed) return
      closed = true
      clearInterval(timer)
      clearInterval(heartbeat)
    }

    request.raw.on('close', close)
    request.raw.on('error', close)

    void push()
  })
}
