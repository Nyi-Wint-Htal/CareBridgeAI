/**
 * Tiny, optional UI sounds synthesised with Web Audio (no audio files).
 * Callers must pass `enabled`; sound is off by default and only plays after
 * the user opts in from Settings.
 */
export type SoundKind = 'tap' | 'success' | 'pop' | 'remove'

const PATTERNS: Record<SoundKind, number[]> = {
  tap: [740],
  pop: [660, 880],
  success: [523.25, 659.25, 783.99],
  remove: [520, 390],
}

let ctx: AudioContext | null = null

export function playSound(kind: SoundKind, enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx ??= new AC()
    const audio = ctx
    if (audio.state === 'suspended') void audio.resume()
    PATTERNS[kind].forEach((freq, i) => {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const t = audio.currentTime + i * 0.085
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
      osc.connect(gain).connect(audio.destination)
      osc.start(t)
      osc.stop(t + 0.22)
    })
  } catch {
    /* Sound is decorative; ignore failures. */
  }
}
