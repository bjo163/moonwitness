"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useGlobalAudio } from "@workspace/state"
import { TaskbarAudioPlayer } from "./taskbar/taskbar-audio-player"
import { TaskbarClock } from "./taskbar/taskbar-clock"
import { TaskbarStatusStrip } from "./taskbar/taskbar-status-strip"
import { TaskbarSystemStatus } from "./taskbar/taskbar-system-status"
import { useStatusReadings } from "./taskbar/use-status-readings"

/**
 * Track whether the component has mounted on the client.
 */
function useMountedState(): boolean {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  return mounted
}

/**
 * The global console chrome.
 *
 * A fixed command rail carries the live controls, and the status strip closes
 * the page with the platform readings.
 */
export function Taskbar() {
  const pathname = usePathname()
  const {
    isPlaying,
    currentSurah,
    togglePlay,
    playbackRate,
    setPlaybackRate,
    isLooping,
    toggleLoop,
  } = useGlobalAudio()
  const mounted = useMountedState()
  const readings = useStatusReadings()

  // Hide the global chrome on dedicated system portals.
  if (
    pathname?.startsWith("/command-center") ||
    pathname?.startsWith("/auth")
  ) {
    return null
  }

  if (!mounted) return null

  return (
    <>
      <div className="fixed right-0 bottom-0 left-0 z-[50] border-t border-border bg-surface-1 select-none">
        <div className="flex h-11 items-center justify-between gap-1 px-2 text-xs tracking-wide sm:gap-2 sm:px-6">
          <TaskbarSystemStatus
            activeConnections={readings.activeConnections}
            lunarInfo={readings.lunarInfo}
            sunInfo={readings.sunInfo}
            onPlayDuhaChime={readings.playDuhaChime}
          />
          <TaskbarClock time={readings.timeStr} />
          <TaskbarAudioPlayer
            currentSurah={currentSurah}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            isLooping={isLooping}
            onTogglePlay={togglePlay}
            onToggleLoop={toggleLoop}
            onSetPlaybackRate={setPlaybackRate}
          />
        </div>
      </div>

      <TaskbarStatusStrip
        activeConnections={readings.activeConnections}
        lunarInfo={readings.lunarInfo}
        sunInfo={readings.sunInfo}
        timeStr={readings.timeStr}
      />
    </>
  )
}
