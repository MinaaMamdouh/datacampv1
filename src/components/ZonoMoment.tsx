import type { ReactNode } from 'react'
import { Zono } from './Zono'
import type { PoseName } from '@/lib/brand'
import { translator, type Locale } from '@/lib/i18n'

/**
 * One Zono moment: the companion next to one short line.
 * Used once per screen so he feels present without crowding the page.
 */
export function ZonoMoment({
  line,
  pose = 'thumbsUp',
  className = '',
  size = 'sm',
  locale = 'ar',
}: {
  line: ReactNode
  pose?: PoseName
  className?: string
  size?: 'sm' | 'md'
  locale?: Locale
}) {
  const image = size === 'md' ? 'h-24' : 'h-16'
  const t = translator(locale)
  return (
    <div className={`flex items-center gap-3 rounded-2xl border border-line-soft bg-night/40 px-3.5 py-2.5 ${className}`}>
      <span className={`relative grid shrink-0 place-items-center ${size === 'md' ? 'h-24 w-16' : 'h-16 w-12'}`}>
        <span className="absolute inset-x-0 bottom-1 h-6 rounded-full bg-ember/20 blur-lg" aria-hidden="true" />
        <Zono pose={pose} locale={locale} className={`relative ${image} w-auto max-w-full object-contain`} />
      </span>
      <p className="text-sm leading-relaxed text-ink-muted">
        <span className="me-1 font-display font-bold text-ember">{t('zono.label')}</span>
        {line}
      </p>
    </div>
  )
}
