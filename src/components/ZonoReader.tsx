'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Reads a tip aloud.
 *
 * If a recorded reading of the tip exists it plays that, in Zono's own voice.
 * When no recording exists the device's speech engine is used instead, so the
 * control always works: nothing to install, nothing to pay for.
 *
 * Nothing plays until the person taps Listen, the same button stops it, and
 * leaving the page stops it too.
 */
export function ZonoReader({
  text,
  locale,
  audioSrc,
  compact = false,
}: {
  text: string
  locale: string
  /** Recorded reading in Zono's voice, when one has been generated. */
  audioSrc?: string
  compact?: boolean
}) {
  const [speaking, setSpeaking] = useState(false)
  const [voiceNote, setVoiceNote] = useState<string | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const ar = locale !== 'en'
  const lang = ar ? 'ar-EG' : 'en-US'

  const stop = useCallback(() => {
    if (audio.current) {
      audio.current.pause()
      audio.current.currentTime = 0
      audio.current = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  const speakWithDevice = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceNote(ar ? 'جهازك مش بيدعم القراءة الصوتية.' : 'This device does not support reading aloud.')
      setSpeaking(false)
      return
    }
    const voices = window.speechSynthesis.getVoices()
    const wanted = ar ? ['ar-EG', 'ar-SA', 'ar'] : ['en-US', 'en-GB', 'en']
    let voice = null
    for (const code of wanted) {
      const match = voices.find((item) => item.lang?.toLowerCase().startsWith(code.toLowerCase()))
      if (match) {
        voice = match
        break
      }
    }
    if (!voice && voices.length === 0) {
      setVoiceNote(ar ? 'جهازك مش بيدعم القراءة الصوتية.' : 'This device does not support reading aloud.')
      setSpeaking(false)
      return
    }
    setVoiceNote(
      voice
        ? null
        : ar
          ? 'مفيش صوت عربي متاح على الجهاز، فهيتقرا بالصوت الافتراضي.'
          : 'No voice for this language is installed, so it reads with the default voice.',
    )
    window.speechSynthesis.cancel()
    const next = new SpeechSynthesisUtterance(text.replace(/\s+/g, ' ').trim())
    next.lang = voice?.lang || lang
    next.rate = 0.95
    next.onend = () => setSpeaking(false)
    next.onerror = () => setSpeaking(false)
    try {
      if (voice) next.voice = voice
    } catch {
      // Some browsers expose voice objects that cannot be assigned; lang is enough.
    }
    setSpeaking(true)
    window.speechSynthesis.speak(next)
  }, [ar, lang, text])

  const start = useCallback(() => {
    stop()
    setVoiceNote(null)
    if (!audioSrc) {
      speakWithDevice()
      return
    }
    const element = new Audio(audioSrc)
    audio.current = element
    element.onended = () => setSpeaking(false)
    element.onerror = () => {
      audio.current = null
      speakWithDevice()
    }
    setSpeaking(true)
    void element.play().catch(() => {
      audio.current = null
      speakWithDevice()
    })
  }, [audioSrc, speakWithDevice, stop])

  // Stop when the person leaves the page or the tip changes.
  useEffect(() => stop, [stop, text, audioSrc])

  return (
    <div className={compact ? '' : 'mt-4'}>
      <button
        type="button"
        onClick={speaking ? stop : start}
        aria-pressed={speaking}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
          speaking ? 'border-electric/60 bg-electric/10 text-electric' : 'border-line text-ink-muted hover:text-ink'
        }`}
      >
        {speaking ? (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 9v6h3l4 3V6L7 9H4Z" strokeLinejoin="round" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
            <path d="M18 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
          </svg>
        )}
        {speaking ? (ar ? 'اقفل' : 'Stop') : ar ? 'اسمع النصيحة' : 'Listen'}
      </button>
      {voiceNote && <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink-muted">{voiceNote}</p>}
    </div>
  )
}
