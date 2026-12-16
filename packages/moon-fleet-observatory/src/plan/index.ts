/**
 * Development plan and task state.
 *
 * The public surface of the development lifecycle. The CLI and the observatory
 * both read the plan state through this barrel, so there is one definition of
 * the contract, the lifecycle, and the storage layout.
 */

export type {
  ApprovalRecord,
  BrainNote,
  DevConfig,
  DevPaths,
  EvidenceItem,
  EvidenceKind,
  Frontmatter,
  MilestoneEntry,
  PacketDraft,
  PacketDraftTodo,
  PacketStatus,
  PacketType,
  PlanPacket,
  PlanTask,
  ProjectEntry,
  SourceCheck,
  VerificationRecord,
} from './types.js'

export {
  PACKET_STATUSES,
  PACKET_TYPES,
} from './types.js'

export {
  APPROVAL_REQUIRED_FIELDS,
  TODO_REQUIRED_FIELDS,
  validatePacket,
} from './packet-schema.js'

export {
  ALLOWED_COMMANDS,
  buildRunnerCommand,
  evaluateSourceCheck,
  evaluateTaskEvidence,
  isAllowedCommand,
  packageManagerVersion,
  resolvePackageManager,
  runSourceCheck,
  runValidationCommand,
} from './checks.js'
export type {
  EvidenceOptions,
  EvidenceTask,
  SourceCheckResult,
  TaskEvidenceResult,
  ValidationResult,
} from './checks.js'

export {
  ALLOWED_TYPES,
  BEHAVIOUR_TYPES,
  suggestSubject,
  validateCommitMessage,
  validateCommitSubject,
} from './commit-message.js'

export {
  BRAIN_DIR,
  CONFIG_FILE,
  DEV_DIR,
  PLANS_DIR,
  brainPath,
  devPaths,
  ensureDevLayout,
  isInitialized,
  listBrainNotes,
  listPlans,
  parseFrontmatter,
  planPath,
  readBrainNote,
  readConfig,
  readJson,
  readPlan,
  setActivePlan,
  slugify,
  uniquePlanId,
  writeBrainNote,
  writeConfig,
  writeFileAtomic,
  writeJson,
  writePlan,
} from './store.js'
export type { BrainNoteDraft } from './store.js'

export {
  STARTABLE_STATUSES,
  STATES,
  allowedTransitions,
  assertTransition,
  blockingDependencies,
  canTransition,
  dependenciesSatisfied,
  isTerminal,
  stateAfterVerification,
} from './state.js'

export {
  addTask,
  createPlan,
  nextTaskCode,
  normalizePacketType,
  requirePlan,
  validatePlan,
} from './plan.js'
export type { AddTaskOptions, CreatePlanOptions } from './plan.js'

export {
  advanceTask,
  closePlan,
  completeTask,
  describeTasks,
  selectReadyTasks,
} from './lifecycle.js'
export type { CompleteTaskOptions, PlanOutcome, TaskDescription, TaskOutcome } from './lifecycle.js'

export {
  BRIEF_LINE_BUDGET,
  buildBriefLines,
  collectNotes,
  mostRecentPlan,
  renderBrief,
  resolveBriefPlan,
} from './brief.js'
export type { BriefInput } from './brief.js'

export {
  archivePlan,
  planSweepPlan,
  sweepAll,
  sweepPlan,
} from './sweep.js'
export type { ArchivePlanResult, SweepAllResult, SweepAnalysis, SweepPlanResult } from './sweep.js'
