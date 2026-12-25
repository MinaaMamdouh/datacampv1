'use client'

import { ZonoSoundTrigger } from '@/components/ZonoSound'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { POSES } from '@/lib/brand'
import { translator, type Locale } from '@/lib/i18n'

const COLORS = ['#3B82F6', '#FF7A00', '#E6EEF5', '#22D3EE', '#A78BFA']

export function Celebration({
  name,
  points,
  line,
  locale = 'ar',
}: {
  name: string
  points: number
  line?: string
  locale?: Locale
}) {
  const [open, setOpen] = useState(true)
  const t = translator(locale)

  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 2.4 + Math.random() * 1.8,
        drift: (Math.random() - 0.5) * 160,
        color: COLORS[index % COLORS.length],
        round: Math.random() > 0.5,
      })),
    [],
  )

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-night/80 p-4 backdrop-blur-sm">
      <ZonoSoundTrigger moment="certificate" />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {pieces.map((piece) => (
          <span
            key={piece.id}
            className="absolute top-0 block h-2 w-1.5 animate-confetti"
            style={{
              left: `${piece.left}%`,
              background: piece.color,
              borderRadius: piece.round ? '999px' : '2px',
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              ['--drift' as string]: `${piece.drift}px`,
            }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-md animate-pop-in rounded-3xl border border-line bg-panel p-6 text-center shadow-lift sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={POSES.winner} alt="Zono celebrating" className="mx-auto -mt-24 h-52 w-auto drop-shadow-2xl" />

        <h2 className="mt-2 font-display text-2xl font-bold text-ink">{t('cel.title', { name })}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('cel.body', { points })}</p>
        {line ? <p className="mt-2 text-xs leading-relaxed text-ink-dim">{line}</p> : null}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link href="/dashboard" className="btn-primary flex-1" onClick={() => setOpen(false)}>
            {t('cel.see')}
          </Link>
          <button type="button" className="btn-ghost flex-1" onClick={() => setOpen(false)}>
            {t('cel.close')}
          </button>
        </div>
      </div>
    </div>
  )
}
