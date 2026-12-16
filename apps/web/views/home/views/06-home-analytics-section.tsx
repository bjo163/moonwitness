import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { OSAnalyticsInsights } from "@views/home/components/os-analytics-insights"

export function HomeAnalyticsSection() {
  return (
    <section id="analytics" className="relative min-h-screen py-20">
      <div className="mx-auto mb-8 w-full max-w-[1700px] px-6 sm:px-10">
        <MissionSectionTag index="06" name="ANALYTICS & INSIGHTS" />
      </div>
      <div className="mx-auto w-full max-w-[1700px] px-6 sm:px-10">
        <OSAnalyticsInsights />
      </div>
    </section>
  )
}
