"use client"

import { useMemo, useState } from "react"
import { CheckSquare } from "lucide-react"
import {
  Badge,
  Panel,
  PanelHeader,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui"
import { useDevConsoleContext } from "./dev-console-provider"
import type { DevPlan, DevTaskStatus } from "./dev-console.types"

type StatusFilter = "all" | "open" | "ready" | "blocked" | "completed"

const FILTERS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "ready", label: "Ready" },
  { id: "blocked", label: "Blocked" },
  { id: "completed", label: "Completed" },
]

type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "ghost"

const STATUS_VARIANT: Record<DevTaskStatus, BadgeVariant> = {
  IDEA: "secondary",
  PROPOSED: "secondary",
  APPROVED: "outline",
  IN_PROGRESS: "default",
  VERIFYING: "outline",
  COMPLETED: "default",
  LOCKED: "secondary",
  REJECTED: "destructive",
}

function matchesFilter(
  task: { status: DevTaskStatus; ready: boolean; blockedBy: string[] },
  filter: StatusFilter,
): boolean {
  if (filter === "all") return true
  if (filter === "open") return task.status !== "COMPLETED" && task.status !== "REJECTED"
  if (filter === "ready") return task.ready
  if (filter === "blocked") return task.blockedBy.length > 0
  return task.status === "COMPLETED"
}

export function DevConsolePlanView() {
  const { state } = useDevConsoleContext()
  const [filter, setFilter] = useState<StatusFilter>("all")

  const plans = state?.plans ?? []
  const visiblePlans = useMemo(
    () =>
      plans
        .map((plan) => ({
          ...plan,
          tasks: plan.tasks.filter((task) => matchesFilter(task, filter)),
        }))
        .filter((plan) => plan.tasks.length > 0 || filter === "all"),
    [plans, filter],
  )

  if (plans.length === 0) {
    return (
      <Panel padding="lg">
        <PanelHeader title="Development plan" icon={CheckSquare} status="IDLE" />
        <p className="text-sm text-muted-foreground">
          No plan yet. Create one with{" "}
          <code className="font-mono">node cli/mw.mjs dev plan new</code>.
        </p>
      </Panel>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={
              filter === item.id
                ? "rounded-md border border-primary bg-primary px-3 py-1 text-xs font-medium text-primary-foreground transition-colors"
                : "rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {visiblePlans.map((plan) => (
        <DevConsolePlanCard
          key={plan.packet_id}
          plan={plan}
          active={plan.packet_id === state?.active_plan_id}
        />
      ))}
    </div>
  )
}

function DevConsolePlanCard({
  plan,
  active,
}: {
  plan: DevPlan
  active: boolean
}) {
  const completion =
    plan.counts.total > 0
      ? Math.round((plan.counts.completed / plan.counts.total) * 100)
      : 0

  return (
    <Panel padding="lg">
      <PanelHeader
        title={plan.title}
        subtitle={plan.packet_id}
        icon={CheckSquare}
        status={plan.status}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={completion}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${plan.title} completion`}
          className="h-1.5 w-48 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {plan.counts.completed}/{plan.counts.total} complete
        </span>
        {active ? <Badge variant="default">Active</Badge> : null}
      </div>

      {plan.tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No task matches this filter.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Milestone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Validation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plan.tasks.map((task) => (
              <TableRow key={task.code}>
                <TableCell className="font-mono text-xs">{task.code}</TableCell>
                <TableCell>
                  <span className="text-foreground">{task.title}</span>
                  {task.blockedBy.length > 0 ? (
                    <span className="block text-xs text-muted-foreground">
                      blocked by {task.blockedBy.join(", ")}
                    </span>
                  ) : null}
                </TableCell>
                <TableCell className="font-mono text-xs">{task.milestone}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[task.status]}>{task.status}</Badge>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {task.validation ?? "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </table>
      )}
    </Panel>
  )
}
