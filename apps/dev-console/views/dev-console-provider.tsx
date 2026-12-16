"use client"

import { createContext, useContext } from "react"
import type { DevConsoleData } from "./use-dev-console"

/**
 * The console snapshot, shared by every view.
 *
 * The views all read the same state, so it is fetched once and shared rather
 * than requested again on every navigation.
 */
const DevConsoleContext = createContext<DevConsoleData | null>(null)

export function DevConsoleProvider({
  value,
  children,
}: {
  value: DevConsoleData
  children: React.ReactNode
}) {
  return <DevConsoleContext.Provider value={value}>{children}</DevConsoleContext.Provider>
}

/**
 * Read the shared console snapshot.
 */
export function useDevConsoleContext(): DevConsoleData {
  const value = useContext(DevConsoleContext)
  if (!value) {
    throw new Error("useDevConsoleContext must be used inside DevConsoleProvider")
  }
  return value
}
