import React from "react"
import { MissionSectionTag } from "@workspace/ui"
import { OSDivineAstronomy } from "@views/home/components/os-divine-astronomy"

/**
 * Section 07 — Divine Astronomy.
 *
 * The observatory canvas: the celestial bodies at the centre, with the event
 * list on the left and the current sky on the right.
 */
export function HomeDivineAstronomySection() {
  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute top-6 right-0 left-0 z-50 mx-auto w-full max-w-[1700px] px-6 sm:px-10">
        <MissionSectionTag index="07" name="DIVINE ASTRONOMY" />
      </div>
      <OSDivineAstronomy />
    </div>
  )
}
