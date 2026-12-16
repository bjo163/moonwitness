"use client"

import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { OSObservatorySystems } from "@views/home/components/os-observatory-systems"

export function HomeObservatorySection() {
  return (
    <div className="relative w-full">
      {/* We position the SECTION 02 title absolutely so it sits nicely inside the top padding of OSObservatorySystems */}
      <div className="pointer-events-none absolute top-6 right-0 left-0 z-50 mx-auto w-full max-w-7xl px-6 sm:px-10">
        <MissionSectionTag index="02" name="DEEP SPACE OBSERVATORY" />
      </div>

      <OSObservatorySystems />
    </div>
  )
}
