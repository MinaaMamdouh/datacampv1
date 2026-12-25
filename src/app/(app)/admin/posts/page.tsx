import { prisma } from '@/lib/db'
import { requireModerator } from '@/lib/auth'
import { resolvePostAction } from '@/app/actions'
import { formatDate } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { REVIEW_REASON_LABELS } from '@/lib/types'

export default async function AdminPostsPage() {
  await requireModerator()

  // No email here either: the reviewer checks the link against the profile slug.
  const posts = await prisma.post.findMany({
    include: { user: { select: { name: true, linkedinSlug: true, memberNo: true } } },
    orderBy: [{ needsReview: 'desc' }, { createdAt: 'desc' }],
  })

  const flagged = posts.filter((post) => post.needsReview)

  return (
    <div>
      <PageTitle
        title="البوستات"
        subtitle="بوستات الإنجاز على LinkedIn. البوست اللي سلاجه مش زي سلاج بروفايل صاحبه بيتعلّم هنا لحد ما تراجعه."
        action={
          <a href={`/api/admin/export?table=submissions`} className="btn-ghost text-xs">
            نزّل البوستات CSV
          </a>
        }
      />

      {flagged.length > 0 ? (
        <Card className="card-pad mb-4 border-amber-500/40 bg-amber-500/5">
          <p className="text-sm font-bold text-amber-300">{flagged.length} بوست محتاج مراجعة</p>
          <p className="mt-1 text-xs text-amber-200/80">راجع اللينك، وبعدها دوس "تم المراجعة" عشان الفلاج يتشال.</p>
        </Card>
      ) : null}

      {posts.length === 0 ? (
        <EmptyState pose={<Zono pose="laughing" className="h-32" />} title="مفيش بوستات" body="لسه محدش سجل بوست إنجاز." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-start text-sm">
            <thead className="bg-panel-soft text-xs text-ink-muted">
              <tr>
                <th className="px-3 py-3 text-start font-semibold">المشارك</th>
                <th className="px-3 py-3 text-start font-semibold">لينك البوست</th>
                <th className="px-3 py-3 text-start font-semibold">الحالة</th>
                <th className="px-3 py-3 text-start font-semibold">التاريخ</th>
                <th className="px-3 py-3 text-start font-semibold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-ink">{post.user.name}</p>
                    <p dir="ltr" className="text-start text-xs text-ink-dim">
                      /in/{post.user.linkedinSlug ?? '—'}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      dir="ltr"
                      className="block max-w-[22rem] truncate text-start text-xs font-semibold text-electric hover:underline"
                    >
                      {post.url}
                    </a>
                    {post.slug ? (
                      <p dir="ltr" className="mt-0.5 text-start text-[11px] text-ink-dim">
                        slug: {post.slug}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">
                    {post.needsReview ? (
                      <div>
                        <Badge tone="warning">محتاج مراجعة</Badge>
                        <p className="mt-1 text-[11px] text-amber-200/80">
                          {post.reviewReason ? REVIEW_REASON_LABELS[post.reviewReason] ?? post.reviewReason : ''}
                        </p>
                      </div>
                    ) : (
                      <Badge tone="success">متأكد منه</Badge>
                    )}
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-muted">{formatDate(post.createdAt)}</td>
                  <td className="px-3 py-3">
                    {post.needsReview ? (
                      <form action={resolvePostAction}>
                        <input type="hidden" name="postId" value={post.id} />
                        <button type="submit" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500/20">
                          تم المراجعة
                        </button>
                      </form>
                    ) : (
                      <span className="text-xs text-ink-dim">—</span>
                    )}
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
