"use client"

import React from "react"
import { cn } from "@workspace/ui"
import { AUTH_STEPS, type AuthStepId, stepPosition } from "./auth-steps"

/**
 * The authentication shell.
 *
 * The frame holds the identity on the left, the form in the middle, and the
 * trust panels below. The progress rail keeps the visitor oriented across
 * the steps and marks where the flow currently stands.
 */
export function AuthShell({
  step,
  reached,
  children,
  className,
  ...props
}: {
  step: AuthStepId
  reached?: AuthStepId
  children: React.ReactNode
} & React.HTMLAttributes<HTMLDivElement>) {
  const activeStep = reached ?? step
  const activeIndex = stepPosition(activeStep)
  const currentIndex = stepPosition(step)

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col bg-background",
        className
      )}
      {...props}
    >
      <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <aside className="relative hidden overflow-hidden border-r border-border bg-surface-1 lg:flex lg:flex-col lg:justify-between lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent"
          />
          <AuthIdentity />
          <AuthProgressRail activeIndex={activeIndex} currentStep={step} />
          <p className="relative font-mono text-[0.625rem] leading-relaxed text-muted-foreground">
            Your data is encrypted end to end. We never share your information
            with third parties.
          </p>
        </aside>

        {/* The root layout owns the main landmark, so this frame stays a
            section and the page keeps exactly one. */}
        <section className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </div>
  )
}

/**
 * The identity block.
 *
 * The wordmark carries the display face and the trust chips sit under it.
 */
function AuthIdentity() {
  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            className="size-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <circle cx="24" cy="24" r="9" />
            <ellipse cx="24" cy="24" rx="21" ry="9" />
            <ellipse
              cx="24"
              cy="24"
              rx="21"
              ry="9"
              transform="rotate(60 24 24)"
            />
            <ellipse
              cx="24"
              cy="24"
              rx="21"
              ry="9"
              transform="rotate(120 24 24)"
            />
          </svg>
        </span>
        <div>
          <p className="font-display text-sm font-bold tracking-[0.08em] text-foreground uppercase">
            MoonWitness OS
          </p>
          <p className="font-mono text-[0.5625rem] tracking-[0.16em] text-primary/70 uppercase">
            Authentication Flow
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <span className="rounded border border-success/40 bg-success/10 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-success uppercase">
          Secure
        </span>
        <span className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-primary uppercase">
          Encrypted
        </span>
        <span className="rounded border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-accent-foreground uppercase">
          Private
        </span>
      </div>
    </div>
  )
}

/**
 * The progress rail.
 *
 * A step the visitor already passed is marked as done; the step on screen is
 * marked as current. The numbers come from the step table so the rail and
 * the flow never drift apart.
 */
function AuthProgressRail({
  activeIndex,
  currentStep,
}: {
  activeIndex: number
  currentStep: AuthStepId
}) {
  return (
    <ol className="relative space-y-3">
      {AUTH_STEPS.map((item, index) => {
        const isDone = index < activeIndex
        const isCurrent = item.id === currentStep
        return (
          <li
            key={item.id}
            className={cn(
              "flex items-start gap-3 rounded-md border px-3 py-2 transition-colors",
              isCurrent
                ? "border-primary/40 bg-primary/10"
                : "border-transparent"
            )}
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-[0.625rem]",
                isDone
                  ? "border-success/40 bg-success/10 text-success"
                  : isCurrent
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground"
              )}
            >
              {isDone ? <CheckMark /> : item.index}
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  "block text-sm font-medium",
                  isCurrent ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {item.label}
              </span>
              <span className="block text-xs text-muted-foreground">
                {item.detail}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * The mark that stands in for a completed step.
 */
function CheckMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m3 8.5 3.5 3.5L13 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
