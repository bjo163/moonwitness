/**
 * Shared domain types for the plan and task lifecycle.
 *
 * The vocabulary below is the canonical packet contract. A plan file written
 * by the dev lifecycle validates against the repository validator without
 * translation, because both read the same status and type vocabulary.
 */

/* ------------------------------------------------------------------ *
 * Vocabulary
 * ------------------------------------------------------------------ */

export const PACKET_TYPES = [
  "brainstorm_packet",
  "feature_packet",
  "audit_packet",
] as const

export type PacketType = (typeof PACKET_TYPES)[number]

export const PACKET_STATUSES = [
  "IDEA",
  "PROPOSED",
  "APPROVED",
  "IN_PROGRESS",
  "VERIFYING",
  "COMPLETED",
  "LOCKED",
  "REJECTED",
] as const

export type PacketStatus = (typeof PACKET_STATUSES)[number]

/* ------------------------------------------------------------------ *
 * Packet entities
 * ------------------------------------------------------------------ */

export interface ApprovalRecord {
  status: string
  approved_by: string
  approved_at: string
  approved_feature_id: string
}

export interface ProjectEntry {
  code: string
  title: string
  status: PacketStatus
}

export interface MilestoneEntry {
  code: string
  project_code: string
  title: string
  status: PacketStatus
}

/**
 * A structured source check evaluated against the repository tree.
 *
 * The kind of check is named by `type`; the fields each kind reads are
 * `path`, `values`, `script`, `context_path` and `value`.
 */
export interface SourceCheck {
  id?: string
  type: string
  path?: string
  values?: string[]
  script?: string
  context_path?: string
  value?: unknown
}

export type EvidenceKind = "source" | "command"

/** One recorded piece of verification evidence. */
export interface EvidenceItem {
  kind: EvidenceKind
  id: string
  passed: boolean
  detail: string
  output?: string
}

/** The verification record stored on a task after a verification run. */
export interface VerificationRecord {
  passed: boolean
  evidence: EvidenceItem[]
}

/** A task inside a plan packet. */
export interface PlanTask {
  code: string
  title: string
  project_code: string
  milestone_code: string
  status: PacketStatus
  actor_id: string
  skill_name: string
  target_file: string
  action_type: string
  evidence_required: string
  validation: string | null
  depends_on: string[]
  source_checks: SourceCheck[]
  created_at: string
  updated_at?: string
  last_verified_at: string | null
  last_verification: VerificationRecord | null
  imported_from?: string
  priority?: string | null
  category?: string | null
}

/** A plan packet: `projects[]` -> `milestones[]` -> `todos[]`. */
export interface PlanPacket {
  packet_type: PacketType
  packet_id: string
  status: PacketStatus
  title?: string
  created_at?: string
  updated_at?: string
  closed_at?: string
  approval?: ApprovalRecord | null
  projects?: ProjectEntry[]
  milestones?: MilestoneEntry[]
  todos?: PlanTask[]
  imported_from?: string
}

/* ------------------------------------------------------------------ *
 * Development state
 * ------------------------------------------------------------------ */

/** The active-plan pointer stored in `.dev/config.json`. */
export interface DevConfig {
  schema_version: number
  active_plan_id: string | null
}

/** The default development config, used when no config file exists yet. */
export const EMPTY_CONFIG: DevConfig = {
  schema_version: 1,
  active_plan_id: null,
}

/** The resolved `.dev/` layout for a state root. */
export interface DevPaths {
  root: string
  dev: string
  plans: string
  brain: string
  config: string
}

/** The parsed frontmatter of a brain note. */
export interface Frontmatter {
  attributes: Record<string, string>
  body: string
}

/** A brain note with its slug. */
export interface BrainNote extends Frontmatter {
  slug: string
}

/* ------------------------------------------------------------------ *
 * Validation drafts
 * ------------------------------------------------------------------ */

/**
 * The loose shape the packet validator inspects.
 *
 * A plan is read from disk and may be incomplete, so the validator sees
 * optional fields rather than the strict `PlanPacket` contract.
 */
export interface PacketDraft {
  [field: string]: unknown
  packet_type?: string
  packet_id?: string
  status?: string
  approval?: Record<string, unknown> | null
  projects?: Array<{ code?: string }>
  milestones?: Array<{ code?: string; project_code?: string }>
  todos?: PacketDraftTodo[]
}

export interface PacketDraftTodo {
  [field: string]: unknown
  code?: string
  project_code?: string
  milestone_code?: string
  depends_on?: string[]
}
