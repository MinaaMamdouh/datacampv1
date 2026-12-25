// ---------------------------------------------------------------------------
// Card tiers: the ladder and the look of each tier.
//
// Kept free of database and Node imports on purpose, because the card is drawn
// in the browser and needs exactly these values.
// ---------------------------------------------------------------------------

export type TierKey = 'bronze' | 'silver' | 'gold' | 'diamond' | 'black'

export const TIERS: { key: TierKey; min: number }[] = [
  { key: 'bronze', min: 0 },
  { key: 'silver', min: 150 },
  { key: 'gold', min: 400 },
  { key: 'diamond', min: 700 },
  { key: 'black', min: 1000 },
]

/** The look of each tier: one component, five finishes. */
export const TIER_STYLE: Record<
  TierKey,
  {
    from: string
    to: string
    accent: string
    accent2: string
    ink: string
    muted: string
    border: string
    sheen: number
    glow: string
  }
> = {
  bronze: {
    from: '#3B2517',
    to: '#6B4327',
    accent: '#E7A96B',
    accent2: '#C07A3E',
    ink: '#FFF4E8',
    muted: '#D6B096',
    border: 'rgba(231,169,107,0.45)',
    sheen: 0.16,
    glow: 'rgba(192,122,62,0.35)',
  },
  silver: {
    from: '#232A33',
    to: '#4C5561',
    accent: '#DEE6F0',
    accent2: '#9BA7B5',
    ink: '#F7FAFD',
    muted: '#BAC5D3',
    border: 'rgba(222,230,240,0.42)',
    sheen: 0.2,
    glow: 'rgba(155,167,181,0.30)',
  },
  gold: {
    from: '#33260C',
    to: '#7B5815',
    accent: '#FFD37A',
    accent2: '#D9A23A',
    ink: '#FFF9EC',
    muted: '#E4CA9A',
    border: 'rgba(255,211,122,0.5)',
    sheen: 0.24,
    glow: 'rgba(217,162,58,0.38)',
  },
  diamond: {
    from: '#0D2337',
    to: '#204A6E',
    accent: '#A9EAFF',
    accent2: '#5FC7E8',
    ink: '#F2FBFF',
    muted: '#AACCE1',
    border: 'rgba(169,234,255,0.46)',
    sheen: 0.22,
    glow: 'rgba(95,199,232,0.35)',
  },
  black: {
    from: '#04060A',
    to: '#161B23',
    accent: '#F3F6FA',
    accent2: '#FFC285',
    ink: '#FFFFFF',
    muted: '#9AA3B2',
    border: 'rgba(255,194,133,0.55)',
    sheen: 0.12,
    glow: 'rgba(255,122,0,0.28)',
  },
}

/**
 * The tier, from the total points the app computes and nothing else. There is
 * no rank condition: two people with the same points always wear the same
 * card, and the ladder is set high on purpose, so the top card has to be
 * earned across certificates, contributions and referrals together.
 */
export function tierFor(points: number): TierKey {
  if (points >= 1000) return 'black'
  if (points >= 700) return 'diamond'
  if (points >= 400) return 'gold'
  if (points >= 150) return 'silver'
  return 'bronze'
}

export function nextTierFor(tier: TierKey, points: number): { key: TierKey; points: number } | null {
  const index = TIERS.findIndex((row) => row.key === tier)
  const next = TIERS[index + 1]
  if (!next) return null
  return { key: next.key, points: Math.max(0, next.min - points) }
}
