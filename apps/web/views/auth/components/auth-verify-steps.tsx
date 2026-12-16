"use client"

import { FormEvent } from "react"
import {
  Checkbox,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  NativeSelect,
  NativeSelectOption,
  StatusNotice,
} from "@workspace/ui"
import { AuthStepCard } from "./auth-step-card"
import { AuthActions, AuthField, type AuthNotice } from "./auth-form-parts"

/**
 * The steps that confirm an identity.
 *
 * The second factor asks for a six-digit code from the authenticator app.
 * The account verification asks for the profile that completes the record.
 */

/**
 * The second-factor step.
 *
 * The code expires, so the countdown sits under the field and the visitor
 * always knows how long the code they typed stays valid.
 */
export function AuthVerifyStep({
  email,
  code,
  notice,
  busy,
  secondsLeft,
  trustedDevice,
  channel,
  onCode,
  onSubmit,
  onTrustedDevice,
  onResetPassword,
}: {
  email: string
  code: string
  notice: AuthNotice | null
  busy: boolean
  secondsLeft: number
  trustedDevice: boolean
  channel: "authenticator" | "email"
  onCode: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onTrustedDevice: (value: boolean) => void
  onResetPassword: () => void
}) {
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const countdown = `${minutes}:${String(seconds).padStart(2, "0")}`

  return (
    <AuthStepCard
      title="Two-factor authentication"
      subtitle={
        channel === "email"
          ? "Enter the 6-digit code we sent to your address"
          : "Enter the 6-digit code from your authenticator app"
      }
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {notice ? (
          <StatusNotice variant={notice.tone} message={notice.text} />
        ) : null}

        <div>
          <label
            htmlFor="auth-code"
            className="text-sm font-medium text-foreground"
          >
            Verification code
          </label>
          <div className="mt-2 flex justify-center">
            <InputOTP
              id="auth-code"
              maxLength={6}
              value={code}
              onChange={onCode}
              containerClassName="gap-2"
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className="size-11 rounded-md border-input bg-background text-base font-mono"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <p className="mt-2 text-center font-mono text-[0.625rem] tracking-[0.12em] text-muted-foreground uppercase">
            Code expires in {countdown}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="auth-trusted-device"
            checked={trustedDevice}
            onCheckedChange={(value) => onTrustedDevice(value === true)}
          />
          <label
            htmlFor="auth-trusted-device"
            className="text-xs text-muted-foreground"
          >
            Trust this device for 30 days
          </label>
        </div>

        <AuthActions
          onSubmit={onSubmit}
          onBack={onResetPassword}
          backLabel="Having trouble? Use backup code"
          submitLabel="Verify code"
          busyLabel="Verifying..."
          busy={busy}
        />
      </form>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        The code was sent to {email || "your address"}.
      </p>
    </AuthStepCard>
  )
}

/**
 * The account verification step.
 *
 * The profile completes the record the account verification needs, so the
 * visitor confirms who the account belongs to before the platform opens it.
 */
export function AuthAccountVerifyStep({
  name,
  country,
  timezone,
  notice,
  busy,
  onName,
  onCountry,
  onTimezone,
  onSubmit,
}: {
  name: string
  country: string
  timezone: string
  notice: AuthNotice | null
  busy: boolean
  onName: (value: string) => void
  onCountry: (value: string) => void
  onTimezone: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  const countries = ["Indonesia", "Malaysia", "Singapore", "Thailand"]
  const timezones = ["UTC+7 Jakarta", "UTC+8 Singapore", "UTC+0 London", "UTC-5 New York"]

  return (
    <AuthStepCard
      title="Verify your account"
      subtitle="Complete your profile to secure your account and personalize your experience"
    >
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        {notice ? (
          <StatusNotice variant={notice.tone} message={notice.text} />
        ) : null}
        <AuthField
          id="auth-verify-name"
          label="Full Name"
          value={name}
          onChange={onName}
          autoComplete="name"
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthSelect
            id="auth-verify-country"
            label="Country"
            value={country}
            options={countries}
            onChange={onCountry}
          />
          <AuthSelect
            id="auth-verify-timezone"
            label="Timezone"
            value={timezone}
            options={timezones}
            onChange={onTimezone}
          />
        </div>
        <AuthActions
          onSubmit={onSubmit}
          backLabel=""
          submitLabel="Save & Continue"
          busyLabel="Saving..."
          busy={busy}
        />
      </form>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        You can change this later in settings.
      </p>
    </AuthStepCard>
  )
}

/**
 * A labelled select.
 *
 * The native element keeps the control usable with a keyboard and with a
 * screen reader without a custom listbox.
 */
function AuthSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <NativeSelect
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full"
      >
        <NativeSelectOption value="">Select {label.toLowerCase()}</NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}
