"use client"

import { FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, Info, Mail, Moon } from "lucide-react"
import { Button, Checkbox, StatusNotice } from "@workspace/ui"
import { AuthStepCard } from "./auth-step-card"
import { AuthActions, AuthField, type AuthNotice } from "./auth-form-parts"

/**
 * The steps a visitor meets first.
 *
 * The welcome step introduces the platform, the login step proves the
 * visitor's identity. Both are the ordinary beginning of the flow.
 */

/**
 * The welcome step.
 */
export function AuthWelcomeStep({ onBegin }: { onBegin: () => void }) {
  return (
    <AuthStepCard
      title="Welcome to MoonWitness OS"
      subtitle="Explore the universe, uncover truth, and connect knowledge with the ummah"
    >
      <div className="space-y-4">
        <Button type="button" className="w-full gap-2" onClick={onBegin}>
          Begin journey
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        <Link
          href="/"
          className="block text-center text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Learn more
        </Link>
      </div>
    </AuthStepCard>
  )
}

/**
 * The login step.
 */
export function AuthLoginStep({
  email,
  password,
  notice,
  busy,
  onEmail,
  onPassword,
  onSubmit,
  onForgot,
  onRegister,
}: {
  email: string
  password: string
  notice: AuthNotice | null
  busy: boolean
  onEmail: (value: string) => void
  onPassword: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onForgot: () => void
  onRegister: () => void
}) {
  return (
    <AuthStepCard title="Welcome back" subtitle="Login to continue your mission">
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {notice ? (
          <StatusNotice variant={notice.tone} message={notice.text} />
        ) : null}
        <AuthField
          id="auth-email"
          label="Email or Username"
          icon={
            <Mail
              aria-hidden="true"
              className="absolute top-3.5 left-3 size-4 text-muted-foreground"
            />
          }
          value={email}
          onChange={onEmail}
          type="email"
          autoComplete="email"
          required
        />
        <AuthField
          id="auth-password"
          label="Password"
          value={password}
          onChange={onPassword}
          type="password"
          autoComplete="current-password"
          required
        />
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="auth-remember" name="remember" />
            <label
              htmlFor="auth-remember"
              className="text-xs text-muted-foreground"
            >
              Remember me
            </label>
          </div>
          <Button type="button" variant="link" size="xs" onClick={onForgot}>
            Forgot Password?
          </Button>
        </div>
        <AuthActions
          onSubmit={onSubmit}
          backLabel=""
          submitLabel="Login"
          busyLabel="Verifying..."
          busy={busy}
        />
      </form>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Button type="button" variant="link" size="xs" onClick={onRegister}>
          Create one
        </Button>
      </p>
    </AuthStepCard>
  )
}

/**
 * The workspace selector.
 */
export function AuthWorkspaceStep({
  workspaces,
  onSelect,
}: {
  workspaces: readonly {
    id: string
    name: string
    detail: string
    tone: "primary" | "success" | "accent" | "warning"
  }[]
  onSelect: (id: string) => void
}) {
  const tones = {
    primary: "border-primary/40 bg-primary/10 text-primary",
    success: "border-success/40 bg-success/10 text-success",
    accent: "border-accent/40 bg-accent/10 text-accent-foreground",
    warning: "border-warning/40 bg-warning/10 text-warning",
  } as const

  return (
    <AuthStepCard
      title="Select workspace"
      subtitle="Choose a workspace to continue"
    >
      <div className="space-y-2.5">
        {workspaces.map((workspace, index) => (
          <Button
            key={workspace.id}
            type="button"
            variant="outline"
            className="h-auto w-full justify-start gap-3 py-3"
            onClick={() => onSelect(workspace.id)}
          >
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-md border ${tones[workspace.tone]}`}
            >
              {index === 0 ? (
                <Moon aria-hidden="true" className="size-4" />
              ) : (
                <Info aria-hidden="true" className="size-4" />
              )}
            </span>
            <span className="text-left">
              <span className="block text-sm font-medium">{workspace.name}</span>
              <span className="block text-xs text-muted-foreground">
                {workspace.detail}
              </span>
            </span>
          </Button>
        ))}
      </div>
      <Button variant="ghost" size="sm" className="mt-4 w-full gap-2">
        <span aria-hidden="true">+</span>
        Create New Workspace
      </Button>
    </AuthStepCard>
  )
}
