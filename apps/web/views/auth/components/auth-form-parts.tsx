"use client"

import { FormEvent, ReactNode } from "react"
import { Button, Input } from "@workspace/ui"
import { cn } from "@workspace/ui"

/**
 * The reusable parts of the authentication forms.
 *
 * Every step owns its own fields, so a field that is never reached carries
 * no state. The shared field and the shared actions live here so the steps
 * themselves stay short.
 */

export type AuthNotice = {
  tone: "destructive" | "success"
  text: string
}

export interface AuthFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
  inputMode?: "numeric" | "text" | "tel" | "email"
  maxLength?: number
  required?: boolean
  icon?: ReactNode
}

/**
 * A labelled input.
 */
export function AuthField({
  id,
  label,
  icon,
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  required,
}: AuthFieldProps) {
  const base =
    "w-full rounded-md border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative mt-2">
        {icon}
        <Input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          required={required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(icon ? `${base} pl-10` : base)}
        />
      </div>
    </div>
  )
}

/**
 * The footer of a form.
 *
 * The left side carries the way back, the right side carries the action
 * that moves the flow forward. A step without a way back leaves the left
 * side empty rather than rendering a control that goes nowhere.
 */
export function AuthActions({
  onBack,
  onSubmit,
  backLabel,
  submitLabel,
  busyLabel,
  busy,
}: {
  onBack?: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  backLabel?: string
  submitLabel: string
  busyLabel: string
  busy: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      {onBack && backLabel ? (
        <Button type="button" variant="ghost" size="xs" onClick={onBack}>
          {backLabel}
        </Button>
      ) : (
        <span />
      )}
      <Button type="submit" disabled={busy}>
        {busy ? busyLabel : submitLabel}
      </Button>
    </div>
  )
}

/**
 * The password strength readout.
 *
 * The strength is derived from the length and the character classes, so it
 * describes the value the visitor actually typed.
 */
export function PasswordStrength({ password }: { password: string }) {
  const classes = [
    /[a-z]/,
    /[A-Z]/,
    /\d/,
    /[^A-Za-z0-9]/,
  ].filter((rule) => rule.test(password)).length

  const score = password.length === 0 ? 0 : Math.min(4, Math.floor(password.length / 4) + classes - 1)
  const labels = ["Too short", "Weak", "Fair", "Strong", "Excellent"]

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-1 flex-1 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              "flex-1 rounded-full",
              step <= score ? "bg-success" : "bg-muted"
            )}
          />
        ))}
      </div>
      <span className="font-mono text-[0.625rem] tracking-[0.12em] text-success uppercase">
        {labels[score]}
      </span>
    </div>
  )
}
