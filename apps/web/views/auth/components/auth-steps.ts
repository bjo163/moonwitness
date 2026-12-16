/**
 * The steps of the authentication flow.
 *
 * The order matches the security sequence: a visitor arrives, proves who
 * they are, confirms the second factor, picks a destination, and finally
 * reaches the platform. The recovery branches sit outside the sequence and
 * therefore do not occupy a position on the rail.
 */

/** A step on the main sequence. */
export interface AuthStep {
  id: MainStepId
  index: string
  label: string
  detail: string
}

/** The identifiers of the main sequence. */
export type MainStepId =
  | "welcome"
  | "login"
  | "verify"
  | "workspace"
  | "dashboard"

/** The steps that sit outside the main sequence. */
export type BranchStepId =
  | "register"
  | "forgot"
  | "forgot-sent"
  | "reset"
  | "account"

export const AUTH_BRANCH_STEPS: readonly BranchStepId[] = [
  "register",
  "forgot",
  "forgot-sent",
  "reset",
  "account",
]

export type AuthStepId = MainStepId | BranchStepId

export const AUTH_STEPS: readonly AuthStep[] = [
  { id: "welcome", index: "01", label: "Welcome", detail: "Landing" },
  { id: "login", index: "02", label: "Login", detail: "Enter credentials" },
  { id: "verify", index: "03", label: "Verification", detail: "Secure your access" },
  { id: "workspace", index: "04", label: "Workspace", detail: "Select workspace" },
  { id: "dashboard", index: "05", label: "Dashboard", detail: "Access granted" },
] as const

/**
 * Where a branch step branches from.
 *
 * A branch keeps the position of the step it left, so the rail never jumps
 * backwards when a visitor opens the recovery path.
 */
const BRANCH_ORIGIN: Record<BranchStepId, MainStepId> = {
  register: "login",
  forgot: "login",
  "forgot-sent": "login",
  reset: "verify",
  account: "workspace",
}

/**
 * The position of a step on the rail.
 */
export function stepPosition(step: AuthStepId): number {
  if (isBranchStep(step)) {
    return stepPosition(BRANCH_ORIGIN[step])
  }
  const index = AUTH_STEPS.findIndex((item) => item.id === step)
  return index === -1 ? 0 : index
}

/**
 * Whether a step sits outside the main sequence.
 */
export function isBranchStep(step: AuthStepId): step is BranchStepId {
  return (AUTH_BRANCH_STEPS as readonly string[]).includes(step)
}

/**
 * The workspaces a visitor can enter.
 *
 * The list is static because the platform's own workspaces are part of the
 * product definition rather than tenant data.
 */
export const AUTH_WORKSPACES = [
  {
    id: "moonwitness",
    name: "MoonWitness OS",
    detail: "Global Knowledge Observatory",
    tone: "primary" as const,
  },
  {
    id: "research",
    name: "Research Lab",
    detail: "Astronomy & Space Research",
    tone: "success" as const,
  },
  {
    id: "scripture",
    name: "Scripture Hub",
    detail: "Qur'an & Hadith Studies",
    tone: "accent" as const,
  },
  {
    id: "community",
    name: "Community Network",
    detail: "Global Collaboration",
    tone: "warning" as const,
  },
] as const

/**
 * The security features the platform provides.
 */
export const AUTH_FEATURES = [
  "End-to-end encryption",
  "Two-factor authentication",
  "Device tracking & management",
  "Suspicious login detection",
  "Secure session management",
] as const

/**
 * The devices the platform supports.
 */
export const AUTH_DEVICES = [
  { name: "Desktop", detail: "Windows, macOS, Linux" },
  { name: "Mobile", detail: "iOS, Android" },
  { name: "Tablet", detail: "iPadOS, Android" },
  { name: "Browser", detail: "Chrome, Firefox, Edge, Safari" },
] as const
