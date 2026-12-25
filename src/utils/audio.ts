let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.12,
  delay = 0
) {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playClueRevealSound(enabled: boolean) {
  if (!enabled) return
  playTone(523.25, 0.14, 'triangle', 0.11, 0)
  playTone(659.25, 0.2, 'triangle', 0.11, 0.09)
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return
  playTone(523.25, 0.12, 'triangle', 0.14, 0)
  playTone(659.25, 0.12, 'triangle', 0.14, 0.1)
  playTone(783.99, 0.14, 'triangle', 0.14, 0.2)
  playTone(1046.5, 0.32, 'triangle', 0.16, 0.3)
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return
  playTone(220, 0.18, 'sawtooth', 0.08, 0)
  playTone(185, 0.25, 'sawtooth', 0.08, 0.14)
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return
  playTone(440, 0.06, 'sine', 0.06, 0)
}

export function speakVietnamese(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'vi-VN'
    utterance.rate = 1.0
    utterance.pitch = 1.02

    const voices = window.speechSynthesis.getVoices()
    const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'))
    if (viVoice) {
      utterance.voice = viVoice
    }
    window.speechSynthesis.speak(utterance)
  } catch {
    // Ignore speech synthesis failures on unsupported browsers
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore
    }
  }
}
