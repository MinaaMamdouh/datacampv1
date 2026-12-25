// ---------------------------------------------------------------------------
// The weekly summary.
//
// Everything on the shareable card comes from here, and every number is built
// from the same rows the rest of the app counts: verified certificates (with a
// TechZone recognition certificate counting only once it has been released),
// approved contributions, help entries, awarded referrals and the cohort
// leaderboard. Nothing is stored for the card itself, so it can never drift
// from the dashboard.
//
// "This week" is the current Monday 00:00 in Cairo wall time, up to now. The
// week starts on Monday like the recognition certificate in lib/recognition.ts.
// ---------------------------------------------------------------------------

import { prisma } from './db'
import { getLeaderboard, getProgress, pointsOnce } from './progress'
import { formatShortDate } from './format'
import { translator, type Locale } from './i18n'

const TZ = 'Africa/Cairo'

/** Minutes that Cairo wall time is ahead of UTC at `date`. */
function tzOffsetMs(date: Date): number {
  const parts: Record<string, string> = {}
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  for (const part of dtf.formatToParts(date)) parts[part.type] = part.value
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) % 24,
    Number(parts.minute),
    Number(parts.second),
  )
  return asUtc - date.getTime()
}

/** The instant of a Cairo wall-clock midnight. */
function cairoMidnight(year: number, month: number, day: number): Date {
  const wall = Date.UTC(year, month - 1, day, 0, 0, 0)
  const guess = wall - tzOffsetMs(new Date(wall))
  const offset = tzOffsetMs(new Date(guess))
  return new Date(wall - offset)
}

/** Monday 00:00 Cairo time of the week that contains `now`. */
export function cairoWeekStart(now = new Date()): Date {
  const parts: Record<string, string> = {}
  const dtf = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
  for (const part of dtf.formatToParts(now)) parts[part.type] = part.value
  const year = Number(parts.year)
  const month = Number(parts.month)
  const day = Number(parts.day)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay() // 0 = Sunday
  const back = weekday === 0 ? 6 : weekday - 1
  const start = new Date(Date.UTC(year, month - 1, day - back))
  return cairoMidnight(start.getUTCFullYear(), start.getUTCMonth() + 1, start.getUTCDate())
}

export type WeekTrack = { name: string; percent: number; certified: number; total: number }

export type WeekCertificate = { title: string; track: string | null; points: number }

export type WeekSummary = {
  name: string
  initial: string
  /** "7 Dec – 8 Dec" in the reader's language */
  rangeLabel: string
  rank: number
  cohortSize: number
  weekPoints: number
  weekFromCertificates: number
  weekFromHelp: number
  weekFromContributions: number
  weekFromReferrals: number
  weekCertificateCount: number
  weekHelpCount: number
  weekContributionCount: number
  weekCertificates: WeekCertificate[]
  totalPoints: number
  certificateCount: number
  goal: number
  percent: number
  startedTracks: number
  completedTracks: number
  trackCount: number
  tracks: WeekTrack[]
  /** Zono's line for the card, in the reader's language */
  zonoLine: string
}

export async function getWeekSummary(userId: string, locale: Locale): Promise<WeekSummary> {
  const weekStart = cairoWeekStart()
  const now = new Date()

  const [user, progress, leaderboard, certificateRows, helps, contributions, referrals] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
    getProgress(userId),
    getLeaderboard(),
    prisma.certificate.findMany({
      // Same rule the totals use. The week of a certificate is the day it was
      // verified, or the day it was uploaded if it is still unverified.
      where: {
        userId,
        verification: 'VERIFIED',
        OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }],
        AND: [{ OR: [{ createdAt: { gte: weekStart } }, { verifiedAt: { gte: weekStart } }] }],
      },
      select: {
        id: true,
        title: true,
        points: true,
        code: true,
        createdAt: true,
        verifiedAt: true,
        track: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.helpEntry.findMany({
      where: { userId, createdAt: { gte: weekStart } },
      select: { points: true },
    }),
    prisma.contribution.findMany({
      where: { userId, status: 'APPROVED', reviewedAt: { gte: weekStart } },
      select: { points: true },
    }),
    prisma.referral.findMany({
      where: { referrerUserId: userId, awardedAt: { gte: weekStart } },
      select: { awardedPoints: true },
    }),
  ])

  const weekCertificates = certificateRows
    .filter((row) => (row.verifiedAt ?? row.createdAt) >= weekStart)
    .map((row) => ({
      id: row.id,
      title: row.title,
      track: row.track?.name ?? null,
      points: row.points,
      code: row.code,
    }))

  const weekFromCertificates = pointsOnce(weekCertificates)
  const weekFromHelp = helps.reduce((sum, row) => sum + row.points, 0)
  const weekFromContributions = contributions.reduce((sum, row) => sum + row.points, 0)
  const weekFromReferrals = referrals.reduce((sum, row) => sum + row.awardedPoints, 0)

  const myRank = leaderboard.find((row) => row.userId === userId)

  const started = progress.tracks
    .filter((track) => track.started)
    .sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name, 'ar'))
  const rest = progress.tracks
    .filter((track) => !track.started)
    .sort((a, b) => b.courseCount - a.courseCount || a.name.localeCompare(b.name, 'ar'))
  const tracks: WeekTrack[] = [...started, ...rest].slice(0, 2).map((track) => ({
    name: track.name,
    percent: track.percent,
    certified: track.certifiedCourses,
    total: track.courseCount,
  }))

  const name = user?.name ?? ''
  const weekPoints = weekFromCertificates + weekFromHelp + weekFromContributions + weekFromReferrals
  const t = translator(locale)
  const zonoLine = weekPoints > 0 ? t('zono.week.active', { n: weekPoints }) : t('zono.week.quiet')

  return {
    name,
    initial: name.trim().charAt(0),
    rangeLabel: `${formatShortDate(weekStart, locale)} – ${formatShortDate(now, locale)}`,
    rank: myRank?.rank ?? 0,
    cohortSize: leaderboard.length,
    weekPoints,
    weekFromCertificates,
    weekFromHelp,
    weekFromContributions,
    weekFromReferrals,
    weekCertificateCount: weekCertificates.length,
    weekHelpCount: helps.length,
    weekContributionCount: contributions.length,
    weekCertificates: weekCertificates.slice(0, 3).map((row) => ({
      title: row.title,
      track: row.track,
      points: row.points,
    })),
    totalPoints: progress.totalPoints,
    certificateCount: progress.certificateCount,
    goal: progress.goal,
    percent: progress.percent,
    startedTracks: progress.startedTracks,
    completedTracks: progress.completedTracks,
    trackCount: progress.tracks.length,
    tracks,
    zonoLine,
  }
}

// ---------------------------------------------------------------------------
// The weekly post: the top three of the current week, for the admin to
// download and post. Same week window as the card above, and the same rule for
// what counts, so the post and the card can never disagree.
//
// Only people who actually scored something that week appear. If two people
// scored, the post shows two: it never pads the list with people who did
// nothing.
// ---------------------------------------------------------------------------

export type WeekTopRow = {
  rank: number
  name: string
  points: number
  certificates: number
  help: number
  contributions: number
  referrals: number
}

export type WeekTopData = {
  rangeLabel: string
  rows: WeekTopRow[]
  scoredCount: number
  cohortSize: number
  weekPointsTotal: number
}

export async function getWeekTop(locale: Locale): Promise<WeekTopData> {
  const weekStart = cairoWeekStart()
  const now = new Date()

  const [users, certificates, helps, contributions, referrals] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: ['PARTICIPANT', 'MODERATOR'] }, status: 'APPROVED' },
      select: { id: true, name: true },
    }),
    prisma.certificate.findMany({
      where: {
        verification: 'VERIFIED',
        OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }],
        AND: [{ OR: [{ createdAt: { gte: weekStart } }, { verifiedAt: { gte: weekStart } }] }],
      },
      select: { id: true, userId: true, points: true, code: true, createdAt: true, verifiedAt: true },
    }),
    prisma.helpEntry.findMany({
      where: { createdAt: { gte: weekStart } },
      select: { userId: true, points: true },
    }),
    prisma.contribution.findMany({
      where: { status: 'APPROVED', reviewedAt: { gte: weekStart } },
      select: { userId: true, points: true },
    }),
    prisma.referral.findMany({
      where: { awardedAt: { gte: weekStart } },
      select: { referrerUserId: true, awardedPoints: true },
    }),
  ])

  type Bucket = { certificates: number; certificatePoints: number; help: number; contributions: number; referrals: number }
  const buckets = new Map<string, Bucket>()
  const bucket = (id: string): Bucket => {
    let row = buckets.get(id)
    if (!row) {
      row = { certificates: 0, certificatePoints: 0, help: 0, contributions: 0, referrals: 0 }
      buckets.set(id, row)
    }
    return row
  }

  const seen = new Set<string>()
  for (const row of certificates) {
    if ((row.verifiedAt ?? row.createdAt) < weekStart) continue
    // An award code pays once, the same rule the totals use.
    const key = `${row.userId}:${row.code && row.code.trim() ? row.code.trim() : row.id}`
    if (seen.has(key)) continue
    seen.add(key)
    const entry = bucket(row.userId)
    entry.certificates += 1
    entry.certificatePoints += row.points
  }
  for (const row of helps) bucket(row.userId).help += row.points
  for (const row of contributions) bucket(row.userId).contributions += row.points
  for (const row of referrals) {
    if (row.referrerUserId) bucket(row.referrerUserId).referrals += row.awardedPoints
  }

  const scored = users
    .map((user) => {
      const entry = buckets.get(user.id)
      const points = entry
        ? entry.certificatePoints + entry.help + entry.contributions + entry.referrals
        : 0
      return {
        name: user.name,
        points,
        certificates: entry?.certificates ?? 0,
        help: entry?.help ?? 0,
        contributions: entry?.contributions ?? 0,
        referrals: entry?.referrals ?? 0,
      }
    })
    .filter((row) => row.points > 0)
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.certificates - a.certificates ||
        a.name.localeCompare(b.name, 'ar'),
    )

  return {
    rangeLabel: `${formatShortDate(weekStart, locale)} – ${formatShortDate(now, locale)}`,
    rows: scored.slice(0, 3).map((row, index) => ({ ...row, rank: index + 1 })),
    scoredCount: scored.length,
    cohortSize: users.length,
    weekPointsTotal: scored.reduce((sum, row) => sum + row.points, 0),
  }
}

/**
 * The counts under each name on the weekly post.
 *
 * Arabic keeps the one template it always had. English counts need a plural,
 * so "1 certificate" does not come out as "1 certificates"; "help" has no
 * plural and stays as it is.
 */
export type BreakdownWords = {
  certOne: string
  certMany: string
  help: string
  contribOne: string
  contribMany: string
}

export function breakdownLine(
  template: string,
  words: BreakdownWords,
  row: { certificates: number; help: number; contributions: number },
  rtl: boolean,
): string {
  if (rtl) {
    return template
      .replace('{certs}', String(row.certificates))
      .replace('{help}', String(row.help))
      .replace('{contrib}', String(row.contributions))
  }
  const cert = row.certificates === 1 ? words.certOne : words.certMany
  const contrib = row.contributions === 1 ? words.contribOne : words.contribMany
  return `${row.certificates} ${cert} · ${row.help} ${words.help} · ${row.contributions} ${contrib}`
}
