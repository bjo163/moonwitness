"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Moon } from "lucide-react"
import { useAuthSession } from "@moon/client"
import type { NavLinkConfig } from "@workspace/types"
import { BinaIndicator, Button, Chip, GlobalSearchModal, NotificationBell } from "@workspace/ui"
import { NAVIGATION_MESH } from "@workspace/types"
import { commandCenterUrl } from "../../lib/app-urls"
import { NavbarProfileMenu, type UserProfileData } from "./navbar-profile-menu"
import { MissionNavigation } from "./navbar/mission-navigation"
import { MobileNavigation, MobileMenuTrigger } from "./navbar/index"

export function WebNavbar({
  navLinks = NAVIGATION_MESH.portal,
}: {
  navLinks?: readonly NavLinkConfig[] | NavLinkConfig[]
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null)
  const [activeMobileSubmenu, setActiveMobileSubmenu] = useState<string | null>(null)
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setUserProfile(
      user
        ? {
            name: user.name || user.email?.split("@")[0] || "User",
            email: user.email || "",
            role: "user",
            avatarUrl: "",
          }
        : null
    )
  }, [user])

  if (pathname?.startsWith("/command-center") || pathname?.startsWith("/auth")) {
    return null
  }

  const handleLogout = () => {
    logout()
    setUserProfile(null)
    setProfileDropdownOpen(false)
    router.push("/auth/login")
  }

  const handleNavClick = (href: string, label: string) => {
    if ((pathname === "/" || pathname === "/home") && !href.startsWith("/")) {
      document
        .getElementById(
          label.toLowerCase() === "home" ? "hero" : label.toLowerCase()
        )
        ?.scrollIntoView({ behavior: "smooth" })
    }

    setMobileMenuOpen(false)
    setActiveMobileSubmenu(null)
  }

  const handleMobileEscape = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return
    event.preventDefault()
    setMobileMenuOpen(false)
    setActiveMobileSubmenu(null)
    mobileMenuTriggerRef.current?.focus()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface-1/95 backdrop-blur supports-[backdrop-filter]:bg-surface-1/80">
      <div className="mx-auto flex h-16 max-w-[1700px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/home" className="group flex items-center gap-3">
          <span className="relative flex size-10 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-primary/20"
            />
            <Moon aria-hidden="true" className="size-5" />
          </span>
          <span className="hidden sm:block">
            <span className="block font-display text-sm font-bold tracking-[0.08em] text-foreground uppercase">
              MoonWitness OS
            </span>
            <span className="block font-mono text-[0.5625rem] tracking-[0.16em] text-primary/70 uppercase">
              Global Divine Observatory
            </span>
          </span>
        </Link>

        <MissionNavigation />

        <div className="flex items-center gap-2 sm:gap-3">
          <Chip tone="success" dot className="hidden md:inline-flex">
            Mission Online
          </Chip>
          <BinaIndicator level={0.7} className="hidden lg:flex" />
          <div className="hidden md:block">
            <GlobalSearchModal />
          </div>
          <NotificationBell />
          <div className="relative flex items-center rounded-md border border-border bg-card px-2 py-1.5">
            <NavbarProfileMenu
              userProfile={userProfile}
              profileDropdownOpen={profileDropdownOpen}
              setProfileDropdownOpen={setProfileDropdownOpen}
              commandCenterUrl={commandCenterUrl}
              onLogout={handleLogout}
            />
          </div>
          <MobileMenuTrigger
            mobileMenuOpen={mobileMenuOpen}
            onToggle={() => setMobileMenuOpen((isOpen) => !isOpen)}
            triggerRef={mobileMenuTriggerRef}
          />
        </div>
      </div>

      <MobileNavigation
        navLinks={navLinks}
        pathname={pathname}
        activeMobileSubmenu={activeMobileSubmenu}
        setActiveMobileSubmenu={setActiveMobileSubmenu}
        onNavClick={handleNavClick}
        onKeyDown={handleMobileEscape}
      />
    </header>
  )
}
