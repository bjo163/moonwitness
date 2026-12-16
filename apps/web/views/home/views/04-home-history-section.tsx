import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { OSHistoricalIntelligence } from "@views/home/components/os-historical-intelligence"
import { OSPropheticTimeline } from "@views/home/components/os-prophetic-timeline"

export function HomeHistorySection() {
  return (
    <section
      id="history"
      className="relative flex min-h-screen flex-col gap-10 py-20"
    >
      <div className="mx-auto mb-4 w-full max-w-[1700px] px-6 sm:px-10">
        <MissionSectionTag index="04" name="HISTORICAL INTELLIGENCE" />
      </div>
      <div className="mx-auto w-full max-w-[1700px] px-6 sm:px-10">
        <OSHistoricalIntelligence />
      </div>
      <div className="mx-auto mt-10 w-full max-w-[1700px] px-6 sm:px-10">
        <OSPropheticTimeline />
      </div>
    </section>
  )
}
