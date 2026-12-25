import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { updateHelpPointsAction } from '@/app/actions'
import { formatDate } from '@/lib/format'
import { Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'

export default async function AdminHelpPage() {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  await requireAdmin()

  const entries = await prisma.helpEntry.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <PageTitle
        title="المساعدات"
        subtitle="كل مساعدة سجلها مشارك، وتقدر تعدّل نقاطها لو محتاجة."
        action={
          <a href={`/api/admin/export?table=points`} className="btn-ghost text-xs">
            نزّل النقاط CSV
          </a>
        }
      />

      {entries.length === 0 ? (
        <EmptyState pose={<Zono pose="thumbsUp" className="h-32" />} title="مفيش مساعدات" body="لسه محدش سجل مساعدة." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-start text-sm">
            <thead className="bg-panel-soft text-xs text-ink-muted">
              <tr>
                <th className="px-3 py-3 text-start font-semibold">المشارك</th>
                <th className="px-3 py-3 text-start font-semibold">ساعد مين</th>
                <th className="px-3 py-3 text-start font-semibold">الوصف</th>
                <th className="px-3 py-3 text-start font-semibold">التاريخ</th>
                <th className="px-3 py-3 text-start font-semibold">النقاط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-ink">{entry.user.name}</p>
                    <p dir="ltr" className="text-start text-xs text-ink-dim">
                      {entry.user.email}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-muted">{entry.helpedName ?? '—'}</td>
                  <td className="max-w-[24rem] px-3 py-3 text-xs leading-relaxed text-ink-muted">{entry.description}</td>
                  <td className="px-3 py-3 text-xs text-ink-muted">{formatDate(entry.createdAt)}</td>
                  <td className="px-3 py-3">
                    <form action={updateHelpPointsAction} className="flex items-center gap-1">
                      <input type="hidden" name="id" value={entry.id} />
                      <input
                        name="points"
                        type="number"
                        min={0}
                        step={1}
                        defaultValue={entry.points}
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
