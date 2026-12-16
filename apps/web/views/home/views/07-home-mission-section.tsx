import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { OSMissionControlOverview } from "@views/home/components/os-mission-control-overview"
import { OSGlobalKnowledgeNetwork } from "@views/home/components/os-global-knowledge-network"
import { OSKnowledgeDock } from "@views/knowledge/components/os-knowledge-dock"

export function HomeMissionSection() {
  return (
    <section
      id="mission"
      className="relative flex min-h-screen flex-col gap-10 py-20"
    >
      <div className="mx-auto mb-4 w-full max-w-[1700px] px-6 sm:px-10">
        <MissionSectionTag index="07" name="operations overview" />
      </div>
      <div className="mx-auto w-full max-w-[1700px] px-6 sm:px-10">
        <OSMissionControlOverview />
      </div>
      <div className="mx-auto mt-10 w-full max-w-[1700px] px-6 sm:px-10">
        <OSGlobalKnowledgeNetwork />
      </div>
      <div className="mt-10">
        <OSKnowledgeDock />
      </div>
    </section>
  )
}
