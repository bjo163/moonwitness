import React from "react"
import { cn } from "@workspace/ui/lib/utils"

export type MetricListEntry = {
  label: string
  value: React.ReactNode
}

export interface MetricListProps extends React.HTMLAttributes<HTMLDListElement> {
  entries: MetricListEntry[]
  /** Hide the divider below the final entry. */
  compact?: boolean
}

/**
 * A readout of label and value pairs.
 *
 * The console reports its state through this list rather than repeating a
 * table in every panel.
 */
export function MetricList({ entries, compact, className, ...props }: MetricListProps) {
  return (
    <dl className={cn("space-y-2 text-sm", className)} {...props}>
      {entries.map((entry, index) => {
        const isLast = index === entries.length - 1
        return (
          <div
            key={entry.label}
            className={cn(
              "flex items-center justify-between gap-3",
              !compact && !isLast && "border-b border-border/40 pb-2"
            )}
          >
            <dt className="text-muted-foreground">{entry.label}</dt>
            <dd className="font-mono font-medium text-foreground">{entry.value}</dd>
          </div>
        )
      })}
    </dl>
  )
}
