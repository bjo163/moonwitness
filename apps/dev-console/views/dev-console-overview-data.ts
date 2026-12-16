"use client"

import {
  Activity,
  CheckSquare,
  CircleCheck,
  FolderKanban,
  ShieldCheck,
} from "lucide-react"
import type { StatVariant } from "@workspace/ui"
import { useDevConsoleContext } from "./dev-console-provider"

/**
 * The counters the overview shows.
 *
 * The values are resolved here so the overview itself stays a renderer. A
 * missing value reads as an em dash rather than as a zero, because a zero
 * would claim a measurement that was never taken.
 */
export interface OverviewMetric {
  label: string
  value: string | number
  icon: typeof Activity
  variant: StatVariant
}

export interface OverviewData {
  metrics: OverviewMetric[]
  activePlan: string | null
  fleetCounts: {
    sessions: number
    harnessesAvailable: number
    harnessesTotal: number
    distinctModels: number
  } | null
  registry: {
    agents: number
    skills: number
    rules: number
    schedules: number
  } | null
  byStatus: Record<string, number> | null
}

const DASH = "—"

function metric(
  label: string,
  value: number | undefined,
  icon: typeof Activity,
  variant: StatVariant = "default"
): OverviewMetric {
  return {
    label,
    value: value === undefined ? DASH : value,
    icon,
    variant,
  }
}

/**
 * Read the counters the overview shows.
 */
export function useOverviewData(): OverviewData {
  const { state, fleet, registry } = useDevConsoleContext()
  const counts = state?.counts
  const fleetCounts = fleet?.counts

  const blocked = counts?.blocked

  return {
    metrics: [
      metric("Plans", counts?.plans, FolderKanban, "primary"),
      metric("Tasks", counts?.tasks, CheckSquare),
      metric("Ready", counts?.ready, Activity, "success"),
      metric("Blocked", blocked, ShieldCheck, blocked ? "warning" : "default"),
      metric("Done", counts?.completed, CircleCheck, "success"),
      metric("Open", counts?.open, Activity),
    ],
    activePlan: state?.active_plan ?? null,
    fleetCounts: fleetCounts ?? null,
    registry: registry ?? null,
    byStatus: fleetCounts?.byStatus ?? null,
  }
}
