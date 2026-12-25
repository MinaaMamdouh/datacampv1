import { requireApprovedUser } from '@/lib/auth'
import { pageMeta } from '@/lib/i18n/meta'
import { prisma } from '@/lib/db'
import { formatDate } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { ZonoMoment } from '@/components/ZonoMoment'
import { postsLine } from '@/lib/zono'
import { PostForm } from '@/components/forms/PostForm'
import { REVIEW_REASON_LABELS } from '@/lib/types'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('بوستاتي', "My posts")
}

export default async function PostsPage() {
  const user = await requireApprovedUser()
  const { t, locale } = await getI18n()

  const posts = await prisma.post.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <PageTitle title={t('posts.title')} subtitle={t('posts.subtitle')} />

      {posts.length > 0 ? <ZonoMoment locale={locale} className="mb-4" pose="laughing" line={postsLine(t, posts.length)} /> : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Card className="card-pad h-fit">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('posts.new')}</h2>
          <PostForm locale={locale} />
        </Card>

        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('posts.mine', { n: posts.length })}</h2>

          {posts.length === 0 ? (
            <EmptyState
              pose={<Zono pose="lightbulb" className="h-36" />}
              title={t('posts.emptyTitle')}
              body={t('posts.emptyBody')}
            />
          ) : (
            <ul className="space-y-2">
              {posts.map((post) => (
                <li key={post.id} className="card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      dir="ltr"
                      className="min-w-0 flex-1 truncate text-start text-xs font-semibold text-electric hover:underline"
                    >
                      {post.url}
                    </a>
                    {post.needsReview ? (
                      <Badge tone="warning">{t('posts.needsReview')}</Badge>
                    ) : (
                      <Badge tone="success">{t('posts.verified')}</Badge>
                    )}
                  </div>

                  {post.needsReview && post.reviewReason ? (
                    <p className="mt-2 text-xs text-amber-300/90">
                      {REVIEW_REASON_LABELS[post.reviewReason] ?? t('posts.needsReview')}
                    </p>
                  ) : null}

                  <p className="mt-2 text-[11px] text-ink-dim">{formatDate(post.createdAt, locale)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
