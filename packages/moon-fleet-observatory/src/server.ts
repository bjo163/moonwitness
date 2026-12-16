/**
 * ◈ MOONWITNESS — FLEET STATE SERVER
 *
 * A local-first server for the machine's development state. It binds to the
 * loopback interface and exposes the coding-agent fleet and the development
 * plan as JSON plus a Server-Sent Events stream.
 *
 * The server is read-only and API-only. The console view lives in
 * `apps/dev-console`. It observes; it never controls an agent.
 */

import Fastify, { type FastifyInstance } from 'fastify'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerDevRoutes } from './routes-dev.js'
import { registerFleetRoutes } from './routes.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = path.resolve(HERE, '..', '..', '..')

export interface ObservatoryOptions {
  rootDir?: string
  port?: number
  host?: string
  pollIntervalMs?: number
}

export const DEFAULT_PORT = 3012
export const DEFAULT_HOST = '127.0.0.1'

/**
 * Build the Fastify application without binding a socket.
 */
export async function buildServer(options: ObservatoryOptions = {}): Promise<FastifyInstance> {
  const rootDir = options.rootDir ?? REPO_ROOT
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL ?? 'warn' },
  })

  app.addHook('onSend', async (_request, reply) => {
    reply.header('x-content-type-options', 'nosniff')
    reply.header('referrer-policy', 'no-referrer')
  })

  await registerFleetRoutes(app, {
    rootDir,
    pollIntervalMs: options.pollIntervalMs,
  })

  // The development state is published on the same server so that the agent
  // fleet and the work being done are observed from one place.
  await registerDevRoutes(app, { rootDir })

  return app
}

/**
 * Start the observatory.
 */
export async function startObservatory(options: ObservatoryOptions = {}) {
  const port = options.port ?? DEFAULT_PORT
  const host = options.host ?? DEFAULT_HOST
  const app = await buildServer(options)
  await app.listen({ port, host })
  return app
}
