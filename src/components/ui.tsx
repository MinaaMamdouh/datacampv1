import Link from 'next/link'
import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-ink-muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = 'default',
}: {
  label: string
  value: ReactNode
  hint?: string
  icon?: ReactNode
  tone?: 'default' | 'ember' | 'electric'
}) {
  const toneClass =
    tone === 'ember' ? 'text-ember' : tone === 'electric' ? 'text-electric' : 'text-ink'
  const tileClass =
    tone === 'ember'
      ? 'border-ember/30 bg-ember-soft'
      : tone === 'electric'
        ? 'border-electric/30 bg-electric-soft'
        : 'border-line bg-panel-soft'

  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink-muted">{label}</p>
          <p className={`mt-2 font-display text-3xl font-bold ${toneClass}`}>{value}</p>
          {hint ? <p className="mt-1 text-xs text-ink-dim">{hint}</p> : null}
        </div>
        {icon ? (
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-lg ${tileClass}`}>{icon}</span>
        ) : null}
      </div>
    </div>
  )
}

export function Badge({
  children,
  tone = 'muted',
}: {
  children: ReactNode
  tone?: 'muted' | 'success' | 'warning' | 'danger' | 'electric' | 'ember'
}) {
  const tones: Record<string, string> = {
    muted: 'border-line bg-panel-soft text-ink-muted',
    success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    danger: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    electric: 'border-electric/40 bg-electric-soft text-electric',
    ember: 'border-ember/40 bg-ember-soft text-ember',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Alert({ kind, children }: { kind: 'error' | 'success' | 'info'; children: ReactNode }) {
  const styles = {
    error: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
    success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    info: 'border-electric/40 bg-electric-soft text-ice',
  }[kind]
  return <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${styles}`}>{children}</div>
}

export function EmptyState({
  pose,
  title,
  body,
  action,
}: {
  pose: ReactNode
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-8 text-center">
      {pose}
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-ink-muted">{body}</p>
      {action}
    </div>
  )
}

export function ProgressBar({ percent, tone = 'electric' }: { percent: number; tone?: 'electric' | 'ember' | 'success' }) {
  const fill = tone === 'ember' ? 'bg-ember' : tone === 'success' ? 'bg-emerald-400' : 'bg-electric'
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line-soft">
      <div className={`h-full rounded-full ${fill}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </div>
  )
}

export function ProgressRing({
  percent,
  size = 148,
  stroke = 12,
  barColor = '#FF7A00',
  trackColor = 'rgba(255,255,255,0.14)',
  children,
}: {
  percent: number
  size?: number
  stroke?: number
  barColor?: string
  trackColor?: string
  children?: ReactNode
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, percent))
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={barColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function TrackLink({ href, className = '', children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={`transition hover:text-electric ${className}`}>
      {children}
    </Link>
  )
}
