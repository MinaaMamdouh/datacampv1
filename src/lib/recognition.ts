// ---------------------------------------------------------------------------
// TechZone recognition certificates.
//
// These are not DataCamp certificates a student uploads. TechZone issues them
// as recognition: one for the top performer of a week, one for finishing a
// track. They are created as PENDING and stay out of the student's numbers
// until the admin releases them, and each carries our own code that the admin
// can look up.
// ---------------------------------------------------------------------------

import { prisma } from './db'

export const RECOGNITION_POINTS = {
  WEEKLY_TOP: 100,
  TRACK_COMPLETE: 150,
} as const

function randomCode(prefix: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let body = ''
  for (let index = 0; index < 6; index += 1) {
    body += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `${prefix}-${body}`
}

/** Monday 00:00 of the week that contains `date`. */
export function startOfWeek(date: Date): Date {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  const day = value.getDay()
  const shift = day === 0 ? 6 : day - 1
  value.setDate(value.getDate() - shift)
  return value
}

export type WeeklyResult = {
  created: boolean
  reason: string
  weekStart: Date
  winnerName?: string
  points?: number
  code?: string
}

/** Award the weekly top performer certificate for the last completed week. */
export async function generateWeeklyRecognition(): Promise<WeeklyResult> {
  const thisWeek = startOfWeek(new Date())
  const weekStart = new Date(thisWeek)
  weekStart.setDate(weekStart.getDate() - 7)
  const weekEnd = new Date(thisWeek)

  const existing = await prisma.certificate.findFirst({
    where: { kind: 'WEEKLY_TOP', weekStart },
    select: { id: true },
  })
  if (existing) return { created: false, reason: 'already-generated', weekStart }

  const [certificates, helps] = await Promise.all([
    prisma.certificate.findMany({
      where: { verification: 'VERIFIED', source: 'DATACAMP', createdAt: { gte: weekStart, lt: weekEnd } },
      select: { userId: true, points: true },
    }),
    prisma.helpEntry.findMany({
      where: { createdAt: { gte: weekStart, lt: weekEnd } },
      select: { userId: true, points: true },
    }),
  ])

  const totals = new Map<string, number>()
  for (const row of [...certificates, ...helps]) {
    totals.set(row.userId, (totals.get(row.userId) ?? 0) + row.points)
  }
  if (totals.size === 0) return { created: false, reason: 'no-activity', weekStart }

  const [winnerId, points] = [...totals.entries()].sort((a, b) => b[1] - a[1])[0]
  const winner = await prisma.user.findUnique({ where: { id: winnerId }, select: { id: true, name: true } })
  if (!winner) return { created: false, reason: 'no-winner', weekStart }

  const code = randomCode(`TZ-WK${formatWeekTag(weekStart)}`)
  try {
    await prisma.certificate.create({
      data: {
        userId: winner.id,
        title: `TechZone top performer — week of ${weekStart.toISOString().slice(0, 10)}`,
        issuedAt: weekEnd,
        fileName: 'TechZone recognition certificate',
        storedName: '',
        mimeType: 'application/pdf',
        sizeBytes: 0,
        points: RECOGNITION_POINTS.WEEKLY_TOP,
        source: 'TECHZONE',
        kind: 'WEEKLY_TOP',
        code,
        verification: 'PENDING',
        weekStart,
        awardedFor: `top points that week (${points})`,
      },
    })
  } catch {
    // The unique key on (person, kind, week) refused a second award this week.
    return { created: false, reason: 'already-generated', weekStart }
  }

  return { created: true, reason: 'created', weekStart, winnerName: winner.name, points, code }
}

/** Award the track-completion certificate once every course in a track is verified. */
export async function awardTrackCompletion(userId: string, trackId: string | null): Promise<boolean> {
  if (!trackId) return false

  const track = await prisma.track.findUnique({
    where: { id: trackId },
    select: { id: true, name: true, courses: { select: { id: true } } },
  })
  if (!track || track.courses.length === 0) return false

  const verified = await prisma.certificate.findMany({
    where: { userId, trackId, verification: 'VERIFIED', source: 'DATACAMP' },
    select: { courseId: true },
  })
  const done = new Set(verified.map((row) => row.courseId).filter(Boolean))
  if (!track.courses.every((course) => done.has(course.id))) return false

  const existing = await prisma.certificate.findFirst({
    where: { userId, kind: 'TRACK_COMPLETE', awardedFor: track.name },
    select: { id: true },
  })
  if (existing) return false

  try {
    await prisma.certificate.create({
      data: {
        userId,
        trackId,
      title: `TechZone track completion — ${track.name}`,
      issuedAt: new Date(),
      fileName: 'TechZone recognition certificate',
      storedName: '',
      mimeType: 'application/pdf',
      sizeBytes: 0,
      points: RECOGNITION_POINTS.TRACK_COMPLETE,
      source: 'TECHZONE',
      kind: 'TRACK_COMPLETE',
      code: randomCode('TZ-TR'),
      verification: 'PENDING',
        awardedFor: track.name,
      },
    })
  } catch {
    // The unique key on (person, kind, track) refused a second completion award.
    return false
  }
  return true
}

function formatWeekTag(date: Date): string {
  const year = date.getFullYear()
  const start = new Date(date.getFullYear(), 0, 1)
  const week = Math.ceil(((date.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7)
  return `${year}${String(week).padStart(2, '0')}`
}
