"use client"

import { Network } from "lucide-react"
import { Badge, Panel, PanelHeader } from "@workspace/ui"
import { useDevConsoleContext } from "./dev-console-provider"

/**
 * The agent fleet.
 *
 * The panel reports which harnesses are available, which models the fleet
 * runs, and how the sessions relate to each other.
 */
export function DevConsoleAgentsView() {
  const { fleet, lineage } = useDevConsoleContext()
  const harnesses = fleet?.harnesses ?? []
  const models = fleet?.models ?? []
  const nodes = lineage?.nodes ?? []

  const childCount = new Map<string, number>()
  for (const edge of lineage?.edges ?? []) {
    childCount.set(edge.from, (childCount.get(edge.from) ?? 0) + 1)
  }

  const topModel = models[0]?.count ?? 0

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <HarnessCoveragePanel harnesses={harnesses} fleet={fleet} />
      <ModelDistributionPanel models={models} topModel={topModel} />
      <SessionLineagePanel nodes={nodes} childCount={childCount} />
    </div>
  )
}

/**
 * The harnesses the fleet can reach.
 */
function HarnessCoveragePanel({
  harnesses,
  fleet,
}: {
  harnesses: {
    id: string
    available: boolean
    reason: string | null
    sessionCount: number
  }[]
  fleet: {
    counts: { harnessesAvailable: number; harnessesTotal: number }
  } | null
}) {
  return (
    <Panel padding="lg">
      <PanelHeader
        title="Harness coverage"
        icon={Network}
        status={
          fleet
            ? `${fleet.counts.harnessesAvailable}/${fleet.counts.harnessesTotal}`
            : "IDLE"
        }
      />

      {harnesses.length === 0 ? (
        <p className="text-sm text-muted-foreground">No harness reported yet.</p>
      ) : (
        <ul className="space-y-2">
          {harnesses.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between border-b border-border/40 pb-2 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={
                    item.available
                      ? "h-2 w-2 rounded-full bg-success"
                      : "h-2 w-2 rounded-full bg-muted-foreground"
                  }
                />
                <span className="font-mono text-xs text-foreground">{item.id}</span>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs text-muted-foreground">
                  {item.sessionCount} session{item.sessionCount === 1 ? "" : "s"}
                </span>
                {item.reason ? (
                  <span className="block text-[0.6875rem] text-muted-foreground">
                    {item.reason}
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

/**
 * The models the fleet runs.
 */
function ModelDistributionPanel({
  models,
  topModel,
}: {
  models: { model: string; count: number }[]
  topModel: number
}) {
  return (
    <Panel padding="lg">
      <PanelHeader title="Model distribution" icon={Network} status="LIVE" />

      {models.length === 0 ? (
        <p className="text-sm text-muted-foreground">No model reported yet.</p>
      ) : (
        <ul className="space-y-3">
          {models.slice(0, 8).map((item) => {
            const share =
              topModel > 0 ? Math.round((item.count / topModel) * 100) : 0
            return (
              <li key={item.model} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted-foreground">{item.model}</span>
                  <span className="font-mono text-foreground">{item.count}</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={share}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.model} share`}
                  className="h-1.5 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}

/**
 * How the sessions relate to each other.
 */
function SessionLineagePanel({
  nodes,
  childCount,
}: {
  nodes: {
    id: string
    harness: string
    title?: string
    status: string
    depth: number
  }[]
  childCount: Map<string, number>
}) {
  return (
    <Panel padding="lg" className="lg:col-span-2">
      <PanelHeader
        title="Session lineage"
        subtitle={`${nodes.length} node${nodes.length === 1 ? "" : "s"}`}
        icon={Network}
        status="LIVE"
      />

      {nodes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No lineage reported yet.</p>
      ) : (
        <ul className="space-y-2">
          {nodes.slice(0, 30).map((node) => {
            const children = childCount.get(node.id) ?? 0
            return (
              <li
                key={node.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2 last:border-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="font-mono text-xs text-foreground">
                    {node.harness}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {node.title ?? node.id}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {node.depth > 0 ? (
                    <Badge variant="secondary">depth {node.depth}</Badge>
                  ) : null}
                  {children > 0 ? (
                    <Badge variant="outline">
                      {children} child{children === 1 ? "" : "ren"}
                    </Badge>
                  ) : null}
                  <Badge variant="outline">{node.status}</Badge>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
