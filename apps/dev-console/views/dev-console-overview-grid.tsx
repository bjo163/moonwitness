"use client"

import { MetricCard } from "@workspace/ui"
import type { OverviewMetric } from "./dev-console-overview-data"

/**
 * The row of counters.
 *
 * The row is driven by the metric list, so a new counter is a new entry
 * rather than a new block of markup.
 */
export function DevConsoleOverviewGrid({
  metrics,
}: {
  metrics: OverviewMetric[]
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {metrics.map((item) => (
        <MetricCard
          key={item.label}
          label={item.label}
          value={item.value}
          icon={item.icon}
          variant={item.variant}
        />
      ))}
    </div>
  )
}
