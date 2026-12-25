// The admin CSV exports.
//
// One file per table, never one wide merged file. Every file carries the
// participant id and email, so two exports can be joined on a stable key.
// Each builder reads the same rows the admin page reads, with the same filters,
// so what is downloaded is what is on screen.
//
// Personal data stays at what the admin table already shows: name, email,
// LinkedIn link, what they did, when, and the points it earned.

import { prisma } from '@/lib/db'
import { getAdminUserRows } from '@/lib/progress'
import { universityLabel } from '@/lib/universities'
import { REVIEW_REASON_LABELS, STATUS_LABELS } from '@/lib/types'
import { csvDate, toCsv, todayStamp, type CsvValue } from '@/lib/csv'

export const EXPORT_TABLES = ['participants', 'points', 'submissions', 'track-progress', 'certificates'] as const
export type ExportTable = (typeof EXPORT_TABLES)[number]

export function isExportTable(value: string | null): value is ExportTable {
  return value !== null && (EXPORT_TABLES as readonly string[]).includes(value)
}

export type ExportFilters = { q?: string; status?: string }

export type ExportFile = { filename: string; csv: string; rows: number }

const VERIFICATION_LABELS: Record<string, string> = {
  PENDING: 'مستنية تحقق',
  VERIFIED: 'متحققة',
  REJECTED: 'مرفوضة',
}

const KIND_LABELS: Record<string, string> = {
  COURSE: 'شهادة كورس',
  WEEKLY_TOP: 'أفضل أسبوع',
  TRACK_COMPLETE: 'إكمال مسار',
}

function file(name: string): string {
  return `datacamp-${name}-${todayStamp()}.csv`
}

// 1. Participants: who they are, as the admin users table shows them.
async function participants(filters: ExportFilters): Promise<ExportFile> {
  const rows = await getAdminUserRows({ q: filters.q, status: filters.status })
  const body: CsvValue[][] = rows.map((row) => [
    row.id,
    row.name,
    row.email,
    row.linkedinUrl ?? '',
    universityLabel(row.university, row.universityOther) || 'غير محدد',
    row.major ?? '',
    STATUS_LABELS[row.status] ?? row.status,
    csvDate(row.createdAt),
    row.referralJoined,
    row.referralCompleted,
    row.referralPoints,
    row.referredByCode,
    row.referredByType === 'COMMUNITY'
      ? 'مجتمع'
      : row.referredByType === 'AMBASSADOR'
        ? 'سفير'
        : row.referredByType === 'USER'
          ? 'مشارك'
          : '',
  ])
  const csv = toCsv(
    [
      'معرّف المشارك',
      'الاسم',
      'الإيميل',
      'LinkedIn',
      'الجامعة',
      'التخصص',
      'الحالة',
      'تاريخ التسجيل',
      'جاب كام حد',
      'منهم كملوا',
      'نقاط الإحالة',
      'جاله من كود',
      'نوع الكود',
    ],
    body,
  )
  return { filename: file('participants'), csv, rows: rows.length }
}

// 2. Points: one line per thing that earned points, help and certificates.
async function points(): Promise<ExportFile> {
  const [helps, contributions, certificates] = await Promise.all([
    prisma.helpEntry.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.contribution.findMany({
      where: { status: 'APPROVED' },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.certificate.findMany({
      include: { user: { select: { id: true, name: true, email: true } }, track: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const events = [
    ...helps.map((entry) => ({
      at: entry.createdAt,
      userId: entry.user.id,
      name: entry.user.name,
      email: entry.user.email,
      source: 'مساعدة زميل',
      item: entry.helpedName ?? '',
      detail: entry.description,
      points: entry.points,
    })),
    ...contributions.map((row) => ({
      at: row.reviewedAt ?? row.createdAt,
      userId: row.user.id,
      name: row.user.name,
      email: row.user.email,
      source: 'مساهمة ساعد غيرك',
      item: row.title,
      detail: row.description,
      points: row.points,
    })),
    ...certificates.map((certificate) => ({
      at: certificate.createdAt,
      userId: certificate.user.id,
      name: certificate.user.name,
      email: certificate.user.email,
      source: 'شهادة',
      item: certificate.title,
      detail: certificate.track?.name ?? '',
      points: certificate.points,
    })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime())

  const body: CsvValue[][] = events.map((event) => [
    csvDate(event.at),
    event.userId,
    event.name,
    event.email,
    event.source,
    event.item,
    event.detail,
    event.points,
  ])
  const csv = toCsv(
    ['التاريخ', 'معرّف المشارك', 'الاسم', 'الإيميل', 'مصدر النقاط', 'البند', 'التفاصيل', 'النقاط'],
    body,
  )
  return { filename: file('points'), csv, rows: events.length }
}

// 3. Submissions: the LinkedIn completion posts.
async function submissions(): Promise<ExportFile> {
  const posts = await prisma.post.findMany({
    include: { user: { select: { id: true, name: true, email: true, linkedinSlug: true } } },
    orderBy: [{ needsReview: 'desc' }, { createdAt: 'desc' }],
  })
  const body: CsvValue[][] = posts.map((post) => [
    csvDate(post.createdAt),
    post.user.id,
    post.user.name,
    post.user.email,
    post.url,
    post.needsReview ? 'محتاج مراجعة' : 'اتراجع',
    post.reviewReason ? REVIEW_REASON_LABELS[post.reviewReason] ?? post.reviewReason : '',
  ])
  const csv = toCsv(
    ['التاريخ', 'معرّف المشارك', 'الاسم', 'الإيميل', 'لينك البوست', 'الحالة', 'سبب المراجعة'],
    body,
  )
  return { filename: file('submissions'), csv, rows: posts.length }
}

// 4. Track progress: one line per participant per active track. Only verified
//    certificates count, the same rule the participant's own progress uses.
async function trackProgress(): Promise<ExportFile> {
  const [users, tracks, certificates] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: ['PARTICIPANT', 'MODERATOR'] }, status: 'APPROVED' },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    }),
    prisma.track.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { courses: true } } },
    }),
    prisma.certificate.findMany({
      where: { verification: 'VERIFIED', OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }] },
      select: { userId: true, trackId: true, courseId: true },
    }),
  ])

  const body: CsvValue[][] = []
  for (const user of users) {
    for (const track of tracks) {
      const mine = certificates.filter((cert) => cert.userId === user.id && cert.trackId === track.id)
      const courses = new Set(mine.map((cert) => cert.courseId).filter((id): id is string => Boolean(id))).size
      const total = track._count.courses
      const percent = total > 0 ? Math.min(100, Math.round((courses / total) * 100)) : mine.length > 0 ? 100 : 0
      body.push([
        user.id,
        user.name,
        user.email,
        track.slug,
        track.name,
        total,
        courses,
        percent,
        mine.length > 0 ? (percent >= 100 ? 'خلص المسار' : 'بدأ') : 'لسه مبدأش',
      ])
    }
  }

  const csv = toCsv(
    ['معرّف المشارك', 'الاسم', 'الإيميل', 'سلاج المسار', 'المسار', 'عدد الكورسات', 'كورسات متحققة', 'نسبة الإكمال', 'الحالة'],
    body,
  )
  return { filename: file('track-progress'), csv, rows: body.length }
}

// 5. Certificates: every certificate row the admin certificates table shows.
async function certificates(): Promise<ExportFile> {
  const rows = await prisma.certificate.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      track: { select: { name: true } },
      course: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  const body: CsvValue[][] = rows.map((certificate) => [
    csvDate(certificate.createdAt),
    certificate.user.id,
    certificate.user.name,
    certificate.user.email,
    certificate.title,
    certificate.track?.name ?? '',
    certificate.course?.name ?? '',
    csvDate(certificate.issuedAt),
    VERIFICATION_LABELS[certificate.verification] ?? certificate.verification,
    KIND_LABELS[certificate.kind] ?? certificate.kind,
    certificate.points,
    certificate.code ?? '',
    certificate.fileName,
  ])
  const csv = toCsv(
    [
      'تاريخ الرفع',
      'معرّف المشارك',
      'الاسم',
      'الإيميل',
      'الشهادة',
      'المسار',
      'الكورس',
      'تاريخ الإصدار',
      'حالة التحقق',
      'النوع',
      'النقاط',
      'الكود',
      'اسم الملف',
    ],
    body,
  )
  return { filename: file('certificates'), csv, rows: rows.length }
}

export async function buildExport(table: ExportTable, filters: ExportFilters): Promise<ExportFile> {
  switch (table) {
    case 'participants':
      return participants(filters)
    case 'points':
      return points()
    case 'submissions':
      return submissions()
    case 'track-progress':
      return trackProgress()
    case 'certificates':
      return certificates()
  }
}
