import { prisma } from '@/lib/db'
import { pageMeta } from '@/lib/i18n/meta'
import { requireModerator } from '@/lib/auth'
import { reviewCertificateAction } from '@/app/actions'
import { formatDate, timeAgo } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'

export async function generateMetadata() {
  return pageMeta('التحقق من الشهادات', "Certificate verification")
}

// A reviewer, admin or moderator. The student rows are read with a name and a
// member number only: no email and no other account field is selected, so a
// moderator cannot receive one even by looking at the page source.
const reviewerSelect = { name: true, memberNo: true } as const

export default async function AdminVerificationPage() {
  await requireModerator()

  const pending = await prisma.certificate.findMany({
    where: { verification: 'PENDING' },
    select: {
      id: true,
      title: true,
      code: true,
      createdAt: true,
      issuedAt: true,
      reviewNote: true,
      user: { select: reviewerSelect },
      track: { select: { name: true } },
      course: { select: { name: true } },
    },
    orderBy: { createdAt: 'asc' },
  })

  const recent = await prisma.certificate.findMany({
    where: { verification: { in: ['VERIFIED', 'REJECTED'] } },
    select: { id: true, title: true, code: true, verification: true, user: { select: reviewerSelect } },
    orderBy: { createdAt: 'desc' },
    take: 8,
  })

  return (
    <div>
      <PageTitle
        title="التحقق من الشهادات"
        subtitle="الشهادات اللي النظام مش قادر يتأكد منها بتروح هنا بالكود بتاعها. راجعها وقرر: متحققة أو مرفوضة. الشهادة المتحققة بس هي اللي بتتحسب في التقدم والنقاط."
      />

      {pending.length === 0 ? (
        <EmptyState
          pose={<Zono pose="thumbsUp" className="h-32" />}
          title="مفيش شهادات مستنية"
          body="كل الشهادات اتراجعت. أول ما طالب يرفع شهادة محتاجة مراجعة هتلاقيها هنا."
        />
      ) : (
        <div className="space-y-3">
          {pending.map((certificate) => (
            <Card key={certificate.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="track-name text-base font-bold text-ink">{certificate.title}</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {certificate.user.name}
                    {certificate.user.memberNo ? ` · ${certificate.user.memberNo}` : ''} · {certificate.track?.name ?? 'من غير مسار'}
                    {certificate.course ? ` · ${certificate.course.name}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-ink-dim">
                    اترفعت {timeAgo(certificate.createdAt)} ({formatDate(certificate.createdAt)}) · التاريخ على الشهادة{' '}
                    {formatDate(certificate.issuedAt)}
                  </p>
                  <p dir="ltr" className="mt-2 inline-block rounded-lg border border-line bg-night/60 px-2.5 py-1 text-start text-xs font-bold text-electric">
                    {certificate.code ?? '—'}
                  </p>
                  {certificate.reviewNote ? (
                    <p className="mt-1 text-[11px] text-ink-dim">سبب التوقف: {certificate.reviewNote}</p>
                  ) : null}
                </div>

                <a
                  href={`/api/certificates/${certificate.id}/file`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn-ghost px-3 py-1.5 text-xs"
                >
                  افتح الملف
                </a>
              </div>

              <div className="mt-4 flex flex-wrap items-end gap-2">
                <form action={reviewCertificateAction} className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="id" value={certificate.id} />
                  <input type="hidden" name="decision" value="verify" />
                  <input name="reviewNote" className="input max-w-xs" placeholder="ملاحظة (اختياري)" />
                  <button type="submit" className="btn-primary">
                    متحققة — احسبها
                  </button>
                </form>
                <form action={reviewCertificateAction}>
                  <input type="hidden" name="id" value={certificate.id} />
                  <input type="hidden" name="decision" value="reject" />
                  <button type="submit" className="btn-ghost">
                    ارفض
                  </button>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-3 mt-8 font-display text-lg font-bold text-ink">آخر القرارات</h2>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-start text-sm">
          <thead className="bg-panel-soft text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">الشهادة</th>
              <th className="px-4 py-3 text-start font-semibold">الطالب</th>
              <th className="px-4 py-3 text-start font-semibold">الكود</th>
              <th className="px-4 py-3 text-start font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {recent.map((certificate) => (
              <tr key={certificate.id}>
                <td className="px-4 py-3 font-semibold text-ink">{certificate.title}</td>
                <td className="px-4 py-3 text-ink-muted">{certificate.user.name}</td>
                <td dir="ltr" className="px-4 py-3 text-start text-xs text-ink-dim">
                  {certificate.code ?? '—'}
                </td>
                <td className="px-4 py-3">
                  {certificate.verification === 'VERIFIED' ? (
                    <Badge tone="success">متحققة</Badge>
                  ) : (
                    <Badge tone="danger">مرفوضة</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
