'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { SOUND_EVENT, SOUND_SEEN_KEY, SOUND_STORAGE_KEY, zonoFile, type ZonoMoment } from '@/lib/sound'

/**
 * Optional sound layer for Zono's voice.
 *
 * Off until the person turns it on. That first tap is the gesture browsers
 * require, and it plays the welcome line. After that, one short line plays per
 * moment, never two at once, and the same control silences everything. There is
 * no music and no ambient bed. The choice is remembered in localStorage.
 */
export function ZonoSound({ gender, locale: localeProp }: { gender?: string | null; locale?: 'ar' | 'en' }) {
  const [on, setOn] = useState(false)
  const pathname = usePathname()
  const current = useRef<HTMLAudioElement | null>(null)
  const playedWelcome = useRef(false)
  const locale = localeProp ?? (typeof document === 'undefined' ? 'ar' : document.documentElement.lang || 'ar')

  useEffect(() => {
    setOn(window.localStorage.getItem(SOUND_STORAGE_KEY) === 'on')
  }, [])

  const stop = useCallback(() => {
    if (current.current) {
      current.current.pause()
      current.current.currentTime = 0
      current.current = null
    }
  }, [])

  const play = useCallback(
    (moment: ZonoMoment) => {
      stop()
      const audio = new Audio(zonoFile(moment, locale, gender))
      current.current = audio
      audio.volume = 0.9
      void audio.play().catch(() => {})
    },
    [gender, locale, stop],
  )

  const welcome = useCallback(() => {
    const seen = window.localStorage.getItem(SOUND_SEEN_KEY) === '1'
    play(seen ? 'welcome-back' : 'welcome-new')
    window.localStorage.setItem(SOUND_SEEN_KEY, '1')
  }, [play])

  const enable = useCallback(() => {
    window.localStorage.setItem(SOUND_STORAGE_KEY, 'on')
    setOn(true)
    welcome()
  }, [welcome])

  const disable = useCallback(() => {
    window.localStorage.setItem(SOUND_STORAGE_KEY, 'off')
    setOn(false)
    stop()
  }, [stop])

  useEffect(() => {
    if (!on || pathname !== '/dashboard' || playedWelcome.current) return
    playedWelcome.current = true
    welcome()
  }, [on, pathname, welcome])

  useEffect(() => {
    const handler = (event: Event) => {
      if (window.localStorage.getItem(SOUND_STORAGE_KEY) !== 'on') return
      const moment = (event as CustomEvent<{ moment: ZonoMoment }>).detail?.moment
      if (moment) play(moment)
    }
    window.addEventListener(SOUND_EVENT, handler)
    return () => window.removeEventListener(SOUND_EVENT, handler)
  }, [play])

  useEffect(() => () => stop(), [stop])

  const isEn = locale === 'en'
  return (
    <button
      type="button"
      onClick={() => (on ? disable() : enable())}
      aria-pressed={on}
      aria-label={isEn ? (on ? 'Turn Zono voice off' : 'Turn Zono voice on') : on ? 'اقفل صوت زونو' : 'شغّل صوت زونو'}
      title={isEn ? (on ? 'Zono voice on, tap to silence' : 'Zono voice off, tap to hear him') : on ? 'صوت زونو شغال، دوس لتقفله' : 'صوت زونو مقفول، دوس تسمعه'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-xs font-semibold transition ${
        on ? 'border-electric/60 bg-electric/10 text-electric' : 'border-line text-ink-muted hover:text-ink'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 9v6h3l4 3V6L7 9H4Z" strokeLinejoin="round" />
        {on ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
            <path d="M18 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
          </>
        ) : (
          <path d="M16 9.5l5 5m0-5-5 5" strokeLinecap="round" />
        )}
      </svg>
      <span className="lg:hidden 2xl:inline">{isEn ? 'Voice' : 'الصوت'}</span>
    </button>
  )
}

/** Fires a Zono line for a moment. Silent unless the person turned sound on. */
export function ZonoSoundTrigger({ moment }: { moment: ZonoMoment }) {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: { moment } }))
  }, [moment])
  return null
}
