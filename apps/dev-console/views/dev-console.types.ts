/**
 * Payload shapes published by the fleet state server.
 *
 * The server owns these shapes. The console only reads them, so the types
 * mirror the server response rather than defining a second contract.
 */

export type DevTaskStatus =
  | "IDEA"
  | "PROPOSED"
  | "APPROVED"
  | "IN_PROGRESS"
  | "VERIFYING"
  | "COMPLETED"
  | "LOCKED"
  | "REJECTED"

export type DevTask = {
  code: string
  title: string
  status: DevTaskStatus
  milestone: string
  validation: string | null
  ready: boolean
  blockedBy: string[]
}

export type DevMilestone = {
  code: string
  title: string
  status: string
}

export type DevPlan = {
  packet_id: string
  packet_type: string
  status: string
  title: string
  project: string | null
  milestones: DevMilestone[]
  counts: {
    total: number
    ready: number
    blocked: number
    completed: number
  }
  tasks: DevTask[]
}

export type DevNote = {
  slug: string
  title: string
  tags: string[]
  status: string
}

export type DevState = {
  schema_version: number
  generated_at: string
  root: string
  active_plan_id: string | null
  counts: {
    plans: number
    tasks: number
    ready: number
    blocked: number
    completed: number
    open: number
  }
  plans: DevPlan[]
  notes: DevNote[]
  active_plan: string | null
}

export type FleetSession = {
  sessionId: string
  harness: string
  status: string
  title?: string
  model?: string
  cwd?: string
  lastActivityAt?: string
  spawnDepth?: number
  parentSessionId?: string
  tokens?: { input?: number; output?: number; reasoning?: number }
}

export type FleetHarness = {
  id: string
  available: boolean
  reason: string | null
  sessionCount: number
}

export type Fleet = {
  generatedAt: string
  harnesses: FleetHarness[]
  counts: {
    sessions: number
    byStatus: Record<string, number>
    distinctModels: number
    harnessesAvailable: number
    harnessesTotal: number
  }
  models: Array<{ model: string; count: number }>
  sessions: FleetSession[]
}

export type FleetLineage = {
  nodes: Array<{
    id: string
    harness: string
    title?: string
    model?: string
    status: string
    depth: number
    cwd?: string
    lastActivityAt?: string
  }>
  edges: Array<{ from: string; to: string; resolved: boolean }>
}

export type RegistryStats = {
  agents: number
  skills: number
  rules: number
  schedules: number
  agentsByScope: Record<string, number>
}

/** The console view currently on screen. */
export type DevConsoleView =
  | "overview"
  | "plan"
  | "fleet"
  | "agents"
  | "notes"
  | "hooks"
