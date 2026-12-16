import React from "react"
import { cn } from "@workspace/ui/lib/utils"

/**
 * The shared layout frames of the MoonWitness OS console.
 *
 * Every public page is built from one of these twelve templates. A page that
 * invents its own frame is a defect, because the reader learns the chrome
 * once and then expects it.
 */

/** The left and right rails of a three-column frame. */
export interface MissionColumnsProps extends React.HTMLAttributes<HTMLDivElement> {
  left?: React.ReactNode
  center: React.ReactNode
  right?: React.ReactNode
  /** Width of the left rail. */
  leftWidth?: string
  /** Width of the right rail. */
  rightWidth?: string
}

/**
 * Template A, B, C, D, F, H: a left rail, a centre column, and a right rail.
 */
export function MissionColumns({
  left,
  center,
  right,
  leftWidth = "17rem",
  rightWidth = "19rem",
  className,
  ...props
}: MissionColumnsProps) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-[1700px] gap-6 px-6 sm:px-10",
        left && right
          ? "lg:grid-cols-[var(--mission-left)_minmax(0,1fr)_var(--mission-right)]"
          : left
            ? "lg:grid-cols-[var(--mission-left)_minmax(0,1fr)]"
            : right
              ? "lg:grid-cols-[minmax(0,1fr)_var(--mission-right)]"
              : "grid-cols-1",
        className
      )}
      style={
        {
          "--mission-left": leftWidth,
          "--mission-right": rightWidth,
          ...props.style,
        } as React.CSSProperties
      }
      {...props}
    >
      {left ? <aside className="min-w-0">{left}</aside> : null}
      <div className="min-w-0">{center}</div>
      {right ? <aside className="min-w-0">{right}</aside> : null}
    </div>
  )
}

/**
 * Template E and G: a row of panels.
 */
export interface MissionPanelRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The number of panels in a full row. */
  columns?: 2 | 3 | 4 | 5 | 6
}

const COLUMN_CLASSES: Record<NonNullable<MissionPanelRowProps["columns"]>, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
  6: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
}

export function MissionPanelRow({
  columns = 4,
  className,
  children,
  ...props
}: MissionPanelRowProps) {
  return (
    <div
      className={cn("grid gap-4", COLUMN_CLASSES[columns], className)}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Template C: a horizontal scroller of cards.
 */
export interface MissionCardScrollerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** The card width, as a grid track. */
  width?: string
}

export function MissionCardScroller({
  width = "18rem",
  className,
  children,
  ...props
}: MissionCardScrollerProps) {
  return (
    <div
      className={cn(
        "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2",
        className
      )}
      {...props}
    >
      {React.Children.map(children, (child) => (
        <div key={React.isValidElement(child) ? child.key : undefined} className="w-full shrink-0 snap-start" style={{ width }}>
          {child}
        </div>
      ))}
    </div>
  )
}

/**
 * Template J: a masonry of numbered panels.
 */
export interface MissionNumberedGridProps
  extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 2 | 3 | 4
}

const NUMBERED_CLASSES: Record<NonNullable<MissionNumberedGridProps["columns"]>, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
}

export function MissionNumberedGrid({
  columns = 3,
  className,
  children,
  ...props
}: MissionNumberedGridProps) {
  const items = React.Children.toArray(children)
  return (
    <div
      className={cn("grid gap-4", NUMBERED_CLASSES[columns], className)}
      {...props}
    >
      {items.map((child, index) => (
        <div key={React.isValidElement(child) ? child.key : index}>{child}</div>
      ))}
    </div>
  )
}

/**
 * The shell of a section: a numbered header, a body, and a closing strip.
 */
export interface MissionSectionProps extends React.HTMLAttributes<HTMLElement> {
  header?: React.ReactNode
  children?: React.ReactNode
  footer?: React.ReactNode
  /** Add top padding for the first section under the topbar. */
  flush?: boolean
}

export function MissionSection({
  header,
  children,
  footer,
  flush,
  className,
  ...props
}: MissionSectionProps) {
  return (
    <section
      className={cn(
        "relative border-b border-border bg-background",
        flush ? "pt-4" : "py-10",
        className
      )}
      {...props}
    >
      {header}
      {children}
      {footer}
    </section>
  )
}
