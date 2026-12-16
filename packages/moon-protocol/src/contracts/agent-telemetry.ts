/**
 * ◈ MOONWITNESS PROTOCOL — AGENT FLEET TELEMETRY CONTRACTS
 *
 * Typed payload schemas for the local agent fleet observatory.
 *
 * The fleet is observed from local coding-agent session stores. Because a
 * harness may or may not report an exact state, every session carries a
 * `statusConfidence` marker. A heuristic status is never presented as fact.
 */
import { z } from 'zod'

// ── SESSION STATE ──────────────────────────────────────────────────────

export const AgentSessionStatusSchema = z.enum([
  'working',
  'waiting',
  'idle',
  'finished',
  'unavailable',
])

export const AgentStatusConfidenceSchema = z.enum(['exact', 'approximate'])

export const AgentHarnessSchema = z.enum([
  'xkcode',
  'codex',
  'claude-code',
  'antigravity',
  'magpie',
  'opencode',
  'cursor',
  'copilot',
  'qoder',
  'workbuddy',
  'pi',
  'unknown',
])

export const AgentTokenUsageSchema = z.object({
  input: z.number().int().nonnegative().optional(),
  output: z.number().int().nonnegative().optional(),
  reasoning: z.number().int().nonnegative().optional(),
  cacheRead: z.number().int().nonnegative().optional(),
  turns: z.number().int().nonnegative().optional(),
  calls: z.number().int().nonnegative().optional(),
})

// ── SESSION ────────────────────────────────────────────────────────────

export const AgentSessionSchema = z.object({
  sessionId: z.string().nullable(),
  harness: AgentHarnessSchema,
  title: z.string().nullable(),
  cwd: z.string().nullable(),
  repoScope: z.string().nullable(),
  status: AgentSessionStatusSchema,
  statusConfidence: AgentStatusConfidenceSchema,
  model: z.string().nullable(),
  provider: z.string().nullable(),
  effort: z.string().nullable(),
  agentType: z.string().nullable(),
  parentSessionId: z.string().nullable(),
  spawnDepth: z.number().int().min(0),
  role: z.string().nullable(),
  label: z.string().nullable(),
  pid: z.number().int().nullable(),
  permission: z.string().nullable(),
  taskType: z.string().nullable(),
  sandbox: z.string().nullable(),
  network: z.string().nullable(),
  startedAt: z.string().optional(),
  lastActivityAt: z.string().optional(),
  tokens: AgentTokenUsageSchema.nullable(),
  costUsd: z.number().nonnegative().nullable(),
  source: z.string().nullable(),
})

export const AgentHarnessCoverageSchema = z.object({
  id: z.string(),
  available: z.boolean(),
  reason: z.string().nullable(),
  sessionCount: z.number().int().nonnegative(),
})

export const AgentModelUsageSchema = z.object({
  model: z.string(),
  count: z.number().int().nonnegative(),
})

export const AgentFleetCountsSchema = z.object({
  sessions: z.number().int().nonnegative(),
  byStatus: z.record(z.string(), z.number().int().nonnegative()),
  distinctModels: z.number().int().nonnegative(),
  harnessesAvailable: z.number().int().nonnegative(),
  harnessesTotal: z.number().int().nonnegative(),
})

export const AgentFleetSchema = z.object({
  generatedAt: z.string(),
  harnesses: z.array(AgentHarnessCoverageSchema),
  counts: AgentFleetCountsSchema,
  models: z.array(AgentModelUsageSchema),
  sessions: z.array(AgentSessionSchema),
})

// ── LINEAGE GRAPH ──────────────────────────────────────────────────────

export const AgentLineageNodeSchema = z.object({
  id: z.string(),
  harness: z.string(),
  title: z.string().nullable(),
  model: z.string().nullable(),
  status: AgentSessionStatusSchema,
  depth: z.number().int().min(0),
  cwd: z.string().nullable(),
  lastActivityAt: z.string().optional(),
})

export const AgentLineageEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  resolved: z.boolean(),
})

export const AgentLineageSchema = z.object({
  nodes: z.array(AgentLineageNodeSchema),
  edges: z.array(AgentLineageEdgeSchema),
})

// ── GOVERNANCE REGISTRY TOPOLOGY ───────────────────────────────────────

export const AgentRegistryStatsSchema = z.object({
  agents: z.number().int().nonnegative(),
  skills: z.number().int().nonnegative(),
  rules: z.number().int().nonnegative(),
  schedules: z.number().int().nonnegative(),
  agentsByScope: z.record(z.string(), z.number().int().nonnegative()),
})

// ── INFERRED TYPES ─────────────────────────────────────────────────────

export type AgentSessionStatus = z.infer<typeof AgentSessionStatusSchema>
export type AgentStatusConfidence = z.infer<typeof AgentStatusConfidenceSchema>
export type AgentHarness = z.infer<typeof AgentHarnessSchema>
export type AgentTokenUsage = z.infer<typeof AgentTokenUsageSchema>
export type AgentSession = z.infer<typeof AgentSessionSchema>
export type AgentHarnessCoverage = z.infer<typeof AgentHarnessCoverageSchema>
export type AgentModelUsage = z.infer<typeof AgentModelUsageSchema>
export type AgentFleetCounts = z.infer<typeof AgentFleetCountsSchema>
export type AgentFleet = z.infer<typeof AgentFleetSchema>
export type AgentLineageNode = z.infer<typeof AgentLineageNodeSchema>
export type AgentLineageEdge = z.infer<typeof AgentLineageEdgeSchema>
export type AgentLineage = z.infer<typeof AgentLineageSchema>
export type AgentRegistryStats = z.infer<typeof AgentRegistryStatsSchema>

