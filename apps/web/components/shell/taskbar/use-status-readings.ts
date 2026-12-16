"use client"

import { useEffect, useRef, useState } from "react"
import { calculateLunarPhase, getSunInfo, type LunarPhaseInfo, type SunInfo } from "@moon/client"
import { safeGetStorage, safeSetStorage } from "@workspace/hooks"
import { playDuhaChime } from "./duha-chime"

/**
 * The live readings the status strip reports.
 *
 * The readings are gathered here so the shell component stays a layout
 * concern rather than a data concern.
 */
export type StatusReadings = {
  timeStr: string
  lunarInfo: LunarPhaseInfo | null
  sunInfo: SunInfo | null
  activeConnections: number
  playDuhaChime: (isAfdhal: boolean) => void
}

const ACTIVE_CONNECTIONS = 48

export function useStatusReadings(): StatusReadings {
  const [timeStr, setTimeStr] = useState("")
  const [lunarInfo, setLunarInfo] = useState<LunarPhaseInfo | null>(null)
  const [sunInfo, setSunInfo] = useState<SunInfo | null>(null)
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null)
  const prevDuhaStatus = useRef<string | null>(null)

  useEffect(() => {
    const cached = safeGetStorage("mw_last_location")
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as { lat: number; lng: number }
        setUserCoords(parsed)
      } catch {
        /* a malformed cache entry is simply ignored */
      }
    } else if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = { lat: position.coords.latitude, lng: position.coords.longitude }
          setUserCoords(next)
          safeSetStorage("mw_last_location", JSON.stringify(next))
        },
        () => {
          /* the readings fall back to a default location */
        },
        { timeout: 5000 }
      )
    }
  }, [])

  useEffect(() => {
    if (!userCoords) return
    let cancelled = false

    const read = async () => {
      try {
        const phase = calculateLunarPhase(new Date(), "en")
        const sun = getSunInfo(new Date(), userCoords.lat, userCoords.lng)
        if (cancelled) return
        setLunarInfo(phase)
        setSunInfo(sun)

        const isAfdhal = sun.duhaStatus === "AFDHAL"
        const isActive = sun.duhaStatus === "ACTIVE"
        if (prevDuhaStatus.current !== sun.duhaStatus && (isAfdhal || isActive)) {
          playDuhaChime(isAfdhal)
        }
        prevDuhaStatus.current = sun.duhaStatus
      } catch {
        /* the strip reports the last known reading instead */
      }
    }

    void read()
    const timer = setInterval(() => void read(), 60000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [userCoords])

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTimeStr(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      )
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return {
    timeStr,
    lunarInfo,
    sunInfo,
    activeConnections: ACTIVE_CONNECTIONS,
    playDuhaChime,
  }
}
