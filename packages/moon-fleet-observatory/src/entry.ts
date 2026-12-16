/**
 * ◈ MOONWITNESS — FLEET OBSERVATORY EXECUTABLE ENTRY
 *
 * The entry point for the standalone binary. `bun build --compile` produces a
 * single executable that embeds the runtime, the view, and the assets.
 *
 * The executable binds to the loopback interface and is read-only. It never
 * spawns, stops, or controls an agent.
 */

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildServer } from './server.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(HERE, '..', '..', '..')

/**
 * Resolve the listen address.
 *
 * The order is deliberate: an explicit command-line flag wins, then the
 * environment, then the default. A compiled executable must still honour
 * both, so the flag is parsed before the server starts.
 */
function resolveAddress(): { port: number; host: string } {
  // A compiled executable does not have a script path in `argv`, so the
  // arguments are scanned in full instead of starting at a fixed index.
  const args = process.argv.filter((value) => typeof value === 'string')
  let port = Number(process.env.PORT ?? process.env.MOON_FLEET_PORT ?? 3012)
  let host = process.env.HOST ?? process.env.MOON_FLEET_HOST ?? '127.0.0.1'

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i] ?? ''
    if (arg === '--port') {
      const value = Number(args[i + 1])
      if (Number.isFinite(value)) port = value
    } else if (arg.startsWith('--port=')) {
      const value = Number(arg.slice('--port='.length))
      if (Number.isFinite(value)) port = value
    } else if (arg === '--host') {
      const value = args[i + 1]
      if (value) host = value
    } else if (arg.startsWith('--host=')) {
      host = arg.slice('--host='.length)
    }
  }

  if (process.env.MOON_FLEET_DEBUG === '1') {
    process.stderr.write(`argv=${JSON.stringify(process.argv)} resolved=${port}/${host}\n`)
  }

  if (!Number.isFinite(port) || port < 1 || port > 65535) port = 3012
  return { port, host }
}

async function main(): Promise<void> {
  const { port, host } = resolveAddress()
  const app = await buildServer({ rootDir: REPO_ROOT, port, host })
  await app.listen({ port, host })
  process.stdout.write(
    `\n  MoonWitness fleet state server\n  http://${host}:${port}\n` +
      `  Read-only API. The console view is served separately on port 3002.\n\n` +
      `  Press Ctrl+C to stop.\n\n`,
  )

  const shutdown = () => {
    void app.close().then(() => process.exit(0))
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch((error: unknown) => {
  process.stderr.write(`fleet observatory failed: ${(error as Error).message}\n`)
  process.exit(1)
})
