import type { SidebarItem } from "@workspace/ui"

/**
 * The console navigation.
 *
 * The shared sidebar defaults to the administrative routes, so the console
 * declares its own items. The icons are matched by name inside the shared
 * component, so only the names it knows are used here.
 *
 * Each entry is a route rather than a query parameter, because the shared
 * sidebar marks an item active by comparing the current path.
 */
export const DEV_CONSOLE_NAV: SidebarItem[] = [
  { label: "Overview", href: "/", icon: "LayoutDashboard" },
  { label: "Plan", href: "/plan", icon: "CheckSquare" },
  { label: "Fleet", href: "/fleet", icon: "Activity" },
  { label: "Agents", href: "/agents", icon: "Network" },
  { label: "Notes", href: "/notes", icon: "ScrollText" },
  { label: "Hooks", href: "/hooks", icon: "ShieldCheck" },
]

export const DEV_CONSOLE_BRAND = "DEV CONSOLE"
export const DEV_CONSOLE_SUBTITLE = "STATE VIEWER"
