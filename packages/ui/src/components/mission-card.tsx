import React from "react"
import { cn } from "@workspace/ui/lib/utils"

export type MissionCardVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "destructive"
  | "muted"

export type MissionCardSize = "sm" | "md" | "lg"

const VARIANT_CLASSES: Record<MissionCardVariant, string> = {
  default: "border-border bg-card text-card-foreground",
  primary: "border-primary/40 bg-primary/5 text-card-foreground",
  secondary: "border-secondary/40 bg-secondary/10 text-card-foreground",
  success: "border-success/40 bg-success/10 text-card-foreground",
  warning: "border-warning/40 bg-warning/10 text-card-foreground",
  destructive: "border-destructive/40 bg-destructive/10 text-card-foreground",
  muted: "border-border bg-muted text-card-foreground",
}

const SIZE_CLASSES: Record<MissionCardSize, string> = {
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
}

export interface MissionCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: MissionCardVariant
  size?: MissionCardSize
  /** Corner index chip, for example "01". */
  index?: string
}

/**
 * The instrument-panel surface used by every MoonWitness OS panel.
 *
 * The border carries the status colour so a panel can be read at a glance
 * without a separate label.
 */
export function InstrumentCard({
  variant = "default",
  size = "md",
  index,
  className,
  children,
  ...props
}: MissionCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-md border",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {index ? (
        <span
          aria-hidden="true"
          className="absolute -top-px -left-px rounded-br-md border border-border bg-background px-1.5 py-0.5 font-mono text-[0.625rem] leading-none text-muted-foreground"
        >
          {index}
        </span>
      ) : null}
      {children}
    </div>
  )
}

export interface MissionCardHeaderProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  subtitle?: string
  /** Trailing control, such as a link or a count. */
  action?: React.ReactNode
}

/**
 * The `┤ LABEL ⋯` header every instrument panel shares.
 */
export function InstrumentCardHeader({
  title,
  subtitle,
  action,
  className,
  children,
  ...props
}: MissionCardHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 border-b border-border pb-2",
        className
      )}
      {...props}
    >
      <div className="min-w-0">
        <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
          {title}
        </p>
        {subtitle ? (
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
      {children}
    </div>
  )
}
