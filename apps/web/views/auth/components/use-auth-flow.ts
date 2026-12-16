"use client"

import { useCallback, useEffect, useState } from "react"
import {
  apiPost,
  apiPut,
  loginSession,
  verifyMfaSession,
  MfaRequiredError,
  type MfaChallenge,
} from "@moon/client"
import type { AuthStepId } from "./auth-steps"
import type { AuthNotice } from "./auth-form-parts"

/**
 * The state of the authentication flow.
 *
 * The flow is a state machine: a step only advances when the server
 * confirms it. The state lives here so the view stays a renderer.
 */
export interface AuthFlowState {
  step: AuthStepId
  reached: AuthStepId
  email: string
  password: string
  confirmation: string
  name: string
  code: string
  country: string
  timezone: string
  busy: boolean
  notice: AuthNotice | null
  challenge: MfaChallenge | null
  workspace: string | null
  trustedDevice: boolean
  agreed: boolean
  secondsLeft: number
  countdown: number
}

export interface AuthFlowActions {
  goTo: (step: AuthStepId) => void
  setEmail: (value: string) => void
  setPassword: (value: string) => void
  setConfirmation: (value: string) => void
  setName: (value: string) => void
  setCode: (value: string) => void
  setCountry: (value: string) => void
  setTimezone: (value: string) => void
  setTrustedDevice: (value: boolean) => void
  setAgreed: (value: boolean) => void
  submitLogin: (event: React.FormEvent<HTMLFormElement>) => void
  submitRegister: (event: React.FormEvent<HTMLFormElement>) => void
  submitForgot: (event: React.FormEvent<HTMLFormElement>) => void
  submitVerify: (event: React.FormEvent<HTMLFormElement>) => void
  submitReset: (event: React.FormEvent<HTMLFormElement>) => void
  submitAccount: (event: React.FormEvent<HTMLFormElement>) => void
  resendCode: () => void
  selectWorkspace: (id: string) => void
  enterObservatory: () => void
}

/** How long a recovery code stays valid, in seconds. */
const CODE_TTL_SECONDS = 15 * 60

/** How long the granted step waits before it moves on by itself. */
const REDIRECT_SECONDS = 5

const INITIAL_STATE: AuthFlowState = {
  step: "login",
  reached: "login",
  email: "",
  password: "",
  confirmation: "",
  name: "",
  code: "",
  country: "",
  timezone: "",
  busy: false,
  notice: null,
  challenge: null,
  workspace: null,
  trustedDevice: false,
  agreed: false,
  secondsLeft: CODE_TTL_SECONDS,
  countdown: REDIRECT_SECONDS,
}

/**
 * The authentication flow.
 *
 * The state machine mirrors the security sequence: the visitor arrives,
 * proves who they are, confirms the second factor, picks a destination, and
 * reaches the platform. The recovery branches leave the sequence and come
 * back to it.
 */
export function useAuthFlow(): AuthFlowState & AuthFlowActions {
  const [state, setState] = useState<AuthFlowState>(INITIAL_STATE)

  const goTo = useCallback((step: AuthStepId) => {
    setState((previous) => ({
      ...previous,
      step,
      reached: step,
      notice: null,
      busy: false,
    }))
  }, [])

  const patch = useCallback((values: Partial<AuthFlowState>) => {
    setState((previous) => ({ ...previous, ...values }))
  }, [])

  const fail = useCallback((error: unknown, fallback: string) => {
    patch({
      notice: {
        tone: "destructive",
        text: error instanceof Error ? error.message : fallback,
      },
      busy: false,
    })
  }, [patch])

  const submitLogin = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      patch({ notice: null, busy: true })
      try {
        await loginSession({ email: state.email, password: state.password })
        goTo("verify")
      } catch (error) {
        // A second factor is outstanding, so the account stays closed until
        // the code is confirmed.
        if (error instanceof MfaRequiredError) {
          patch({
            challenge: error.challenge,
            secondsLeft: CODE_TTL_SECONDS,
            step: "verify",
            reached: "verify",
            busy: false,
            notice: null,
          })
          return
        }
        fail(error, "Sign in failed.")
      }
    },
    [state.email, state.password, goTo, patch, fail]
  )

  const submitRegister = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      patch({ notice: null })
      if (state.password !== state.confirmation) {
        patch({
          notice: {
            tone: "destructive",
            text: "Passwords do not match. Please review both fields.",
          },
        })
        return
      }
      patch({ busy: true })
      try {
        await apiPost("/api/auth/session/register", {
          email: state.email,
          password: state.password,
          name: state.name,
        })
        patch({
          password: "",
          confirmation: "",
          notice: {
            tone: "success",
            text: "Account created. You can now sign in.",
          },
          busy: false,
        })
        goTo("login")
      } catch (error) {
        fail(error, "The account could not be created.")
      }
    },
    [state.email, state.password, state.confirmation, state.name, goTo, patch, fail]
  )

  const submitForgot = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      patch({ notice: null, busy: true })
      try {
        const result = await apiPost<{ message?: string }>(
          "/api/auth/forgot-password",
          { email: state.email }
        )
        patch({
          notice: {
            tone: "success",
            text:
              result?.message ??
              "If the address is registered, a verification code is on its way.",
          },
          busy: false,
          step: "forgot-sent",
          reached: "forgot-sent",
        })
      } catch (error) {
        fail(error, "The request could not be completed.")
      }
    },
    [state.email, patch, fail]
  )

  const submitVerify = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      patch({ notice: null, busy: true })
      try {
        // A recovery code is checked against the recovery challenge; a
        // second factor against the challenge the login created.
        const challenge = state.challenge
        if (!challenge) {
          await apiPost("/api/auth/verify-otp", { email: state.email, otp: state.code })
        } else {
          await verifyMfaSession({
            email: state.email,
            challengeId: challenge.challengeId,
            otp: state.code,
          })
        }
        goTo("workspace")
      } catch (error) {
        fail(error, "The code could not be verified.")
      }
    },
    [state.email, state.code, state.challenge, goTo, patch, fail]
  )

  const submitReset = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      patch({ notice: null })
      if (state.password !== state.confirmation) {
        patch({
          notice: {
            tone: "destructive",
            text: "Passwords do not match. Please review both fields.",
          },
        })
        return
      }
      patch({ busy: true })
      try {
        await apiPost("/api/auth/reset-password", {
          email: state.email,
          otp: state.code,
          newPassword: state.password,
        })
        patch({
          password: "",
          confirmation: "",
          notice: {
            tone: "success",
            text: "Password updated. You can now sign in.",
          },
          busy: false,
        })
        goTo("login")
      } catch (error) {
        fail(error, "The password could not be reset.")
      }
    },
    [state.email, state.code, state.password, state.confirmation, goTo, patch, fail]
  )

  const submitAccount = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      patch({ notice: null, busy: true })
      try {
        await apiPut("/api/auth/session/profile", {
          name: state.name,
          country: state.country,
          timezone: state.timezone,
        })
        goTo("dashboard")
      } catch (error) {
        fail(error, "The profile could not be saved.")
      }
    },
    [state.email, state.name, state.country, state.timezone, goTo, patch, fail]
  )

  const resendCode = useCallback(async () => {
    patch({ busy: true, notice: null })
    try {
      await apiPost("/api/auth/forgot-password", { email: state.email })
      patch({
        notice: {
          tone: "success",
          text: "A new code is on its way.",
        },
        busy: false,
      })
    } catch (error) {
      fail(error, "The code could not be resent.")
    }
  }, [state.email, patch, fail])

  const selectWorkspace = useCallback(
    (id: string) => {
      patch({ workspace: id })
      goTo("dashboard")
    },
    [goTo, patch]
  )

  const enterObservatory = useCallback(() => {
    window.location.assign("/")
  }, [])

  // The recovery code counts down while the visitor is on the code step.
  useEffect(() => {
    if (state.step !== "verify" && state.step !== "forgot") return
    const timer = setInterval(() => {
      setState((previous) => ({
        ...previous,
        secondsLeft: Math.max(0, previous.secondsLeft - 1),
      }))
    }, 1000)
    return () => clearInterval(timer)
  }, [state.step])

  // The granted step moves on by itself so a visitor is never stranded.
  useEffect(() => {
    if (state.step !== "dashboard") return
    if (state.countdown <= 0) {
      enterObservatory()
      return
    }
    const timer = setTimeout(() => {
      setState((previous) => ({
        ...previous,
        countdown: Math.max(0, previous.countdown - 1),
      }))
    }, 1000)
    return () => clearTimeout(timer)
  }, [state.step, state.countdown, enterObservatory])

  return {
    ...state,
    goTo,
    setEmail: (value) => patch({ email: value }),
    setPassword: (value) => patch({ password: value }),
    setConfirmation: (value) => patch({ confirmation: value }),
    setName: (value) => patch({ name: value }),
    setCode: (value) => patch({ code: value }),
    setCountry: (value) => patch({ country: value }),
    setTimezone: (value) => patch({ timezone: value }),
    setTrustedDevice: (value) => patch({ trustedDevice: value }),
    setAgreed: (value) => patch({ agreed: value }),
    submitLogin,
    submitRegister,
    submitForgot,
    submitVerify,
    submitReset,
    submitAccount,
    resendCode,
    selectWorkspace,
    enterObservatory,
  }
}
