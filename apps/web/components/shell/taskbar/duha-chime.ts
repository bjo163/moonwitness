"use client"

/**
 * The chime that marks the Duha window.
 *
 * The chime is a short two-tone cue. Afdhal plays the higher pair.
 */
export function playDuhaChime(isAfdhal: boolean) {
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return

    const ctx = new AudioContextClass()

    const playTone = (first: number, second: number, startTime: number) => {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.connect(gain)
      gain.connect(ctx.destination)

      oscillator.type = "sine"
      oscillator.frequency.setValueAtTime(first, startTime)
      oscillator.frequency.exponentialRampToValueAtTime(second, startTime + 1.2)

      gain.gain.setValueAtTime(0, startTime)
      gain.gain.linearRampToValueAtTime(1, startTime + 0.05)
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 1.2)

      oscillator.start(startTime)
      oscillator.stop(startTime + 1.2)
    }

    if (isAfdhal) {
      playTone(880, 440, ctx.currentTime)
      playTone(1046.5, 523.25, ctx.currentTime + 0.4)
    } else {
      playTone(523.25, 261.63, ctx.currentTime)
      playTone(659.25, 329.63, ctx.currentTime + 0.4)
    }
  } catch {
    /* the chime is a courtesy, so a blocked audio context is not an error */
  }
}
