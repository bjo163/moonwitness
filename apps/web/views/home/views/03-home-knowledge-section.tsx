import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { MoonwitnessKnowledgeFramework } from "@views/knowledge/components/moonwitness-knowledge-framework"
import { OSScriptureIntelligence } from "@views/home/components/os-scripture-intelligence"

export function HomeKnowledgeSection() {
  return (
    <section
      id="knowledge"
      className="relative flex min-h-screen flex-col gap-10 py-10"
    >
      <div className="mx-auto mb-4 w-full max-w-[1700px] px-6 sm:px-10">
        <MissionSectionTag index="03" name="KNOWLEDGE MODULES" />
      </div>
      <MoonwitnessKnowledgeFramework />
      <div className="mx-auto w-full max-w-[1700px] px-6 sm:px-10">
        <OSScriptureIntelligence />
      </div>
    </section>
  )
}
