"use client"

import { ShieldCheck } from "lucide-react"
import { Badge, Panel, PanelHeader } from "@workspace/ui"

type HookTier = {
  tier: string
  checks: string[]
  behaviour: string
}

const HOOK_TIERS: HookTier[] = [
  {
    tier: "Blocking",
    checks: ["governance registry", "workflow policy", "plan contract"],
    behaviour: "The commit is refused.",
  },
  {
    tier: "Advisory",
    checks: ["constitutional audit"],
    behaviour: "The failure is reported and the commit proceeds.",
  },
  {
    tier: "Push level",
    checks: ["typecheck", "audit", "contract drift"],
    behaviour: "The push is refused.",
  },
]

const GUARDED_COMMANDS = [
  "recursive delete against the filesystem root",
  "force push",
  "hard reset",
  "write to an environment file",
]

export function DevConsoleHooksView() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel padding="lg">
        <PanelHeader title="Hook tiers" icon={ShieldCheck} status="ACTIVE" />

        <ul className="space-y-4">
          {HOOK_TIERS.map((tier) => (
            <li key={tier.tier} className="border-b border-border/40 pb-3 last:border-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">{tier.tier}</span>
                <Badge variant="outline">{tier.checks.length} check{tier.checks.length === 1 ? "" : "s"}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{tier.behaviour}</p>
              <ul className="mt-2 space-y-1">
                {tier.checks.map((check) => (
                  <li key={check} className="font-mono text-xs text-muted-foreground">
                    {check}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel padding="lg">
        <PanelHeader title="Agent guard" icon={ShieldCheck} status="ACTIVE" />

        <p className="mb-3 text-sm text-muted-foreground">
          The guard reviews what a coding agent is about to do, which is a
          different surface from what it wrote.
        </p>

        <ul className="space-y-2">
          {GUARDED_COMMANDS.map((command) => (
            <li
              key={command}
              className="flex items-center justify-between border-b border-border/40 pb-2 last:border-0 last:pb-0"
            >
              <span className="text-xs text-foreground">{command}</span>
              <Badge variant="destructive">Refused</Badge>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-muted-foreground">
          Install the hooks with{" "}
          <code className="font-mono">bun run hooks:install</code> and inspect
          them with <code className="font-mono">bun run hooks:status</code>.
        </p>
      </Panel>
    </div>
  )
}
