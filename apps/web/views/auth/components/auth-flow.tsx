"use client"

import { AuthShell } from "./auth-shell"
import { AuthFlowOverview, AuthFeatureList, AuthSessionPanel } from "./auth-panels"
import {
  AuthDevicePanel,
  AuthHelpPanel,
  AuthQuotePanel,
  AuthTrustPanel,
} from "./auth-footer-panels"
import { AUTH_STEPS, AUTH_WORKSPACES, stepPosition } from "./auth-steps"
import {
  AuthLoginStep,
  AuthWelcomeStep,
  AuthWorkspaceStep,
} from "./auth-entry-steps"
import { AuthAccountVerifyStep, AuthVerifyStep } from "./auth-verify-steps"
import {
  AuthForgotSentStep,
  AuthForgotStep,
  AuthGrantedStep,
  AuthRegisterStep,
  AuthResetStep,
} from "./auth-recovery-steps"
import { useAuthFlow } from "./use-auth-flow"

/**
 * The authentication flow.
 *
 * The view is a renderer: the state machine lives in the hook, and each
 * step owns its own form. The flow overview and the trust panels frame the
 * step that is on screen.
 */
export function AuthFlow() {
  const flow = useAuthFlow()
  const currentIndex = stepPosition(flow.step)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="grid gap-4 border-b border-border bg-surface-1 p-4 lg:grid-cols-4">
        <AuthFlowOverview currentIndex={currentIndex} />
        <AuthFeatureList />
        <AuthSessionPanel
          activeSessions={flow.workspace ? 1 : 0}
          lastLogin={null}
          score={flow.challenge ? 72 : 98}
          signedIn={Boolean(flow.challenge)}
        />
      </div>

      <AuthShell step={flow.step} reached={flow.reached}>
        {flow.step === "welcome" ? (
          <AuthWelcomeStep onBegin={() => flow.goTo("login")} />
        ) : null}

        {flow.step === "login" ? (
          <AuthLoginStep
            email={flow.email}
            password={flow.password}
            notice={flow.notice}
            busy={flow.busy}
            onEmail={flow.setEmail}
            onPassword={flow.setPassword}
            onSubmit={flow.submitLogin}
            onForgot={() => flow.goTo("forgot")}
            onRegister={() => flow.goTo("register")}
          />
        ) : null}

        {flow.step === "register" ? (
          <AuthRegisterStep
            name={flow.name}
            email={flow.email}
            password={flow.password}
            confirmation={flow.confirmation}
            notice={flow.notice}
            busy={flow.busy}
            agreed={flow.agreed}
            onName={flow.setName}
            onEmail={flow.setEmail}
            onPassword={flow.setPassword}
            onConfirmation={flow.setConfirmation}
            onAgreed={flow.setAgreed}
            onSubmit={flow.submitRegister}
            onBack={() => flow.goTo("login")}
          />
        ) : null}

        {flow.step === "forgot" ? (
          <AuthForgotStep
            email={flow.email}
            notice={flow.notice}
            busy={flow.busy}
            onEmail={flow.setEmail}
            onSubmit={flow.submitForgot}
            onBack={() => flow.goTo("login")}
          />
        ) : null}

        {flow.step === "forgot-sent" ? (
          <AuthForgotSentStep
            email={flow.email}
            busy={flow.busy}
            onResend={flow.resendCode}
            onBack={() => flow.goTo("login")}
          />
        ) : null}

        {flow.step === "verify" ? (
          <AuthVerifyStep
            email={flow.email}
            code={flow.code}
            notice={flow.notice}
            busy={flow.busy}
            secondsLeft={flow.secondsLeft}
            trustedDevice={flow.trustedDevice}
            channel={flow.challenge?.channel ?? "authenticator"}
            onCode={flow.setCode}
            onSubmit={flow.submitVerify}
            onTrustedDevice={flow.setTrustedDevice}
            onResetPassword={() => flow.goTo("reset")}
          />
        ) : null}

        {flow.step === "reset" ? (
          <AuthResetStep
            password={flow.password}
            confirmation={flow.confirmation}
            notice={flow.notice}
            busy={flow.busy}
            onPassword={flow.setPassword}
            onConfirmation={flow.setConfirmation}
            onSubmit={flow.submitReset}
            onBack={() => flow.goTo("login")}
          />
        ) : null}

        {flow.step === "workspace" ? (
          <AuthWorkspaceStep
            workspaces={AUTH_WORKSPACES}
            onSelect={flow.selectWorkspace}
          />
        ) : null}

        {flow.step === "account" ? (
          <AuthAccountVerifyStep
            name={flow.name}
            country={flow.country}
            timezone={flow.timezone}
            notice={flow.notice}
            busy={flow.busy}
            onName={flow.setName}
            onCountry={flow.setCountry}
            onTimezone={flow.setTimezone}
            onSubmit={flow.submitAccount}
          />
        ) : null}

        {flow.step === "dashboard" ? (
          <AuthGrantedStep name={flow.name} countdown={flow.countdown} onEnter={flow.enterObservatory} />
        ) : null}
      </AuthShell>

      <div className="grid gap-4 border-t border-border bg-surface-1 p-4 lg:grid-cols-4">
        <AuthTrustPanel />
        <AuthDevicePanel />
        <AuthHelpPanel />
        <AuthQuotePanel />
      </div>
    </div>
  )
}
