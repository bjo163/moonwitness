"use client"

import { ArrowRight, Globe, LifeBuoy, Lock, MonitorSmartphone, Users } from "lucide-react"
import { ArabicQuote, Button } from "@workspace/ui"
import { AUTH_DEVICES } from "./auth-steps"

/**
 * The panels that close the authentication page.
 *
 * They state what the platform guarantees, where it can be used, and where
 * a visitor can get help. The quotation closes the page with the statement
 * the platform is built around.
 */

/**
 * What the platform guarantees.
 */
export function AuthTrustPanel() {
  const guarantees = [
    {
      icon: Lock,
      title: "Your data is encrypted",
      detail: "with military-grade encryption.",
    },
    {
      icon: Users,
      title: "We never share your",
      detail: "information with third parties.",
    },
    {
      icon: Globe,
      title: "You're in control.",
      detail: "Manage your data anytime.",
    },
  ] as const

  return (
    <div className="rounded-md border border-border bg-card p-5">
      <p className="font-mono text-[0.625rem] tracking-[0.16em] text-primary uppercase">
        Security &amp; Trust
      </p>
      <ul className="mt-4 space-y-3">
        {guarantees.map((item) => (
          <li key={item.title} className="flex items-start gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-success/40 bg-success/10 text-success">
              <item.icon className="size-3.5" aria-hidden="true" />
            </span>
            <span className="text-xs leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">{item.title}</span>{" "}
              {item.detail}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The devices the platform supports.
 */
export function AuthDevicePanel() {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <p className="font-mono text-[0.625rem] tracking-[0.16em] text-primary uppercase">
        Supported Devices
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {AUTH_DEVICES.map((device) => (
          <li key={device.name} className="flex items-start gap-2">
            <MonitorSmartphone
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="min-w-0">
              <span className="block text-xs font-medium text-foreground">
                {device.name}
              </span>
              <span className="block text-[0.625rem] text-muted-foreground/70">
                {device.detail}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Where a visitor can get help.
 */
export function AuthHelpPanel() {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <p className="font-mono text-[0.625rem] tracking-[0.16em] text-primary uppercase">
        Need Help?
      </p>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Visit our Help Center or contact our support team.
      </p>
      <Button variant="outline" size="xs" className="mt-4 gap-2">
        <LifeBuoy className="size-3.5" aria-hidden="true" />
        Help Center
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  )
}

/**
 * The quotation that closes the page.
 */
export function AuthQuotePanel() {
  return (
    <div className="rounded-md border border-border bg-card">
      <ArabicQuote
        arabic="وَقُل رَّبِّ زِدْنِي عِلْمًا"
        translation="And say, 'My Lord, increase me in knowledge...'"
        reference="(Qur'an 20:114)"
        className="px-5 py-6"
      />
    </div>
  )
}
