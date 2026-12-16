"use client"

import { FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, Check, Mail, UserRound } from "lucide-react"
import { Button, Checkbox, StatusNotice } from "@workspace/ui"
import { AuthStepCard } from "./auth-step-card"
import {
  AuthActions,
  AuthField,
  PasswordStrength,
  type AuthNotice,
} from "./auth-form-parts"

/**
 * The steps that open or recover an account.
 *
 * Registering creates the account, the recovery path walks the visitor back
 * to a usable password, and the granted step confirms the platform is open.
 */

/**
 * The register step.
 */
export function AuthRegisterStep({
  name,
  email,
  password,
  confirmation,
  notice,
  busy,
  agreed,
  onName,
  onEmail,
  onPassword,
  onConfirmation,
  onAgreed,
  onSubmit,
  onBack,
}: {
  name: string
  email: string
  password: string
  confirmation: string
  notice: AuthNotice | null
  busy: boolean
  agreed: boolean
  onName: (value: string) => void
  onEmail: (value: string) => void
  onPassword: (value: string) => void
  onConfirmation: (value: string) => void
  onAgreed: (value: boolean) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onBack: () => void
}) {
  return (
    <AuthStepCard
      title="Create your account"
      subtitle="Join MoonWitness OS and start your mission"
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {notice ? (
          <StatusNotice variant={notice.tone} message={notice.text} />
        ) : null}
        <AuthField
          id="auth-name"
          label="Full Name"
          icon={
            <UserRound
              aria-hidden="true"
              className="absolute top-3.5 left-3 size-4 text-muted-foreground"
            />
          }
          value={name}
          onChange={onName}
          autoComplete="name"
          required
        />
        <AuthField
          id="auth-register-email"
          label="Email"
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
        <div>
          <AuthField
            id="auth-register-password"
            label="Password"
            value={password}
            onChange={onPassword}
            type="password"
            autoComplete="new-password"
            required
          />
          <div className="mt-2">
            <PasswordStrength password={password} />
          </div>
        </div>
        <AuthField
          id="auth-confirmation"
          label="Confirm Password"
          value={confirmation}
          onChange={onConfirmation}
          type="password"
          autoComplete="new-password"
          required
        />
        <div className="flex items-start gap-2">
          <Checkbox
            id="auth-terms"
            name="terms"
            checked={agreed}
            onCheckedChange={(value) => onAgreed(value === true)}
            className="mt-0.5"
          />
          <label
            htmlFor="auth-terms"
            className="text-xs text-muted-foreground"
          >
            I agree to the Terms of Service and Privacy Policy
          </label>
        </div>
        <AuthActions
          onSubmit={onSubmit}
          onBack={onBack}
          backLabel="Back to Login"
          submitLabel="Create Account"
          busyLabel="Creating..."
          busy={busy}
        />
      </form>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Button type="button" variant="link" size="xs" onClick={onBack}>
          Login
        </Button>
      </p>
    </AuthStepCard>
  )
}

/**
 * The first recovery step.
 *
 * The visitor gives the address, and the platform sends the reset link.
 */
export function AuthForgotStep({
  email,
  notice,
  busy,
  onEmail,
  onSubmit,
  onBack,
}: {
  email: string
  notice: AuthNotice | null
  busy: boolean
  onEmail: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onBack: () => void
}) {
  return (
    <AuthStepCard
      title="Reset password"
      subtitle="Enter your email or username and we'll send you reset instructions"
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {notice ? (
          <StatusNotice variant={notice.tone} message={notice.text} />
        ) : null}
        <AuthField
          id="auth-forgot-email"
          label="Email or Username"
          value={email}
          onChange={onEmail}
          type="email"
          autoComplete="email"
          required
        />
        <AuthActions
          onSubmit={onSubmit}
          onBack={onBack}
          backLabel="Remember your password? Login"
          submitLabel="Send Reset Link"
          busyLabel="Sending..."
          busy={busy}
        />
      </form>
    </AuthStepCard>
  )
}

/**
 * The second recovery step.
 *
 * The platform confirms that the message reached the visitor.
 */
export function AuthForgotSentStep({
  email,
  busy,
  onResend,
  onBack,
}: {
  email: string
  busy: boolean
  onResend: () => void
  onBack: () => void
}) {
  return (
    <AuthStepCard
      title="Check your email"
      subtitle={`We've sent a password reset link to ${email || "your address"}`}
    >
      <div className="space-y-4">
        <div className="flex justify-center">
          <span className="flex size-16 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
            <Mail className="size-7" aria-hidden="true" />
          </span>
        </div>
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Didn&apos;t receive the email? Check your spam folder or resend the
            email.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            disabled={busy}
            onClick={onResend}
          >
            {busy ? "Resending..." : "Resend Email"}
          </Button>
        </div>
        <Button type="button" variant="ghost" size="sm" className="w-full" onClick={onBack}>
          Back to Login
        </Button>
      </div>
    </AuthStepCard>
  )
}

/**
 * The new-password step.
 */
export function AuthResetStep({
  password,
  confirmation,
  notice,
  busy,
  onPassword,
  onConfirmation,
  onSubmit,
  onBack,
}: {
  password: string
  confirmation: string
  notice: AuthNotice | null
  busy: boolean
  onPassword: (value: string) => void
  onConfirmation: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onBack: () => void
}) {
  return (
    <AuthStepCard
      title="Create new password"
      subtitle="Enter your new password"
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {notice ? (
          <StatusNotice variant={notice.tone} message={notice.text} />
        ) : null}
        <div>
          <AuthField
            id="auth-reset-password"
            label="New Password"
            value={password}
            onChange={onPassword}
            type="password"
            autoComplete="new-password"
            required
          />
          <div className="mt-2">
            <PasswordStrength password={password} />
          </div>
        </div>
        <AuthField
          id="auth-reset-confirmation"
          label="Confirm New Password"
          value={confirmation}
          onChange={onConfirmation}
          type="password"
          autoComplete="new-password"
          required
        />
        <AuthActions
          onSubmit={onSubmit}
          onBack={onBack}
          backLabel="Back to Login"
          submitLabel="Reset Password"
          busyLabel="Resetting..."
          busy={busy}
        />
      </form>
    </AuthStepCard>
  )
}

/**
 * The granted-access step.
 */
export function AuthGrantedStep({
  name,
  countdown,
  onEnter,
}: {
  name: string
  countdown: number
  onEnter: () => void
}) {
  return (
    <AuthStepCard
      title="Access granted"
      subtitle={`Welcome back${name ? `, ${name}` : ""}. Redirecting to your dashboard...`}
    >
      <div className="space-y-4">
        <div className="flex justify-center">
          <span className="flex size-16 items-center justify-center rounded-full border border-success/40 bg-success/10 text-success">
            <Check className="size-8" aria-hidden="true" />
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={countdown}
          aria-valuemin={0}
          aria-valuemax={5}
          aria-label="Redirect countdown"
          className="h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${((5 - countdown) / 5) * 100}%` }}
          />
        </div>
        <p className="text-center font-mono text-[0.625rem] tracking-[0.12em] text-muted-foreground uppercase">
          Entering Mission Control in {countdown}s
        </p>
        <Button type="button" className="w-full gap-2" onClick={onEnter}>
          Enter the observatory
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        <Link
          href="/"
          className="block text-center text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Return to the public surface
        </Link>
      </div>
    </AuthStepCard>
  )
}
