"use client"

import {
  MissionStatusStrip,
  type StatusCounter,
} from "@workspace/ui"
import type { LunarPhaseInfo, SunInfo } from "@moon/client"

type TaskbarStatusStripProps = {
  activeConnections: number
  lunarInfo: LunarPhaseInfo | null
  sunInfo: SunInfo | null
  timeStr: string
}

/**
 * The quotation shown in the status strip. It is the closing line of the
 * public surface, so it carries the platform's purpose rather than a
 * decoration.
 */
const STRIP_QUOTE = {
  arabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
  translation: "And say, My Lord, increase me in knowledge.",
  reference: "Qur'an 20:114",
}

/**
 * The global status strip.
 *
 * It closes every public page with the live counters, the quotation, and the
 * system identifier, so the state of the platform stays in view.
 */
export function TaskbarStatusStrip({
  activeConnections,
  lunarInfo,
  sunInfo,
  timeStr,
}: TaskbarStatusStripProps) {
  const counters: StatusCounter[] = [
    { label: "System", value: "Online", tone: "success" },
    { label: "Observations", value: activeConnections, tone: "primary" },
    {
      label: "Lunar Illumination",
      value: lunarInfo ? `${lunarInfo.illuminationPercent}%` : "—",
      tone: "warning",
    },
    {
      label: "Solar Altitude",
      value: sunInfo ? `${sunInfo.altitude}°` : "—",
      tone: "default",
    },
    { label: "Local Time", value: timeStr || "—", tone: "default" },
    { label: "Data Sync", value: "Synced", tone: "success" },
  ]

  return (
    <MissionStatusStrip
      counters={counters}
      quote={STRIP_QUOTE}
      systemId="System ID: MWDS-2025-0525"
      status="Knowledge Core Status: Synchronized"
    />
  )
}
