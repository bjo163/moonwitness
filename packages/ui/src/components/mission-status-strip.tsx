import React from "react"
import { cn } from "@workspace/ui/lib/utils"
import { ArabicQuote } from "./arabic-quote"

export type StatusCounter = {
  label: string
  value: string | number
  tone?: "default" | "success" | "warning" | "primary"
}

export interface MissionStatusStripProps
  extends React.HTMLAttributes<HTMLElement> {
  counters: StatusCounter[]
  quote?: {
    arabic: string
    translation: string
    reference: string
  }
  /** The system identifier shown on the left. */
  systemId?: string
  /** The status label shown on the right. */
  status?: string
}

const TONE_CLASSES: Record<NonNullable<StatusCounter["tone"]>, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  primary: "text-primary",
}

/**
 * The global status strip that closes every MoonWitness OS page.
 *
 * It carries the live counters, the quotation, and the system identifier, so
 * the state of the platform is always one glance away.
 */
export function MissionStatusStrip({
  counters,
  quote,
  systemId,
  status,
  className,
  ...props
}: MissionStatusStripProps) {
  return (
    <section
      className={cn(
        "border-t border-border bg-surface-1 px-6 py-5",
        className
      )}
      {...props}
    >
      <div className="mx-auto w-full max-w-[1700px]">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
          {counters.map((counter) => (
            <div key={counter.label}>
              <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted-foreground uppercase">
                {counter.label}
              </dt>
              <dd
                className={cn(
                  "font-numeric mt-1 text-lg font-semibold",
                  TONE_CLASSES[counter.tone ?? "default"]
                )}
              >
                {counter.value}
              </dd>
            </div>
          ))}
        </dl>

        {quote ? (
          <div className="mt-5 border-t border-border/60 pt-4">
            <ArabicQuote
              arabic={quote.arabic}
              translation={quote.translation}
              reference={quote.reference}
            />
          </div>
        ) : null}

        {systemId || status ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.625rem] tracking-[0.12em] text-muted-foreground uppercase">
            {systemId ? <span>{systemId}</span> : <span />}
            {status ? (
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
                {status}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
