import Link from 'next/link'
import { prisma } from '@/lib/db'
import { timeAgo } from '@/lib/format'
import { Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { IconCap, IconFlag, IconUsers } from '@/components/icons'

/**
 * What a moderator sees instead of the admin overview.
 *
 * The admin overview counts join requests, shows the applicants' emails and
 * links to the CSV exports. A moderator gets the three queues they are
 * allowed to work, read from queries that select a name and a member number
 * and nothing else.
 */
export async function ModeratorOverview({ name }: { name: string }) {
  const [certificates, contributions, posts, certCount, contributionCount, postCount] = await Promise.all([
    prisma.certificate.findMany({
      where: { verification: 'PENDING' },
      select: { id: true, title: true, createdAt: true, user: { select: { name: true, memberNo: true } } },
      orderBy: { createdAt: 'asc' },
      take: 4,
    }),
    prisma.contribution.findMany({
      where: { status: 'PENDING' },
      select: { id: true, title: true, createdAt: true, user: { select: { name: true, memberNo: true } } },
      orderBy: { createdAt: 'asc' },
      take: 4,
    }),
    prisma.post.findMany({
      where: { needsReview: true },
      select: { id: true, url: true, createdAt: true, user: { select: { name: true } } },
      orderBy: { createdAt: 'asc' },
      take: 4,
    }),
    prisma.certificate.count({ where: { verification: 'PENDING' } }),
    prisma.contribution.count({ where: { status: 'PENDING' } }),
    prisma.post.count({ where: { needsReview: true } }),
  ])

  return (
    <div>
      <p className="mb-4 text-sm text-ink-muted">
        أهلاً {name}. دي الحاجات المستنية مراجعة من الدفعة.
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="شهادات مستنية تحقق" value={certCount} icon={<IconCap className="h-5 w-5" />} tone="ember" />
        <Stat label="مساهمات مستنية" value={contributionCount} icon={<IconUsers className="h-5 w-5" />} />
        <Stat label="بوستات محتاجة مراجعة" value={postCount} icon={<IconFlag className="h-5 w-5" />} tone="electric" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="card-pad">
          <SectionHeading
            title="التحقق من الشهادات"
            subtitle="أقدم اللي مستني"
            action={
              <Link href="/admin/verification" className="text-xs font-semibold text-electric hover:underline">
                افتح
              </Link>
            }
          />
          {certificates.length === 0 ? (
            <EmptyState pose={<Zono pose="thumbsUp" className="h-20" />} title="مفيش شهادات مستنية" body="كل الشهادات اتراجعت." />
          ) : (
            <ul className="space-y-2">
              {certificates.map((row) => (
                <li key={row.id} className="rounded-xl border border-line-soft bg-night/40 p-2.5">
                  <p className="track-name truncate text-sm font-semibold text-ink">{row.title}</p>
                  <p className="mt-0.5 text-xs text-ink-dim">
                    {row.user.name}
                    {row.user.memberNo ? ` · ${row.user.memberNo}` : ''} · {timeAgo(row.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="card-pad">
          <SectionHeading
            title="ساعد غيرك"
            subtitle="مساهمات مستنية"
            action={
              <Link href="/admin/contributions" className="text-xs font-semibold text-electric hover:underline">
                افتح
              </Link>
            }
          />
          {contributions.length === 0 ? (
            <EmptyState pose={<Zono pose="laughing" className="h-20" />} title="مفيش مساهمات" body="كل المساهمات اتراجعت." />
          ) : (
            <ul className="space-y-2">
              {contributions.map((row) => (
                <li key={row.id} className="rounded-xl border border-line-soft bg-night/40 p-2.5">
                  <p className="truncate text-sm font-semibold text-ink">{row.title}</p>
                  <p className="mt-0.5 text-xs text-ink-dim">
                    {row.user.name}
                    {row.user.memberNo ? ` · ${row.user.memberNo}` : ''} · {timeAgo(row.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="card-pad">
          <SectionHeading
            title="البوستات"
            subtitle="لينكات محتاجة مراجعة"
            action={
              <Link href="/admin/posts" className="text-xs font-semibold text-electric hover:underline">
                افتح
              </Link>
            }
          />
          {posts.length === 0 ? (
            <EmptyState pose={<Zono pose="mapAhead" className="h-20" />} title="مفيش بوستات" body="مفيش لينك محتاج مراجعة." />
          ) : (
            <ul className="space-y-2">
              {posts.map((row) => (
                <li key={row.id} className="rounded-xl border border-line-soft bg-night/40 p-2.5">
                  <p className="text-sm font-semibold text-ink">{row.user.name}</p>
                  <p className="mt-0.5 text-xs text-ink-dim">{timeAgo(row.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-ink-dim">
        <Badge tone="electric">موديريتور</Badge>
        الإيميلات وطلبات الانضمام والإعدادات وتصدير CSV مش متاحة لدور المراجعة.
      </p>
    </div>
  )
}
