import React from "react"
import { cn } from "@workspace/ui/lib/utils"

/**
 * HUD chrome shared by the MoonWitness OS instrument panels.
 */

export type ChipTone =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "destructive"
  | "muted"

const CHIP_TONES: Record<ChipTone, string> = {
  default: "border-border bg-muted text-foreground",
  primary: "border-primary/40 bg-primary/10 text-primary",
  secondary: "border-secondary/40 bg-secondary/10 text-secondary-foreground",
  success: "border-success/40 bg-success/10 text-success",
  warning: "border-warning/40 bg-warning/10 text-warning",
  destructive: "border-destructive/40 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
}

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: ChipTone
  /** Leading status dot. */
  dot?: boolean
}

/**
 * A small labelled marker, for example the mission status readout.
 */
export function Chip({ tone = "default", dot, className, children, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[0.625rem] tracking-[0.12em] uppercase",
        CHIP_TONES[tone],
        className
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current"
        />
      ) : null}
      {children}
    </span>
  )
}

export interface ScanlineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Scanline density. */
  density?: "coarse" | "fine"
  opacity?: "subtle" | "visible"
}

/**
 * The horizontal scan texture that sits behind an instrument panel.
 */
export function Scanline({
  density = "coarse",
  opacity = "subtle",
  className,
  style,
  ...props
}: ScanlineProps) {
  const gap = density === "fine" ? "3px" : "6px"
  const alpha = opacity === "visible" ? 0.14 : 0.07

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        backgroundImage: `repeating-linear-gradient(to bottom, rgba(0, 222, 255, ${alpha}) 0 1px, transparent 1px ${gap})`,
        ...style,
      }}
      {...props}
    />
  )
}

export interface GlowPulseProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "primary" | "secondary" | "warning" | "destructive"
  size?: "sm" | "md" | "lg"
}

const GLOW_SIZES: Record<NonNullable<GlowPulseProps["size"]>, string> = {
  sm: "size-1.5",
  md: "size-2",
  lg: "size-3",
}

const GLOW_TONES: Record<NonNullable<GlowPulseProps["tone"]>, string> = {
  primary: "bg-primary shadow-[0_0_8px_var(--hud-glow)]",
  secondary: "bg-secondary shadow-[0_0_8px_var(--secondary)]",
  warning: "bg-warning shadow-[0_0_8px_var(--warning)]",
  destructive: "bg-destructive shadow-[0_0_8px_var(--destructive)]",
}

/**
 * A status light that carries a soft halo.
 */
export function GlowPulse({
  tone = "primary",
  size = "sm",
  className,
  ...props
}: GlowPulseProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block rounded-full", GLOW_SIZES[size], GLOW_TONES[tone], className)}
      {...props}
    />
  )
}

export interface BinaIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Signal strength in the range 0 to 1. */
  level?: number
  bars?: number
}

/**
 * The bar readout that shows a live signal strength.
 */
export function BinaIndicator({
  level = 0.6,
  bars = 5,
  className,
  ...props
}: BinaIndicatorProps) {
  const activeBars = Math.round(Math.max(0, Math.min(1, level)) * bars)

  return (
    <div
      aria-hidden="true"
      className={cn("flex items-end gap-0.5", className)}
      {...props}
    >
      {Array.from({ length: bars }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "w-0.5 rounded-sm",
            index < activeBars ? "bg-primary" : "bg-border"
          )}
          style={{ height: `${6 + index * 3}px` }}
        />
      ))}
    </div>
  )
}

export interface RadarSweepProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number
  tone?: "primary" | "secondary" | "warning"
}

/**
 * The rotating sweep used on a radar readout.
 *
 * The sweep colour comes from a CSS custom property so the whole instrument
 * follows the theme instead of carrying its own colour.
 */
export function RadarSweep({
  size = 96,
  tone = "primary",
  className,
  style,
  ...props
}: RadarSweepProps) {
  const toneVariable =
    tone === "secondary" ? "--secondary" : tone === "warning" ? "--warning" : "--primary"
  const sweep = `conic-gradient(from 0deg, transparent 0deg, transparent 300deg, var(${toneVariable}) 350deg, transparent 360deg)`

  return (
    <div
      aria-hidden="true"
      className={cn("relative overflow-hidden rounded-full border border-border", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <span
        className="absolute inset-1 rounded-full border border-border/60"
        style={{ animation: "mw-radar-sweep 4s linear infinite" }}
      />
      <span
        className="absolute inset-0 rounded-full opacity-50"
        style={{ backgroundImage: sweep, animation: "mw-radar-sweep 4s linear infinite" }}
      />
    </div>
  )
}
