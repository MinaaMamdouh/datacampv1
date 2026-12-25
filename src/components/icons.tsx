// Small inline icon set (stroke icons, no emoji fonts needed).
import type { SVGProps } from 'react'

function base(props: SVGProps<SVGSVGElement>) {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...props,
  }
}

export function IconCap(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z" />
      <path d="M6.5 11.4V16c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4.6" />
    </svg>
  )
}

export function IconChart(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="M8 16v-4" />
      <path d="M12.5 16V8.5" />
      <path d="M17 16v-6" />
    </svg>
  )
}

export function IconTrophy(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M8 4h8v4a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5H5.5v1.5A3.5 3.5 0 0 0 9 10" />
      <path d="M16 5h2.5v1.5A3.5 3.5 0 0 1 15 10" />
      <path d="M12 12v4" />
      <path d="M8.5 20h7" />
      <path d="M10 20c0-2 .8-3.2 2-4 1.2.8 2 2 2 4" />
    </svg>
  )
}

export function IconUsers(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6S14 16 14.6 19" />
      <path d="M16 5.6a3 3 0 0 1 0 5.8" />
      <path d="M17.5 14.6c1.9.5 3.2 2 3.6 4.4" />
    </svg>
  )
}

export function IconClock(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.4l3 1.8" />
    </svg>
  )
}

export function IconFlag(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M6 20V5" />
      <path d="M6 5.5h9.5l-1.6 3.4 1.6 3.4H6" />
    </svg>
  )
}

export function IconHandshake(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M3 12.5 6.5 9l3 2.5 2-1.5 2 1.5 3-2.5L20 12.5" />
      <path d="M8 15.5 12 19l4-3.5" />
    </svg>
  )
}

export function IconStar(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 4.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 10l5.2-.7L12 4.5Z" />
    </svg>
  )
}

export function IconLink(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M10.5 13.5 13.5 10.5" />
      <path d="M9 15l-1.2 1.2a2.8 2.8 0 0 1-4-4L6 10" />
      <path d="M15 9l1.2-1.2a2.8 2.8 0 0 1 4 4L18 14" />
    </svg>
  )
}

export function IconCheck(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  )
}

export function IconSpark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.5 6.5l2.6 2.6M14.9 14.9l2.6 2.6M17.5 6.5l-2.6 2.6M9.1 14.9l-2.6 2.6" />
    </svg>
  )
}

export function IconArrowLeft(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base(props)}>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </svg>
  )
}

export function Medal({ rank }: { rank: number }) {
  if (rank > 3) return <span className="text-sm font-bold text-ink-muted">#{rank}</span>
  const styles = [
    'border-amber-400/50 bg-amber-400/15 text-amber-300',
    'border-slate-300/40 bg-slate-300/10 text-slate-200',
    'border-orange-400/40 bg-orange-400/10 text-orange-300',
  ][rank - 1]
  return (
    <span className={`grid h-7 w-7 place-items-center rounded-full border text-xs font-bold ${styles}`}>
      {rank}
    </span>
  )
}
