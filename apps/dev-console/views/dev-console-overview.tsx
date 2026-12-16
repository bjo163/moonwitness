"use client"

import { Activity, FolderKanban, ShieldCheck, Users } from "lucide-react"
import { Badge, MetricList, Panel, PanelHeader } from "@workspace/ui"
import { useOverviewData } from "./dev-console-overview-data"
import { DevConsoleOverviewGrid } from "./dev-console-overview-grid"

/**
 * The overview of the development state.
 *
 * The counters come first, then the panels that describe the state they
 * count. Each panel owns one source, so a panel that has no data says so
 * rather than showing a zero.
 */
export function DevConsoleOverview() {
  const data = useOverviewData()

  return (
    <div className="space-y-6">
      <section aria-label="Development state">
        <DevConsoleOverviewGrid metrics={data.metrics} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ActivePlanPanel plan={data.activePlan} />
        <FleetPanel counts={data.fleetCounts} />
        <RegistryPanel registry={data.registry} />
        <SessionStatesPanel byStatus={data.byStatus} />
      </div>
    </div>
  )
}

/**
 * The plan that is currently open.
 */
function ActivePlanPanel({ plan }: { plan: string | null }) {
  return (
    <Panel padding="lg">
      <PanelHeader
        title="Active plan"
        icon={FolderKanban}
        status={plan ? "ACTIVE" : "IDLE"}
      />
      {plan ? (
        <p className="font-mono text-sm text-foreground">{plan}</p>
      ) : (
        <p className="text-sm text-muted-foreground">
          No plan is active. Create one with{" "}
          <code className="font-mono">node cli/mw.mjs dev plan new</code>.
        </p>
      )}
    </Panel>
  )
}

/**
 * The agent fleet.
 */
function FleetPanel({
  counts,
}: {
  counts: {
    sessions: number
    harnessesAvailable: number
    harnessesTotal: number
    distinctModels: number
  } | null
}) {
  return (
    <Panel padding="lg">
      <PanelHeader title="Agent fleet" icon={Users} status="LIVE" />
      <MetricList
        entries={[
          { label: "Sessions", value: counts?.sessions ?? "—" },
          {
            label: "Harnesses reporting",
            value: counts ? `${counts.harnessesAvailable} / ${counts.harnessesTotal}` : "—",
          },
          { label: "Distinct models", value: counts?.distinctModels ?? "—" },
        ]}
      />
    </Panel>
  )
}

/**
 * The governance registry.
 */
function RegistryPanel({
  registry,
}: {
  registry: {
    agents: number
    skills: number
    rules: number
    schedules: number
  } | null
}) {
  return (
    <Panel padding="lg">
      <PanelHeader title="Governance registry" icon={ShieldCheck} status="ACTIVE" />
      <MetricList
        entries={[
          { label: "Agents", value: registry?.agents ?? "—" },
          { label: "Skills", value: registry?.skills ?? "—" },
          { label: "Rules", value: registry?.rules ?? "—" },
          { label: "Schedules", value: registry?.schedules ?? "—" },
        ]}
      />
    </Panel>
  )
}

/**
 * The states the sessions are in.
 */
function SessionStatesPanel({
  byStatus,
}: {
  byStatus: Record<string, number> | null
}) {
  return (
    <Panel padding="lg">
      <PanelHeader title="Session states" icon={Activity} status="LIVE" />
      {byStatus ? (
        <div className="flex flex-wrap gap-2">
          {Object.entries(byStatus).map(([status, count]) => (
            <Badge key={status} variant="outline">
              {status} {count}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No session data yet.</p>
      )}
    </Panel>
  )
}
