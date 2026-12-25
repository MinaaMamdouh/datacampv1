import { prisma } from '@/lib/db'
import { pageMeta } from '@/lib/i18n/meta'
import { requireModerator } from '@/lib/auth'
import { reviewContributionAction } from '@/app/actions'
import { Badge, Card, EmptyState, PageTitle, SectionHeading } from '@/components/ui'
import { Zono } from '@/components/Zono'

export async function generateMetadata() {
  return pageMeta('ساعد غيرك', "Help others")
}

const KIND_LABEL: Record<string, string> = { TEXT: 'نص', VIDEO: 'فيديو', LINK: 'لينك' }

export default async function AdminContributionsPage() {
  await requireModerator()

  // Name and member number only: the reviewer decides on the contribution, and
  // an email address is not part of that decision.
  const author = { select: { name: true, memberNo: true } } as const

  const [pending, reviewed] = await Promise.all([
    prisma.contribution.findMany({
      where: { status: 'PENDING' },
      include: { user: author },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.contribution.findMany({
      where: { status: { in: ['APPROVED', 'REJECTED'] } },
      include: { user: author },
      orderBy: { reviewedAt: 'desc' },
      take: 30,
    }),
  ])

  return (
    <div>
      <PageTitle
        title="ساعد غيرك"
        subtitle="المساهمات اللي الطلبة بعتوها. الموافقة بتنشرها لكل الدفعة وبتحسب لها النقاط مرة واحدة، والرفض لازم يكون له سبب يقراه الطالب."
      />

      <Card className="card-pad mb-4">
        <SectionHeading title="مستنية المراجعة" subtitle={`${pending.length} مساهمة`} />
        {pending.length === 0 ? (
          <EmptyState pose={<Zono pose="thumbsUp" className="h-28" />} title="مفيش مساهمات مستنية" body="كل حاجة اتراجعت. أول ما حد يبعت حاجة هتلاقيها هنا." />
        ) : (
          <ul className="mt-3 space-y-3">
            {pending.map((row) => (
              <li key={row.id} className="rounded-xl border border-line-soft bg-night/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{row.title}</p>
                  <span className="text-[11px] font-semibold text-ink-dim">
                    {KIND_LABEL[row.kind] ?? 'نص'} · {row.user.name}
                    {row.user.memberNo ? ` · ${row.user.memberNo}` : ''}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{row.description}</p>
                <p className="mt-2 whitespace-pre-line rounded-lg bg-panel-soft p-2 text-xs text-ink-muted" dir="auto">
                  {row.content}
                </p>
                <p className="mt-1 text-[11px] text-ink-dim">هيظهر باسم: {row.displayName || 'مساهم'}</p>

                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <form action={reviewContributionAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="decision" value="approve" />
                    <button type="submit" className="btn-primary px-4 py-2 text-sm">
                      موافقة ونشر
                    </button>
                  </form>
                  <form action={reviewContributionAction} className="flex items-end gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <input name="note" className="input w-64" placeholder="سبب الرفض (الطالب بيقراه)" />
                    <button type="submit" className="btn-ghost px-4 py-2 text-sm">
                      رفض
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-start text-sm">
          <thead className="bg-panel-soft text-xs text-ink-muted">
            <tr>
              <th className="px-3 py-3 text-start font-semibold">المساهمة</th>
              <th className="px-3 py-3 text-start font-semibold">الطالب</th>
              <th className="px-3 py-3 text-start font-semibold">الحالة</th>
              <th className="px-3 py-3 text-start font-semibold">النقاط</th>
              <th className="px-3 py-3 text-start font-semibold">ملاحظة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {reviewed.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-xs text-ink-dim">
                  مفيش مساهمات اتراجعت لسه.
                </td>
              </tr>
            ) : (
              reviewed.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-3 font-semibold text-ink">{row.title}</td>
                  <td className="px-3 py-3 text-xs text-ink-muted">{row.user.name}</td>
                  <td className="px-3 py-3">
                    <Badge tone={row.status === 'APPROVED' ? 'success' : 'danger'}>
                      {row.status === 'APPROVED' ? 'منشورة' : 'مرفوضة'}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-xs font-bold text-ember">{row.points}</td>
                  <td className="px-3 py-3 text-xs text-ink-dim">{row.reviewNote ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
