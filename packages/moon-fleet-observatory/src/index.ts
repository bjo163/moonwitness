/**
 * ◈ MOONWITNESS — FLEET STATE SERVER
 *
 * Public surface of the local development state server. It publishes the
 * coding-agent fleet and the development plan as read-only JSON. The console
 * view lives in `apps/dev-console`.
 */

export {
  buildServer,
  startObservatory,
  DEFAULT_HOST,
  DEFAULT_PORT,
  type ObservatoryOptions,
} from './server.js'

export { registerFleetRoutes, type FleetRoutesOptions } from './routes.js'

export { registerDevRoutes, buildDevState, type DevRoutesOptions } from './routes-dev.js'

export {
  buildLineage,
  collectFleet,
  collectRegistry,
  deriveStatus,
  repoScopeOf,
  CONFIDENCE,
  STATUS,
  type AgentSession,
  type Fleet,
  type FleetCollector,
  type HarnessResult,
  type LineageEdge,
  type LineageNode,
  type RegistryStats,
  type SessionStatus,
  type StatusConfidence,
} from './collectors/index.js'
