// ---------------------------------------------------------------------------
// The share card: one image a member can post, generated from their own record.
//
// The layout is the same at every size and for every variant. Only the headline
// line, the pill and the facts change, so a card always looks like the same
// object whether it says "I got into DataCamp", "I got a DataCamp scholarship"
// or names a finished course.
//
// Two sizes, both rendered by the same component:
//   link  1200x630   what a shared link previews as (also the og:image)
//   post  1080x1350  what a member saves and posts
//
// Everything here is flexbox: next/og draws with Satori, which has no grid.
// ---------------------------------------------------------------------------

import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const PROGRAM = 'TechZone SkillUp'

export const CARD_SIZES = {
  link: { width: 1200, height: 630 },
  post: { width: 1080, height: 1350 },
} as const

export type CardFormat = keyof typeof CARD_SIZES
export type CardVariant = 'accepted' | 'scholarship' | 'certificate' | 'weekly'

export const CARD_VARIANTS: CardVariant[] = ['accepted', 'scholarship', 'certificate', 'weekly']

export function isCardFormat(value: string): value is CardFormat {
  return value === 'link' || value === 'post'
}

export function isCardVariant(value: string): value is CardVariant {
  return CARD_VARIANTS.includes(value as CardVariant)
}

const NAVY = '#0D1B2A'
const ORANGE = '#FF7A00'
const WHITE = '#FFFFFF'
const MUTED = 'rgba(230,238,245,0.60)'
const RULE = 'rgba(230,238,245,0.18)'
const PARTNER_TEXT = 'rgba(230,238,245,0.62)'
const LABEL = '#6B7C93'
const HAIRLINE = '#E6EEF5'

const ARABIC = /[\u0600-\u06FF]/

export function hasArabic(value: string): boolean {
  return ARABIC.test(value)
}

/** 25 December 2026, spelled out so the same string appears everywhere. */
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export function cardDate(date: Date): string {
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

/* ---------------------------- assets ---------------------------- */

function toDataUri(bytes: ArrayBuffer, mime: string): string {
  return `data:${mime};base64,${Buffer.from(bytes).toString('base64')}`
}

/**
 * Reads a public/ file. On a deployed build the files under public are not
 * always traced into the function, so a read that fails falls back to fetching
 * the same path from the site itself.
 */
async function publicFile(relative: string, origin: string): Promise<ArrayBuffer> {
  try {
    const bytes = await readFile(path.join(process.cwd(), 'public', relative))
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
  } catch {
    const response = await fetch(new URL(`/${relative}`, origin))
    if (!response.ok) throw new Error(`card asset ${relative}: ${response.status}`)
    return response.arrayBuffer()
  }
}

type CardAssets = {
  fonts: { name: string; data: ArrayBuffer; weight: 500 | 600 | 700; style: 'normal' }[]
  techzone: string
  datacamp: string
}

async function loadAssets(origin: string): Promise<CardAssets> {
  const [medium, semiBold, bold, plexArabic, techzone, datacamp] = await Promise.all([
    publicFile('fonts/Poppins-Medium.ttf', origin),
    publicFile('fonts/Poppins-SemiBold.ttf', origin),
    publicFile('fonts/Poppins-Bold.ttf', origin),
    publicFile('fonts/IBMPlexSansArabic-SemiBold.ttf', origin),
    publicFile('brand/techzone-logo-white.png', origin),
    publicFile('brand/datacamp-logo.jpg', origin),
  ])

  return {
    // The Latin face carries the card. The Arabic face is here for the member
    // name only: records created before the Latin-only rule still hold Arabic
    // names, and Satori draws a glyph it has no font for as an empty box.
    fonts: [
      { name: 'Poppins', data: medium, weight: 500, style: 'normal' },
      { name: 'Poppins', data: semiBold, weight: 600, style: 'normal' },
      { name: 'Poppins', data: bold, weight: 700, style: 'normal' },
      { name: 'PlexArabic', data: plexArabic, weight: 600, style: 'normal' },
    ],
    techzone: toDataUri(techzone, 'image/png'),
    datacamp: toDataUri(datacamp, 'image/jpeg'),
  }
}

/* ---------------------------- content ---------------------------- */

export type CardContent = {
  variant: CardVariant
  name: string
  program: string
  date: Date
  /** For the certificate variant: the course or track it was issued for. */
  subject?: string
  /** Small text in the pill, top right. */
  pill?: string
  /** The orange line under the headline. Defaults to the program. */
  sub?: string
  /** Replaces the headline lines, so a weekly card can say its own thing. */
  headline?: string[]
  /** Labels of the two halves of the white facts card. */
  leftLabel?: string
  rightLabel?: string
  rightValue?: string
}

/** Breaks a headline into at most two lines without splitting a word. */
export function headlineLines(text: string, perLine: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length > perLine && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)
  if (lines.length <= 2) return lines
  return [lines[0], lines.slice(1).join(' ')]
}

type Headline = {
  lines: string[]
  pill: string
  leftLabel: string
  rightLabel: string
  rightValue: string
  sub: string
}

export function cardHeadline(content: CardContent): Headline {
  const base =
    content.variant === 'scholarship'
      ? { lines: ['I got a DataCamp', 'scholarship'], pill: 'SCHOLARSHIP', label: 'MEMBER' }
      : content.variant === 'certificate'
        ? { lines: headlineLines(content.subject ?? 'DataCamp certificate', 16), pill: 'VERIFIED', label: 'AWARDED TO' }
        : content.variant === 'weekly'
          ? { lines: ['My week', 'in DataCamp'], pill: 'THIS WEEK', label: 'MEMBER' }
          : { lines: ['I got into', 'DataCamp'], pill: 'ACCEPTED', label: 'MEMBER' }

  return {
    lines: content.headline ?? base.lines,
    pill: content.pill ?? base.pill,
    leftLabel: content.leftLabel ?? base.label,
    rightLabel: content.rightLabel ?? 'DATE',
    rightValue: content.rightValue ?? cardDate(content.date),
    sub: content.sub ?? content.program,
  }
}

/* ---------------------------- the card ---------------------------- */

const LAYOUT = {
  link: {
    pad: 48,
    // The short canvas has 534px of inner height: the headline, the subtitle,
    // the partner line and the facts card each get their own room here.
    headTop: 34,
    logoH: 44,
    logoW: 78,
    datacampH: 26,
    datacampW: 121,
    chipPad: '10px 14px',
    headline: 80,
    headlineLong: 66,
    sub: 26,
    subGap: 16,
    name: 40,
    nameLong: 32,
    date: 26,
    label: 12,
    pill: 13,
    cardPad: '26px 32px',
    cardGap: 10,
    dateWidth: 300,
    partnerLogoH: 21,
    partnerLogoW: 97,
    partnerText: 13,
    partnerGap: 18,
  },
  post: {
    pad: 76,
    headTop: 135,
    logoH: 52,
    logoW: 92,
    datacampH: 30,
    datacampW: 140,
    chipPad: '12px 16px',
    headline: 145,
    headlineLong: 100,
    sub: 36,
    subGap: 26,
    name: 48,
    nameLong: 38,
    date: 30,
    label: 14,
    pill: 15,
    cardPad: '38px 44px',
    cardGap: 12,
    dateWidth: 340,
    partnerLogoH: 25,
    partnerLogoW: 116,
    partnerText: 15,
    partnerGap: 22,
  },
} as const

export async function renderShareCard(
  content: CardContent,
  format: CardFormat,
  origin: string,
  headers: Record<string, string> = {},
) {
  const assets = await loadAssets(origin)
  const size = CARD_SIZES[format]
  const L = LAYOUT[format]
  const { lines, pill, leftLabel, rightLabel, rightValue, sub } = cardHeadline(content)

  // The headline is set as large as the widest line allows, so a short line
  // fills the card and a long one shrinks instead of wrapping into a third row.
  const longest = Math.max(...lines.map((line) => line.length))
  const fit = Math.floor((size.width - L.pad * 2) / (longest * 0.58))
  const headlineSize = Math.max(64, Math.min(L.headline, fit))
  const nameIsArabic = hasArabic(content.name)
  const nameSize = content.name.length > 24 ? L.nameLong : L.name

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          background: NAVY,
          padding: L.pad,
          fontFamily: 'Poppins',
        }}
      >
        {/* top row: the TechZone mark, then one pill. DataCamp is credited in
            the partner line above the facts card, not in this lockup. */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <img src={assets.techzone} width={L.logoW} height={L.logoH} style={{ width: L.logoW, height: L.logoH }} />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              border: `1px solid ${RULE}`,
              borderRadius: 999,
              padding: `${L.pill * 0.6}px ${L.pill * 1.4}px`,
              color: ORANGE,
              fontSize: L.pill,
              fontWeight: 600,
              letterSpacing: L.pill * 0.16,
            }}
          >
            {pill}
          </div>
        </div>

        {/* headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            flex: 1,
            // The air under the logo row, per canvas: the short format needs a
            // smaller gap so the three blocks below it still fit.
            paddingTop: L.headTop,
            minHeight: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: headlineSize,
              lineHeight: 1.02,
              fontWeight: 700,
              letterSpacing: -headlineSize * 0.028,
              color: WHITE,
            }}
          >
            {lines.map((line) => (
              <div key={line} style={{ display: 'flex' }}>
                {line}
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: L.subGap,
              fontSize: L.sub,
              fontWeight: 600,
              color: ORANGE,
              letterSpacing: -0.2,
            }}
          >
            {sub}
          </div>
        </div>

        {/* the learning partner: DataCamp mark plus the words, kept quiet */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            gap: L.partnerGap,
            marginBottom: L.partnerGap,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: WHITE,
              borderRadius: 8,
              padding: L.chipPad,
            }}
          >
            <img
              src={assets.datacamp}
              width={L.partnerLogoW}
              height={L.partnerLogoH}
              style={{ width: L.partnerLogoW, height: L.partnerLogoH }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: L.partnerText,
              fontWeight: 600,
              letterSpacing: L.partnerText * 0.16,
              color: PARTNER_TEXT,
            }}
          >
            LEARNING PARTNER
          </div>
        </div>

        {/* the one white data card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            background: WHITE,
            borderRadius: 22,
            padding: L.cardPad,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: L.cardGap }}>
            <div style={{ display: 'flex', fontSize: L.label, fontWeight: 600, letterSpacing: L.label * 0.14, color: LABEL }}>
              {leftLabel}
            </div>
            <div
              style={{
                display: 'flex',
                fontFamily: 'PlexArabic, Poppins',
                fontSize: nameSize,
                fontWeight: 600,
                color: NAVY,
                lineHeight: 1.15,
                direction: nameIsArabic ? 'rtl' : 'ltr',
              }}
            >
              {content.name}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: L.dateWidth,
              paddingLeft: L.cardGap * 3,
              borderLeft: `1px solid ${HAIRLINE}`,
              gap: L.cardGap,
            }}
          >
            <div style={{ display: 'flex', fontSize: L.label, fontWeight: 600, letterSpacing: L.label * 0.14, color: LABEL }}>
              {rightLabel}
            </div>
            <div style={{ display: 'flex', fontSize: L.date, fontWeight: 600, color: NAVY }}>
              {rightValue}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: assets.fonts, headers },
  )
}
