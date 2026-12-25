import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireModerator } from '@/lib/auth'
import { isAdmin } from '@/lib/roles'
import { ModeratorOverview } from '@/components/ModeratorOverview'
import { getAdminUserRows } from '@/lib/progress'
import { timeAgo } from '@/lib/format'
import { Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { IconCap, IconClock, IconFlag, IconUsers } from '@/components/icons'

export default async function AdminOverviewPage() {
  const user = await requireModerator()
  // A moderator never reaches the queries below: they read join requests and
  // the participants' emails, which the review role does not get.
  if (!isAdmin(user.role)) return <ModeratorOverview name={user.name} />

  const [rows, certificates, flaggedPosts, pendingRequests, pendingCount] = await Promise.all([
    getAdminUserRows(),
    prisma.certificate.findMany({
      include: { user: { select: { name: true } }, track: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.post.count({ where: { needsReview: true } }),
    prisma.joinRequest.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' }, take: 4 }),
    prisma.joinRequest.count({ where: { status: 'PENDING' } }),
  ])

  // The people table lists staff too now; these two numbers are about students.
  const students = rows.filter((row) => row.role !== 'ADMIN')
  const approved = students.filter((row) => row.status === 'APPROVED')
  const totalCertificates = rows.reduce((sum, row) => sum + row.certificateCount, 0)

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="المشاركين" value={approved.length} hint={`${students.length} حساب على المنصة`} icon={<IconUsers className="h-5 w-5" />} />
        <Stat label="طلبات مستنية" value={pendingCount} icon={<IconClock className="h-5 w-5" />} tone="ember" />
        <Stat label="شهادات مرفوعة" value={totalCertificates} icon={<IconCap className="h-5 w-5" />} />
        <Stat label="بوستات محتاجة مراجعة" value={flaggedPosts} icon={<IconFlag className="h-5 w-5" />} tone="electric" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/admin/requests" className="btn-primary text-xs">
          راجع طلبات الانضمام
        </Link>
        <Link href="/admin/users" className="btn-ghost text-xs">
          كل المستخدمين
        </Link>
        <a href="/api/admin/export?table=participants" className="btn-ghost text-xs">
          نزّل بيانات المشاركين
        </a>
        <Link href="/admin/settings" className="btn-ghost text-xs">
          عدّل قيم النقاط
        </Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="card-pad">
          <SectionHeading
            title="طلبات مستنية"
            subtitle="بيانات المتقدم ولينك LinkedIn بتاعه"
            action={
              <Link href="/admin/requests" className="text-xs font-semibold text-electric hover:underline">
                كل الطلبات
              </Link>
            }
          />

          {pendingRequests.length === 0 ? (
            <EmptyState
              pose={<Zono pose="laughing" className="h-24" />}
              title="مفيش طلبات مستنية"
              body="كل الطلبات اتراجعت. أول ما حد يبعت طلب جديد هتلاقيه هنا."
            />
          ) : (
            <ul className="space-y-2">
              {pendingRequests.map((request) => (
                <li key={request.id} className="rounded-xl border border-line-soft bg-night/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{request.name}</p>
                      <p dir="ltr" className="truncate text-start text-xs text-ink-dim">
                        {request.email}
                      </p>
                    </div>
                    <Badge tone="warning">{timeAgo(request.createdAt)}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    المسار: <span className="track-name">{request.trackName ?? 'لسه مش محدد'}</span>
                  </p>
                  <a
                    href={request.linkedinUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    dir="ltr"
                    className="mt-1 block truncate text-start text-xs font-semibold text-electric hover:underline"
                  >
                    {request.linkedinUrl}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="card-pad">
          <SectionHeading title="آخر الشهادات" subtitle="اللي اترفع في الدفعة" />

          {certificates.length === 0 ? (
            <EmptyState pose={<Zono pose="mapAhead" className="h-24" />} title="مفيش شهادات" body="لسه محدش رفع شهادة." />
          ) : (
            <ul className="divide-y divide-line-soft">
              {certificates.map((certificate) => (
                <li key={certificate.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="track-name truncate text-sm font-semibold text-ink">{certificate.title}</p>
                    <p className="text-xs text-ink-dim">
                      {certificate.user.name} · {timeAgo(certificate.createdAt)}
                    </p>
                  </div>
                  <Badge tone="ember">+{certificate.points}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
