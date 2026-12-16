"use client"

import { useMemo, useState } from "react"
import { Activity } from "lucide-react"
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
import type { FleetSession } from "./dev-console.types"

type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "ghost"

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  working: "default",
  waiting: "outline",
  idle: "secondary",
  finished: "ghost",
  unavailable: "destructive",
}

function formatTokens(session: FleetSession): string {
  const tokens = session.tokens
  if (!tokens) return "—"
  const total = (tokens.input ?? 0) + (tokens.output ?? 0) + (tokens.reasoning ?? 0)
  if (total === 0) return "—"
  if (total >= 1_000_000) return `${(total / 1_000_000).toFixed(1)}M`
  if (total >= 1000) return `${(total / 1000).toFixed(1)}k`
  return String(total)
}

function relativeTime(value?: string): string {
  if (!value) return "—"
  const elapsed = Date.now() - Date.parse(value)
  if (!Number.isFinite(elapsed)) return "—"
  const minutes = Math.round(elapsed / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.round(hours / 24)}d`
}

export function DevConsoleFleetView() {
  const { fleet } = useDevConsoleContext()
  const [harness, setHarness] = useState<string>("all")

  const harnesses = fleet?.harnesses ?? []
  const sessions = fleet?.sessions ?? []

  const visible = useMemo(
    () =>
      harness === "all"
        ? sessions
        : sessions.filter((session) => session.harness === harness),
    [sessions, harness],
  )

  const sorted = useMemo(
    () =>
      [...visible].sort((left, right) => {
        const order = ["working", "waiting", "idle", "finished", "unavailable"]
        const leftIndex = order.indexOf(left.status)
        const rightIndex = order.indexOf(right.status)
        if (leftIndex !== rightIndex) return leftIndex - rightIndex
        return (right.lastActivityAt ?? "").localeCompare(left.lastActivityAt ?? "")
      }),
    [visible],
  )

  return (
    <div className="space-y-6">
      <Panel padding="lg">
        <PanelHeader
          title="Coding agent sessions"
          subtitle={`${sorted.length} shown`}
          icon={Activity}
          status="LIVE"
        />

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHarness("all")}
            aria-pressed={harness === "all"}
            className={
              harness === "all"
                ? "rounded-md border border-primary bg-primary px-3 py-1 text-xs font-medium text-primary-foreground transition-colors"
                : "rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            }
          >
            All
          </button>
          {harnesses.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setHarness(item.id)}
              aria-pressed={harness === item.id}
              className={
                harness === item.id
                  ? "rounded-md border border-primary bg-primary px-3 py-1 text-xs font-medium text-primary-foreground transition-colors"
                  : "rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              }
            >
              {item.id} {item.sessionCount}
            </button>
          ))}
        </div>

        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No session reported by any harness.
          </p>
        ) : (
          <table className="w-full border-collapse text-sm">
            <TableHeader>
              <TableRow>
                <TableHead>Harness</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Tokens</TableHead>
                <TableHead>Idle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.slice(0, 60).map((session) => (
                <TableRow key={session.sessionId}>
                  <TableCell className="font-mono text-xs">{session.harness}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[session.status] ?? "outline"}>
                      {session.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {session.model ?? "—"}
                  </TableCell>
                  <TableCell className="max-w-md truncate">
                    {session.title ?? "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{formatTokens(session)}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {relativeTime(session.lastActivityAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </table>
        )}

        {sorted.length > 60 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Showing the 60 most recent of {sorted.length} sessions.
          </p>
        ) : null}
      </Panel>
    </div>
  )
}
