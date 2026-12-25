import { prisma } from './db'
import { ROLE_ADMIN, ROLE_MODERATOR, ROLE_PARTICIPANT } from './roles'

/**
 * Recognition certificates can exist as more than one row carrying the same
 * award code. They are all kept and shown, but an award code only ever adds its
 * points once, so releasing a second copy cannot double a total.
 */
export function pointsOnce<T extends { points: number; code: string | null; id: string }>(rows: T[]): number {
  const seen = new Set<string>()
  let total = 0
  for (const row of rows) {
    const key = row.code && row.code.trim() ? row.code.trim() : row.id
    if (seen.has(key)) continue
    seen.add(key)
    total += row.points
  }
  return total
}

export const SETTING_DEFAULTS = {
  certificatePoints: 50,
  helpPoints: 10,
  certificatesGoal: 10,
  referralPoints: 25,
} as const

export type Settings = { [K in keyof typeof SETTING_DEFAULTS]: number }

export async function getSettings(): Promise<Settings> {
  const rows = await prisma.setting.findMany()
  const map = new Map(rows.map((row) => [row.key, row.value]))
  const read = (key: keyof typeof SETTING_DEFAULTS): number => {
    const value = Number(map.get(key))
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : SETTING_DEFAULTS[key]
  }
  return {
    certificatePoints: read('certificatePoints'),
    helpPoints: read('helpPoints'),
    certificatesGoal: read('certificatesGoal'),
    referralPoints: read('referralPoints'),
  }
}

export async function saveSettings(next: Partial<Settings>): Promise<void> {
  const entries = Object.entries(next).filter(([, value]) => Number.isFinite(value))
  await Promise.all(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value: String(Math.max(0, Math.round(value as number))) },
        update: { value: String(Math.max(0, Math.round(value as number))) },
      }),
    ),
  )
}

export type TrackProgress = {
  id: string
  slug: string
  name: string
  field: string | null
  kind: string | null
  hours: string | null
  courseCount: number
  certifiedCourses: number
  certificateCount: number
  percent: number
  done: boolean
  started: boolean
}

export type Progress = {
  certificateCount: number
  referralPoints: number
  certificatePoints: number
  helpPoints: number
  contributionPoints: number
  totalPoints: number
  goal: number
  percent: number
  tracks: TrackProgress[]
  startedTracks: number
  completedTracks: number
}

/** Progress per track (certified courses) plus the overall certificate goal. */
export async function getProgress(userId: string): Promise<Progress> {
  const [certificates, helps, referrals, contributions, tracks, settings] = await Promise.all([
    prisma.certificate.findMany({
      where: { userId, verification: 'VERIFIED', OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }] },
      select: { id: true, points: true, code: true, trackId: true, courseId: true },
    }),
    prisma.helpEntry.findMany({ where: { userId }, select: { points: true } }),
    prisma.referral.findMany({
      where: { referrerUserId: userId, awardedAt: { not: null } },
      select: { awardedPoints: true },
    }),
    prisma.contribution.findMany({ where: { userId, status: 'APPROVED' }, select: { points: true } }),
    prisma.track.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { courses: true } } },
    }),
    getSettings(),
  ])

  const certificatePoints = pointsOnce(certificates)
  const helpPoints = helps.reduce((sum, entry) => sum + entry.points, 0)
  const referralPoints = referrals.reduce((sum, row) => sum + row.awardedPoints, 0)
  const contributionPoints = contributions.reduce((sum, row) => sum + row.points, 0)

  const trackProgress: TrackProgress[] = tracks.map((track) => {
    const trackCertificates = certificates.filter((cert) => cert.trackId === track.id)
    const certifiedCourses = new Set(
      trackCertificates.map((cert) => cert.courseId).filter((id): id is string => Boolean(id)),
    ).size
    const courseCount = track._count.courses
    const percent = courseCount > 0
      ? Math.min(100, Math.round((certifiedCourses / courseCount) * 100))
      : trackCertificates.length > 0
        ? 100
        : 0

    return {
      id: track.id,
      slug: track.slug,
      name: track.name,
      field: track.field,
      kind: track.kind,
      hours: track.hours,
      courseCount,
      certifiedCourses,
      certificateCount: trackCertificates.length,
      percent,
      done: courseCount > 0 && certifiedCourses >= courseCount,
      started: trackCertificates.length > 0,
    }
  })

  const goal = Math.max(1, settings.certificatesGoal)

  return {
    certificateCount: certificates.length,
    certificatePoints,
    helpPoints,
    referralPoints,
    contributionPoints,
    totalPoints: certificatePoints + helpPoints + referralPoints + contributionPoints,
    goal,
    percent: Math.min(100, Math.round((certificates.length / goal) * 100)),
    tracks: trackProgress,
    startedTracks: trackProgress.filter((track) => track.started).length,
    completedTracks: trackProgress.filter((track) => track.done).length,
  }
}

export type LeaderboardRow = {
  userId: string
  name: string
  linkedinUrl: string | null
  certificateCount: number
  certificatePoints: number
  helpPoints: number
  referralPoints: number
  contributionPoints: number
  totalPoints: number
  rank: number
}

/** Everyone approved, ranked by total points then certificates. */
export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  const users = await prisma.user.findMany({
    // A moderator is a student with a review role, so they stay in the
    // ranking: promoting someone must never remove them from the leaderboard.
    where: { role: { in: [ROLE_PARTICIPANT, ROLE_MODERATOR] }, status: 'APPROVED' },
    include: {
      certificates: { where: { verification: 'VERIFIED', OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }] }, select: { id: true, points: true, code: true } },
      helpEntries: { select: { points: true } },
      referralsMade: { where: { awardedAt: { not: null } }, select: { awardedPoints: true } },
      contributions: { where: { status: 'APPROVED' }, select: { points: true } },
    },
  })

  const rows = users.map((user) => {
    const certificatePoints = pointsOnce(user.certificates)
    const helpPoints = user.helpEntries.reduce((sum, entry) => sum + entry.points, 0)
    const referralPoints = user.referralsMade.reduce((sum, row) => sum + row.awardedPoints, 0)
    const contributionPoints = user.contributions.reduce((sum, row) => sum + row.points, 0)
    return {
      userId: user.id,
      name: user.name,
      linkedinUrl: user.linkedinUrl,
      certificateCount: user.certificates.length,
      certificatePoints,
      helpPoints,
      referralPoints,
      contributionPoints,
      totalPoints: certificatePoints + helpPoints + referralPoints + contributionPoints,
      rank: 0,
    }
  })

  rows.sort(
    (a, b) =>
      b.totalPoints - a.totalPoints ||
      b.certificateCount - a.certificateCount ||
      a.name.localeCompare(b.name, 'ar'),
  )
  rows.forEach((row, index) => {
    row.rank = index + 1
  })
  return rows
}

export type AdminUserRow = {
  id: string
  name: string
  email: string
  linkedinUrl: string | null
  status: string
  role: string
  createdAt: Date
  certificateCount: number
  postCount: number
  helpCount: number
  certificatePoints: number
  helpPoints: number
  totalPoints: number
  flaggedPosts: number
  referralJoined: number
  referralCompleted: number
  referralPoints: number
  referredByCode: string
  referredByType: string
  university: string | null
  universityOther: string | null
  major: string | null
}

/** One row per person for the admin table: everything in a single view. */
export async function getAdminUserRows(filter?: { q?: string; status?: string }): Promise<AdminUserRow[]> {
  const q = filter?.q?.trim()
  const status = filter?.status?.trim()

  const users = await prisma.user.findMany({
    where: {
      // The people table is where roles are handed out and taken back, so it
      // lists every account: participants, moderators and the admins.
      role: { in: [ROLE_PARTICIPANT, ROLE_MODERATOR, ROLE_ADMIN] },
      ...(status && status !== 'ALL' ? { status } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { email: { contains: q } },
              { linkedinSlug: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      certificates: { select: { points: true } },
      helpEntries: { select: { points: true } },
      posts: { select: { needsReview: true } },
      referralsMade: { select: { awardedAt: true, awardedPoints: true } },
      referredBy: { select: { code: true, sourceType: true } },
    },
    orderBy: [{ createdAt: 'desc' }],
  })

  return users.map((user) => {
    const certificatePoints = user.certificates.reduce((sum, cert) => sum + cert.points, 0)
    const helpPoints = user.helpEntries.reduce((sum, entry) => sum + entry.points, 0)
    return {
      id: user.id,
      referralJoined: user.referralsMade.length,
      referralCompleted: user.referralsMade.filter((row) => row.awardedAt).length,
      referralPoints: user.referralsMade.reduce((sum, row) => sum + row.awardedPoints, 0),
      referredByCode: user.referredBy?.code ?? '',
      referredByType: user.referredBy?.sourceType ?? '',
      university: user.university,
      universityOther: user.universityOther,
      major: user.major,
      name: user.name,
      email: user.email,
      linkedinUrl: user.linkedinUrl,
      status: user.status,
      role: user.role,
      createdAt: user.createdAt,
      certificateCount: user.certificates.length,
      postCount: user.posts.length,
      helpCount: user.helpEntries.length,
      certificatePoints,
      helpPoints,
      totalPoints: certificatePoints + helpPoints,
      flaggedPosts: user.posts.filter((post) => post.needsReview).length,
    }
  })
}

/** Full detail of one track with the person's certified courses. */
export async function getTrackDetail(slug: string, userId: string) {
  const track = await prisma.track.findUnique({
    where: { slug },
    include: {
      courses: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] },
    },
  })
  if (!track) return null

  const certificates = await prisma.certificate.findMany({
    where: { userId, trackId: track.id, verification: 'VERIFIED', OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }] },
    select: { id: true, courseId: true, title: true, issuedAt: true },
  })

  const byCourse = new Map(certificates.filter((cert) => cert.courseId).map((cert) => [cert.courseId as string, cert]))
  const certifiedCourses = track.courses.filter((course) => byCourse.has(course.id)).length

  return {
    track,
    certificates,
    byCourse,
    certifiedCourses,
    percent: track.courses.length > 0 ? Math.round((certifiedCourses / track.courses.length) * 100) : 0,
  }
}

export type PointsEvent = {
  id: string
  kind: 'certificate' | 'help' | 'contribution'
  points: number
  title: string
  at: Date
}

/**
 * The points history for one participant. Points are never stored twice: the
 * list is built from the certificates and help entries themselves, so it is
 * always in step with the totals, including after an admin edits a value.
 */
export async function getPointsHistory(userId: string, take = 12): Promise<PointsEvent[]> {
  const [certificates, helps, contributions] = await Promise.all([
    prisma.certificate.findMany({
      // Only a released TechZone recognition certificate counts, same rule the
      // totals use, so the history never shows points the student does not have.
      where: {
        userId,
        verification: 'VERIFIED',
        OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }],
      },
      select: { id: true, title: true, points: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take,
    }),
    prisma.helpEntry.findMany({
      where: { userId },
      select: { id: true, helpedName: true, points: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take,
    }),
    prisma.contribution.findMany({
      where: { userId, status: 'APPROVED' },
      select: { id: true, title: true, points: true, reviewedAt: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take,
    }),
  ])

  return [
    ...certificates.map((cert) => ({
      id: `cert-${cert.id}`,
      kind: 'certificate' as const,
      points: cert.points,
      title: cert.title,
      at: cert.createdAt,
    })),
    ...helps.map((help) => ({
      id: `help-${help.id}`,
      kind: 'help' as const,
      points: help.points,
      title: help.helpedName ?? '',
      at: help.createdAt,
    })),
    ...contributions.map((row) => ({
      id: `contribution-${row.id}`,
      kind: 'contribution' as const,
      points: row.points,
      title: row.title,
      at: row.reviewedAt ?? row.createdAt,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, take)
}
