import { requireAdmin } from '@/lib/auth'
import { pageMeta } from '@/lib/i18n/meta'
import { prisma } from '@/lib/db'
import { formatDate } from '@/lib/format'
import { setFeedbackPublishedAction } from '@/app/actions'
import { Badge, Card, EmptyState, PageTitle, Stat } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('آراء الدفعة', "Cohort feedback")
}

// Admin only: the feedback is about the cohort, so the people being reviewed
// are not the ones reading it.
export default async function AdminFeedbackPage() {
  await requireAdmin()
  const { t, locale } = await getI18n()
  const rows = await prisma.feedback.findMany({
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true, email: true } } },
  })

  const consented = rows.filter((row) => row.consentUse).length
  const published = rows.filter((row) => row.publishedAt).length

  return (
    <div>
      <PageTitle title={t('adminfb.title')} subtitle={t('adminfb.subtitle')} />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat label={t('adminfb.total')} value={rows.length} />
        <Stat label={t('adminfb.consented')} value={consented} tone="electric" />
        <Stat label={t('adminfb.published')} value={published} tone="ember" />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          pose={<Zono pose="mapAhead" className="h-32" />}
          title={t('adminfb.emptyTitle')}
          body={t('adminfb.emptyBody')}
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => {
            const publishable = row.consentUse && row.useWhere !== 'ADMIN_ONLY'
            return (
              <li key={row.id}>
                <Card className="card-pad">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-ink" dir="auto">
                      {row.body}
                    </p>
                    <span className="shrink-0 text-xs text-ink-muted">{formatDate(row.createdAt, locale)}</span>
                  </div>

                  <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="text-ink-muted">{t('adminfb.consent')}</dt>
                      <dd className="mt-1">
                        <Badge tone={row.consentUse ? 'success' : 'warning'}>
                          {row.consentUse ? t('adminfb.consentYes') : t('adminfb.consentNo')}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">{t('adminfb.who')}</dt>
                      <dd className="mt-1 font-semibold text-ink">
                        {row.attribution === 'NAME' ? t('adminfb.byName', { name: row.user.name }) : t('adminfb.anon')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">{t('adminfb.where')}</dt>
                      <dd className="mt-1">
                        <Badge tone={row.useWhere === 'ADMIN_ONLY' ? 'muted' : 'electric'}>
                          {t(row.useWhere === 'LANDING' ? 'fb.whereLanding' : row.useWhere === 'SOCIAL' ? 'fb.whereSocial' : 'fb.whereAdminOnly')}
                        </Badge>
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <span className="text-xs text-ink-muted">{row.user.email}</span>
                    {publishable ? (
                      <form action={setFeedbackPublishedAction} className="ms-auto">
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="next" value={row.publishedAt ? '0' : '1'} />
                        <button type="submit" className={row.publishedAt ? 'btn-ghost text-xs' : 'btn-primary text-xs'}>
                          {row.publishedAt ? t('adminfb.unpublish') : t('adminfb.publish')}
                        </button>
                      </form>
                    ) : (
                      <span className="ms-auto text-xs text-ink-muted">{t('adminfb.blocked')}</span>
                    )}
                    {row.publishedAt ? <Badge tone="success">{t('adminfb.isPublished')}</Badge> : null}
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
