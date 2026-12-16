"use client"

import { Activity, RefreshCw } from "lucide-react"
import { Button, SidebarNav, ThemeToggle } from "@workspace/ui"
import { DEV_CONSOLE_BRAND, DEV_CONSOLE_NAV, DEV_CONSOLE_SUBTITLE } from "./dev-console-nav"
import { useDevConsoleContext } from "./dev-console-provider"

export function DevConsoleShell({ children }: { children: React.ReactNode }) {
  const { refreshedAt, refresh, error } = useDevConsoleContext()

  return (
    <div className="flex min-h-screen w-full">
      <SidebarNav
        items={DEV_CONSOLE_NAV}
        brandTitle={DEV_CONSOLE_BRAND}
        brandSubtitle={DEV_CONSOLE_SUBTITLE}
        deckUrl="/"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-background/95 px-6 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-primary" aria-hidden="true" />
            <div>
              <h1 className="text-sm font-semibold text-foreground">Development console</h1>
              <p className="text-xs text-muted-foreground">
                {error
                  ? "The fleet state server is not reachable"
                  : refreshedAt
                    ? `Refreshed ${new Date(refreshedAt).toLocaleTimeString()}`
                    : "Reading the fleet state server…"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refresh}
              aria-label="Refresh the console data"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Refresh
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main className="min-w-0 flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  )
}
