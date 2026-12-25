'use client'

import { useTransition } from 'react'
import { setLocaleAction } from '@/app/actions'
import type { Locale } from '@/lib/i18n'

export function LocaleSwitch({ locale }: { locale: Locale }) {
  const [pending, start] = useTransition()
  const option = (value: Locale, label: string) => (
    <button
      type="button"
      disabled={pending || locale === value}
      onClick={() => start(() => setLocaleAction(value))}
      className={`rounded-md px-2.5 py-2 text-[11px] font-bold transition ${
        locale === value ? 'bg-electric text-white' : 'text-ink-muted hover:bg-panel-soft hover:text-ink'
      }`}
      aria-pressed={locale === value}
    >
      {label}
    </button>
  )
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-line bg-night/60 p-0.5" dir="ltr">
      {option('ar', 'AR')}
      {option('en', 'EN')}
    </div>
  )
}
