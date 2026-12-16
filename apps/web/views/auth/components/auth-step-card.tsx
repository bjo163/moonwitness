"use client"

import React from "react"
import { LockKeyhole } from "lucide-react"
import { cn } from "@workspace/ui"

/**
 * The card that holds one step of the flow.
 *
 * Every step sits in the same frame so the visitor sees one surface change
 * rather than a different page each time.
 */
export function AuthStepCard({
  title,
  subtitle,
  children,
  className,
  ...props
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <section
      className={cn(
        "rounded-md border border-border bg-card p-6 shadow-sm sm:p-8",
        className
      )}
      {...props}
    >
      <div className="mb-6 flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  )
}
