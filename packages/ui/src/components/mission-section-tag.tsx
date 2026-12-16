import React from "react"
import { cn } from "@workspace/ui/lib/utils"

export interface MissionSectionTagProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** The section number, for example "07". */
  index: string
  /** The section name, for example "DIVINE ASTRONOMY". */
  name: string
}

/**
 * The numbered section marker.
 *
 * Every section in the console opens with this, so a reader can locate a
 * section by number without reading the heading.
 */
export function MissionSectionTag({
  index,
  name,
  className,
  ...props
}: MissionSectionTagProps) {
  return (
    <p
      className={cn(
        "font-mono text-[0.625rem] font-bold tracking-[0.3em] text-primary/60 uppercase",
        className
      )}
      {...props}
    >
      [ SECTION {index} : {name} ]
    </p>
  )
}
