import { prisma } from '@/lib/db'
import { pageMeta } from '@/lib/i18n/meta'
import { requireModerator } from '@/lib/auth'
import { isAdmin } from '@/lib/roles'
import { approveRecognitionAction, generateWeeklyRecognitionAction, releaseRecognitionAction } from '@/app/actions'
import { formatDate } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'

export async function generateMetadata() {
  return pageMeta('شهادات التقدير', "Recognition certificates")
}

export default async function AdminRecognitionPage() {
  const reviewer = await requireModerator()

  const rows = await prisma.certificate.findMany({
    where: { kind: { in: ['WEEKLY_TOP', 'TRACK_COMPLETE'] } },
    select: {
      id: true,
      kind: true,
      title: true,
      code: true,
      points: true,
      awardedFor: true,
      verification: true,
      releasedAt: true,
      createdAt: true,
      user: { select: { name: true, memberNo: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const waiting = rows.filter((row) => row.verification === 'PENDING')
  const approved = rows.filter((row) => row.verification === 'VERIFIED' && !row.releasedAt)
  const released = rows.filter((row) => row.releasedAt)

  const block = (title: string, body: string, items: typeof rows, mode: 'approve' | 'release' | 'done') => (
    <section className="mt-6">
      <h2 className="mb-2 font-display text-lg font-bold text-ink">{title}</h2>
      <p className="mb-3 max-w-2xl text-sm leading-relaxed text-ink-muted">{body}</p>
      {items.length === 0 ? (
        <p className="text-sm text-ink-muted">مفيش حاجة هنا دلوقتي.</p>
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <Card key={row.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="electric">{row.kind === 'WEEKLY_TOP' ? 'أفضل أداء في الأسبوع' : 'إتمام مسار'}</Badge>
                    <span className="text-xs text-ink-muted">{formatDate(row.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 font-semibold text-ink">
                    {row.user.name}
                    {row.user.memberNo ? <span className="text-xs font-normal text-ink-dim"> · {row.user.memberNo}</span> : null}
                  </p>
                  <p className="text-sm text-ink-muted">{row.title}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    الكود: <span className="font-mono text-ink">{row.code}</span> · النقاط: {row.points}
                    {row.awardedFor ? ` · ${row.awardedFor}` : ''}
                  </p>
                </div>
                {mode === 'approve' && (
                  <form action={approveRecognitionAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="btn-primary px-4 py-2 text-sm">اعتماد</button>
                  </form>
                )}
                {mode === 'release' && (
                  <form action={releaseRecognitionAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="btn-primary px-4 py-2 text-sm">إصدار للطالب</button>
                  </form>
                )}
                {mode === 'done' && <Badge tone="success">اتصدرت</Badge>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  )

  return (
    <div>
      <PageTitle
        title="شهادات التقدير"
        subtitle="شهادات بتصدرها TechZone نفسها: واحدة لأفضل أداء كل أسبوع، وواحدة لما طالب يخلص كل كورسات مسار. بتتولد مستنية اعتمادك، ومش بتتحسب في نقاط الطالب غير لما تعتمدها وتصدرها."
      />

      {isAdmin(reviewer.role) ? (
      <Card className="card-pad">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-ink">توليد شهادة أفضل أداء للأسبوع اللي فات</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              بتحسب نقاط الشهادات والمساعدة في الأسبوع اللي فات، وبتعمل شهادة لللي في القمة. لو الأسبوع اتولد قبل كده مش هيتكرر.
            </p>
          </div>
          <form action={generateWeeklyRecognitionAction}>
            <button className="btn-ghost px-4 py-2 text-sm">توليد</button>
          </form>
        </div>
      </Card>
      ) : null}

      {rows.length === 0 && (
        <div className="mt-6">
          <EmptyState
            pose={<Zono pose="thumbsUp" className="h-32" />}
            title="مفيش شهادات تقدير لسه"
            body="أول ما طالب يخلص مسار، أو لما تولد شهادة الأسبوع، هتلاقيها هنا مستنية اعتمادك."
          />
        </div>
      )}

      {block('مستنية اعتمادك', 'راجع اللي اتولد وتأكد إنه صح، وبعدين اعتمده. الاعتماد لوحده مش بيوصله.', waiting, 'approve')}
      {block('معتمدة ومستنية الإصدار', 'دي جاهزة. أول ما تصدرها بتظهر للطالب في شهاداته وبتتحسب في نقاطه.', approved, 'release')}
      {block('اتصدرت', 'شهادات الطلبة شافوها خلاص.', released, 'done')}
    </div>
  )
}
