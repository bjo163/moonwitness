"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type {
  DevState,
  Fleet,
  FleetLineage,
  RegistryStats,
} from "./dev-console.types"

const REFRESH_INTERVAL_MS = 5000

export type DevConsoleData = {
  state: DevState | null
  fleet: Fleet | null
  lineage: FleetLineage | null
  registry: RegistryStats | null
  brief: string | null
  error: string | null
  loading: boolean
  refreshedAt: string | null
  refresh: () => void
}

async function readJson<T>(url: string): Promise<T | null> {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) return null
  const type = response.headers.get("content-type") ?? ""
  if (!type.includes("application/json")) return null
  return (await response.json()) as T
}

/**
 * Load the console data and keep it fresh.
 *
 * The fleet and the development state are read on the same schedule, so a
 * task closed in the command line interface appears without a manual reload.
 */
export function useDevConsole(): DevConsoleData {
  const [state, setState] = useState<DevState | null>(null)
  const [fleet, setFleet] = useState<Fleet | null>(null)
  const [lineage, setLineage] = useState<FleetLineage | null>(null)
  const [registry, setRegistry] = useState<RegistryStats | null>(null)
  const [brief, setBrief] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [nextState, nextFleet, nextLineage, nextRegistry] = await Promise.all([
        readJson<DevState>("/api/state"),
        readJson<Fleet>("/api/fleet"),
        readJson<FleetLineage>("/api/fleet/graph"),
        readJson<RegistryStats>("/api/registry"),
      ])

      if (!nextState && !nextFleet) {
        setError(
          "The fleet state server is unreachable. Start it with `bun run fleet:dev`.",
        )
        return
      }

      setState(nextState)
      setFleet(nextFleet)
      setLineage(nextLineage)
      setRegistry(nextRegistry)
      setError(null)
      setRefreshedAt(new Date().toISOString())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "the console data could not be read")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const timer = setInterval(() => void load(), REFRESH_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [load])

  useEffect(() => {
    let cancelled = false
    void fetch("/api/brief", { cache: "no-store" })
      .then((response) => (response.ok ? response.text() : null))
      .then((text) => {
        if (!cancelled && text) setBrief(text)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [state])

  const refresh = useCallback(() => {
    setLoading(true)
    void load()
  }, [load])

  return useMemo(
    () => ({ state, fleet, lineage, registry, brief, error, loading, refreshedAt, refresh }),
    [state, fleet, lineage, registry, brief, error, loading, refreshedAt, refresh],
  )
}
