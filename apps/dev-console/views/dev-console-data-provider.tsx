"use client"

import { DevConsoleProvider } from "./dev-console-provider"
import { useDevConsole } from "./use-dev-console"

/**
 * Load the console snapshot once and share it with every view.
 *
 * The provider is mounted in the root layout, so switching views does not
 * trigger another round of requests.
 */
export function DevConsoleDataProvider({ children }: { children: React.ReactNode }) {
  const data = useDevConsole()
  return <DevConsoleProvider value={data}>{children}</DevConsoleProvider>
}
