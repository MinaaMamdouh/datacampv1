'use client'

import { useEffect, useState } from 'react'
import { setThemeAction } from '@/app/actions'

/**
 * Light / dark switch. It is in the root layout, so it is on every screen,
 * including join and login before anyone has an account.
 *
 * The server reads the same cookie and sets data-theme on <html> before the
 * page paints, so there is no flash on load. The cookie keeps the choice for a
 * year, on this device.
 */
export function ThemeSwitch({
  initial,
  ar,
  signedIn,
  variant = 'fixed',
}: {
  initial: 'dark' | 'light'
  ar: boolean
  signedIn: boolean
  /** "fixed" floats over the auth screens; "inline" sits in the navbar. */
  variant?: 'fixed' | 'inline'
}) {
  const [theme, setTheme] = useState<'dark' | 'light'>(initial)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    document.cookie = `tz_theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`
    // Signed in: keep it on the record too, so it follows the person to a new
    // device. Visitors just keep the cookie.
    if (signedIn) void setThemeAction(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={ar ? (theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الغامق') : theme === 'dark' ? 'Light mode' : 'Dark mode'}
      title={ar ? (theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الغامق') : theme === 'dark' ? 'Light mode' : 'Dark mode'}
      className={
        variant === 'inline'
          ? 'grid h-9 w-9 place-items-center rounded-lg border border-line bg-night/60 text-ink-muted transition hover:border-electric/60 hover:text-ink'
          : 'fixed bottom-4 start-4 z-50 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-3 text-xs font-semibold text-ink shadow-card transition hover:border-electric/60'
      }
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {variant === 'fixed' ? (
        <span>{theme === 'dark' ? (ar ? 'فاتح' : 'Light') : ar ? 'غامق' : 'Dark'}</span>
      ) : null}
    </button>
  )
}
