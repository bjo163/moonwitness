import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { OSTaskCenter } from "@views/home/components/os-task-center"

/**
 * Section 16 — Task Center.
 *
 * The tracked work surface: the task table in the centre, the summary rail on
 * the right, and the workload breakdown underneath.
 */
export function HomeTaskCenterSection() {
  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute top-6 right-0 left-0 z-50 mx-auto w-full max-w-[1700px] px-6 sm:px-10">
        <MissionSectionTag index="16" name="TASK CENTER" />
      </div>
      <OSTaskCenter />
    </div>
  )
}
