import React from "react"
import { cn } from "@workspace/ui/lib/utils"
import { InstrumentCard, InstrumentCardHeader } from "./mission-card"

/**
 * The eight MoonWitness OS card archetypes.
 *
 * Each one carries a fixed shape so a reader learns the layout once and can
 * scan every panel afterwards.
 */

export type InformationRow = {
  label: string
  value: React.ReactNode
}

export interface InformationCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  subtitle?: string
  rows: InformationRow[]
  action?: React.ReactNode
}

/**
 * A specification table: label and value pairs in a bordered rail.
 */
export function InformationCard({
  title,
  subtitle,
  rows,
  action,
  className,
  ...props
}: InformationCardProps) {
  return (
    <InstrumentCard className={className} {...props}>
      <InstrumentCardHeader title={title} subtitle={subtitle} action={action} />
      <dl className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 border-b border-border/40 pb-1.5 last:border-0 last:pb-0"
          >
            <dt className="text-xs text-muted-foreground">{row.label}</dt>
            <dd className="font-mono text-xs font-medium text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </InstrumentCard>
  )
}

export type MetricDelta = {
  value: number
  label?: string
  /** Whether the change is an improvement. */
  positive?: boolean
}

export interface MetricTileProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  value: string | number
  delta?: MetricDelta
  /** Sparkline values, drawn as an inline bar row. */
  trend?: number[]
  icon?: React.ElementType
}

/**
 * A counter tile with an optional delta and sparkline.
 */
export function MetricTile({
  label,
  value,
  delta,
  trend,
  icon: Icon,
  className,
  ...props
}: MetricTileProps) {
  const peak = trend?.length ? Math.max(...trend) : 0

  return (
    <InstrumentCard className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </p>
        {Icon ? <Icon className="size-3.5 text-primary" aria-hidden="true" /> : null}
      </div>
      <p className="font-numeric text-xl font-semibold text-foreground">{value}</p>
      {delta ? (
        <p
          className={cn(
            "font-mono text-[0.6875rem]",
            delta.positive === false ? "text-destructive" : "text-success"
          )}
        >
          {delta.value > 0 ? "+" : ""}
          {delta.value}
          {delta.label ? ` ${delta.label}` : ""}
        </p>
      ) : null}
      {trend && trend.length > 1 ? (
        <div className="flex h-5 items-end gap-0.5" aria-hidden="true">
          {trend.map((point, index) => (
            <span
              key={index}
              className="flex-1 rounded-sm bg-primary/40"
              style={{ height: `${peak > 0 ? (point / peak) * 100 : 0}%` }}
            />
          ))}
        </div>
      ) : null}
    </InstrumentCard>
  )
}

export interface ModuleCardProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: string
  title: string
  description?: string
  icon?: React.ElementType
  /** Progress in the range 0 to 100. */
  progress?: number
  stats?: Array<{ label: string; value: string | number }>
}

/**
 * An icon module with a progress rail and a stat footer.
 */
export function ModuleCard({
  index,
  title,
  description,
  icon: Icon,
  progress,
  stats,
  className,
  ...props
}: ModuleCardProps) {
  return (
    <InstrumentCard className={cn("flex flex-col gap-3", className)} {...props}>
      <div className="flex items-start gap-3">
        {Icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          {description ? (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {progress !== undefined ? (
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      ) : null}

      {stats && stats.length > 0 ? (
        <dl className="grid grid-cols-3 gap-2 border-t border-border/40 pt-2">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="font-mono text-[0.5625rem] tracking-[0.12em] text-muted-foreground uppercase">
                {stat.label}
              </dt>
              <dd className="font-numeric text-sm text-foreground">{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </InstrumentCard>
  )
}

export type IssueSeverity = "critical" | "high" | "medium" | "low"

const SEVERITY_CLASSES: Record<IssueSeverity, string> = {
  critical: "border-destructive/50 bg-destructive/10 text-destructive",
  high: "border-warning/50 bg-warning/10 text-warning",
  medium: "border-primary/40 bg-primary/10 text-primary",
  low: "border-border bg-muted text-muted-foreground",
}

export interface IssueCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  severity: IssueSeverity
  detail?: string
  impact?: string
  action?: React.ReactNode
}

/**
 * A detected problem with its severity and measured impact.
 */
export function IssueCard({
  title,
  severity,
  detail,
  impact,
  action,
  className,
  ...props
}: IssueCardProps) {
  return (
    <InstrumentCard
      variant={severity === "critical" ? "destructive" : "default"}
      className={cn("space-y-2", className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <span
          className={cn(
            "shrink-0 rounded border px-1.5 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] uppercase",
            SEVERITY_CLASSES[severity]
          )}
        >
          {severity}
        </span>
      </div>
      {detail ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{detail}</p>
      ) : null}
      {impact ? (
        <p className="font-mono text-[0.6875rem] text-muted-foreground">
          {impact}
        </p>
      ) : null}
      {action}
    </InstrumentCard>
  )
}

export interface TaskCardProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string
  title: string
  status: string
  milestone?: string
  /** Completion in the range 0 to 100. */
  progress?: number
  priority?: "low" | "medium" | "high" | "critical"
}

/**
 * A unit of tracked work with its code, status, and completion.
 */
export function TaskCard({
  code,
  title,
  status,
  milestone,
  progress,
  priority = "medium",
  className,
  ...props
}: TaskCardProps) {
  return (
    <InstrumentCard className={cn("space-y-2", className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[0.625rem] text-muted-foreground">{code}</p>
          <p className="mt-0.5 text-sm font-medium text-foreground">{title}</p>
        </div>
        <span className="shrink-0 font-mono text-[0.625rem] tracking-[0.12em] text-primary uppercase">
          {status}
        </span>
      </div>

      {progress !== undefined ? (
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2 text-[0.6875rem] text-muted-foreground">
        {milestone ? <span className="font-mono">{milestone}</span> : <span />}
        <span className="font-mono tracking-[0.12em] uppercase">{priority}</span>
      </div>
    </InstrumentCard>
  )
}

export interface ResearchCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  authors?: string
  /** Where the work sits, for example "3h ago". */
  age?: string
  discipline?: string
  progress?: number
}

/**
 * A research item with its discipline, age, and progress.
 */
export function ResearchCard({
  title,
  authors,
  age,
  discipline,
  progress,
  className,
  ...props
}: ResearchCardProps) {
  return (
    <InstrumentCard className={cn("space-y-2", className)} {...props}>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {authors ? (
        <p className="text-xs text-muted-foreground">{authors}</p>
      ) : null}
      {progress !== undefined ? (
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-success transition-all"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2 text-[0.6875rem]">
        {discipline ? (
          <span className="font-mono tracking-[0.12em] text-primary uppercase">
            {discipline}
          </span>
        ) : (
          <span />
        )}
        {age ? <span className="text-muted-foreground">{age}</span> : null}
      </div>
    </InstrumentCard>
  )
}

export interface CommandCardProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: string
  title: string
  description?: string
  action?: React.ReactNode
}

/**
 * A numbered instruction card, for example the steps of a decision flow.
 */
export function CommandCard({
  index,
  title,
  description,
  action,
  className,
  ...props
}: CommandCardProps) {
  return (
    <InstrumentCard className={cn("space-y-2", className)} {...props}>
      <div className="flex items-start gap-3">
        {index ? (
          <span className="font-numeric text-sm font-semibold text-primary">
            {index}
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{title}</p>
          {description ? (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {action}
    </InstrumentCard>
  )
}
