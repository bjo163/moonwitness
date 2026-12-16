"use client"

import { Check, Lock, ShieldCheck, Wifi } from "lucide-react"
import { cn } from "@workspace/ui"
import { AUTH_FEATURES, AUTH_STEPS } from "./auth-steps"

/**
 * The panels that frame the authentication flow.
 *
 * The flow overview shows the whole sequence, the feature list states what
 * the platform protects, and the session panel reports the security posture
 * of the account. Each panel reads its own data so a single panel can change
 * without redrawing the others.
 */

/**
 * The overview of the whole sequence.
 */
export function AuthFlowOverview({ currentIndex }: { currentIndex: number }) {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <p className="font-mono text-[0.625rem] tracking-[0.16em] text-primary uppercase">
        Auth Flow Overview
      </p>
      <ol className="mt-4 flex flex-wrap items-center gap-2">
        {AUTH_STEPS.map((step, index) => {
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex
          return (
            <li key={step.id} className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border font-mono text-[0.625rem]",
                  isDone
                    ? "border-success/40 bg-success/10 text-success"
                    : isCurrent
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground"
                )}
              >
                {isDone ? <Check className="size-3.5" aria-hidden="true" /> : step.index}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-xs font-medium",
                    isCurrent ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
                <span className="block text-[0.625rem] text-muted-foreground/70">
                  {step.detail}
                </span>
              </span>
              {index < AUTH_STEPS.length - 1 ? (
                <span aria-hidden="true" className="h-px w-4 bg-border" />
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/**
 * The security features the platform provides.
 */
export function AuthFeatureList() {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <p className="font-mono text-[0.625rem] tracking-[0.16em] text-primary uppercase">
        Auth Features
      </p>
      <ul className="mt-4 space-y-2.5">
        {AUTH_FEATURES.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <ShieldCheck
              className="mt-0.5 size-3.5 shrink-0 text-success"
              aria-hidden="true"
            />
            <span className="text-xs text-muted-foreground">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The security posture of the account.
 *
 * The numbers come from the session the visitor already holds, so an
 * anonymous visitor sees the state that applies to them rather than the
 * state of somebody else's account.
 */
export function AuthSessionPanel({
  activeSessions,
  lastLogin,
  score,
  signedIn,
}: {
  activeSessions: number
  lastLogin: string | null
  score: number
  signedIn: boolean
}) {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <p className="font-mono text-[0.625rem] tracking-[0.16em] text-primary uppercase">
        Session Security
      </p>

      <ul className="mt-4 space-y-3.5">
        <li className="flex items-start gap-2.5">
          <Check
            className="mt-0.5 size-4 shrink-0 text-success"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-foreground">
              Active Sessions
            </span>
            <span className="block text-[0.625rem] text-muted-foreground">
              {activeSessions} Active Session{activeSessions === 1 ? "" : "s"}
            </span>
          </span>
        </li>

        <li className="flex items-start gap-2.5">
          <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-foreground">
              Last Login
            </span>
            <span className="block text-[0.625rem] text-muted-foreground">
              {lastLogin ?? "No previous session"}
            </span>
          </span>
        </li>

        <li className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-accent-foreground"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-foreground">
              Security Score
            </span>
            <span className="block text-[0.625rem] text-success">
              {signedIn ? `${score}% · Very Strong` : `${score}% · Verify to raise`}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full border border-success/40 text-[0.625rem] font-mono text-success"
          >
            {score}
          </span>
        </li>
      </ul>

      {!signedIn ? (
        <p className="mt-4 flex items-center gap-2 border-t border-border pt-3 font-mono text-[0.625rem] text-muted-foreground">
          <Wifi className="size-3" aria-hidden="true" />
          Sign in to see your own session record
        </p>
      ) : null}
    </div>
  )
}
