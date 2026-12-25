import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { updateCertificatePointsAction } from '@/app/actions'
import { formatDate } from '@/lib/format'
import { Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'

export default async function AdminCertificatesPage() {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  await requireAdmin()

  const certificates = await prisma.certificate.findMany({
    include: { user: { select: { name: true, email: true } }, track: true, course: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <PageTitle
        title="الشهادات المرفوعة"
        subtitle="كل شهادة ومن رفعها والمسار والكورس بتاعها، وتقدر تعدّل نقاط أي شهادة."
        action={
          <a href={`/api/admin/export?table=certificates`} className="btn-ghost text-xs">
            نزّل الشهادات CSV
          </a>
        }
      />

      {certificates.length === 0 ? (
        <EmptyState pose={<Zono pose="mapAhead" className="h-32" />} title="مفيش شهادات" body="لسه محدش رفع شهادة." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-start text-sm">
            <thead className="bg-panel-soft text-xs text-ink-muted">
              <tr>
                <th className="px-3 py-3 text-start font-semibold">الشهادة</th>
                <th className="px-3 py-3 text-start font-semibold">المشارك</th>
                <th className="px-3 py-3 text-start font-semibold">المسار / الكورس</th>
                <th className="px-3 py-3 text-start font-semibold">التاريخ</th>
                <th className="px-3 py-3 text-start font-semibold">الملف</th>
                <th className="px-3 py-3 text-start font-semibold">النقاط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {certificates.map((certificate) => (
                <tr key={certificate.id}>
                  <td className="px-3 py-3">
                    <p className="track-name font-semibold text-ink">{certificate.title}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-ink">{certificate.user.name}</p>
                    <p dir="ltr" className="text-start text-xs text-ink-dim">
                      {certificate.user.email}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-muted">
                    <p className="track-name">{certificate.track?.name ?? '—'}</p>
                    <p className="track-name text-ink-dim">{certificate.course?.name ?? ''}</p>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-muted">{formatDate(certificate.issuedAt)}</td>
                  <td className="px-3 py-3">
                    <a
                      href={`/api/certificates/${certificate.id}/file`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-xs font-semibold text-electric hover:underline"
                    >
                      افتح
                    </a>
                  </td>
                  <td className="px-3 py-3">
                    <form action={updateCertificatePointsAction} className="flex items-center gap-1">
                      <input type="hidden" name="id" value={certificate.id} />
                      <input
                        name="points"
                        type="number"
                        min={0}
                        step={1}
                        defaultValue={certificate.points}
                        dir="ltr"
                        className="input w-16 px-2 py-1 text-xs"
                      />
                      <button type="submit" className="rounded-lg border border-line px-2 py-1 text-[11px] font-bold text-ink-muted transition hover:bg-panel-hover">
                        حفظ
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
