import React from "react"
import { cn } from "@workspace/ui/lib/utils"
import { ArabicQuote } from "./arabic-quote"

export interface MissionHeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** The section number, for example "11". */
  index?: string
  title: string
  /** The short line under the title. */
  tagline?: string
  quote?: {
    arabic: string
    translation: string
    reference: string
  }
  /** The readout shown on the right, usually a clock. */
  readout?: React.ReactNode
  /** Controls placed on the right, above the readout. */
  actions?: React.ReactNode
}

/**
 * The numbered section header every MoonWitness OS page opens with.
 *
 * The chrome is shared so a reader learns the frame once: number chip, title,
 * the quotation in the middle, and the live readout on the right.
 */
export function MissionHeader({
  index,
  title,
  tagline,
  quote,
  readout,
  actions,
  className,
  children,
  ...props
}: MissionHeaderProps) {
  return (
    <section
      className={cn(
        "border-b border-border bg-surface-1 px-6 py-6",
        className
      )}
      {...props}
    >
      <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
        <div className="flex min-w-0 items-start gap-4">
          {index ? (
            <span
              aria-hidden="true"
              className="mt-1 rounded border border-primary/40 bg-primary/10 px-2 py-1 font-numeric text-sm font-semibold text-primary"
            >
              {index}
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground uppercase sm:text-3xl">
              {title}
            </h2>
            {tagline ? (
              <p className="mt-2 font-mono text-xs tracking-[0.14em] text-primary/80 uppercase">
                {tagline}
              </p>
            ) : null}
          </div>
        </div>

        {quote ? (
          <div className="min-w-0 flex-1 lg:px-6">
            <ArabicQuote
              arabic={quote.arabic}
              translation={quote.translation}
              reference={quote.reference}
            />
          </div>
        ) : null}

        {readout || actions ? (
          <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
            {actions}
            {readout}
          </div>
        ) : null}
      </div>
      {children}
    </section>
  )
}
