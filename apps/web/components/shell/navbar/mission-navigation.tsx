"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Activity,
  BarChart3,
  BookOpen,
  Brain,
  Crosshair,
  Globe,
  History,
  Home,
  Network,
  Radio,
  Telescope,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@workspace/ui"

type MissionNavEntry = {
  label: string
  href: string
  icon: LucideIcon
}

const MISSION_NAV: MissionNavEntry[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Observatory", href: "/observatory", icon: Telescope },
  { label: "Knowledge", href: "/knowledge", icon: BookOpen },
  { label: "Scripture", href: "/knowledge/kitab", icon: Network },
  { label: "History", href: "/history/history-timeline", icon: History },
  { label: "Astronomy", href: "/astronomy/divine-astronomy", icon: Radio },
  { label: "Analytics", href: "/analytics/analytics-telemetry", icon: BarChart3 },
  { label: "Intelligence", href: "/mission/mission-control", icon: Crosshair },
  { label: "Projects", href: "/knowledge/hub", icon: Globe },
  { label: "Tasks", href: "/knowledge/sources", icon: Activity },
  { label: "Khidra AI", href: "/knowledge/signals", icon: Brain },
]

/**
 * The mission navigation.
 *
 * Each entry is an icon with a short label, matching the console chrome. The
 * entries point at the routes the platform actually serves.
 */
export function MissionNavigation({ className }: { className?: string }) {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/" || pathname === "/home"
      : pathname === href || pathname?.startsWith(`${href}/`)

  return (
    <nav
      className={cn(
        "hidden items-center gap-0.5 xl:flex",
        className
      )}
      aria-label="Primary navigation"
    >
      {MISSION_NAV.map((entry) => {
        const Icon = entry.icon
        const active = isActive(entry.href)
        return (
          <Link
            key={entry.href}
            href={entry.href}
            aria-current={active ? "page" : undefined}
            title={entry.label}
            className={cn(
              "group flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span className="font-mono text-[0.5rem] tracking-[0.1em] uppercase">
              {entry.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
