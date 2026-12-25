import { requireApprovedUser } from '@/lib/auth'
import { pageMeta } from '@/lib/i18n/meta'
import { prisma } from '@/lib/db'
import { formatDate } from '@/lib/format'
import { Badge, Card, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { FeedbackForm } from '@/components/forms/FeedbackForm'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('رأيك', "Feedback")
}

export default async function FeedbackPage() {
  const user = await requireApprovedUser()
  const { t, locale } = await getI18n()
  const mine = await prisma.feedback.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } })

  return (
    <div>
      <PageTitle title={t('fb.title')} subtitle={t('fb.subtitle')} />

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card className="card-pad h-fit">
          <FeedbackForm locale={locale} />
        </Card>

        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('fb.mine')}</h2>
          {mine.length === 0 ? (
            <Card className="card-pad flex items-center gap-3">
              <Zono pose="mapAhead" className="h-16 w-auto" alt="" />
              <p className="text-sm text-ink-muted">{t('fb.emptyMine')}</p>
            </Card>
          ) : (
            <ul className="space-y-2">
              {mine.map((row) => (
                <li key={row.id} className="card p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink" dir="auto">
                    {row.body}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <Badge tone={row.consentUse ? 'success' : 'muted'}>
                      {row.consentUse ? t('fb.consented') : t('fb.readOnly')}
                    </Badge>
                    <Badge tone={row.useWhere === 'ADMIN_ONLY' ? 'muted' : 'electric'}>
                      {t(row.useWhere === 'LANDING' ? 'fb.whereLanding' : row.useWhere === 'SOCIAL' ? 'fb.whereSocial' : 'fb.whereAdminOnly')}
                    </Badge>
                    <span className="text-xs text-ink-muted">{t('fb.sentOn', { date: formatDate(row.createdAt, locale) })}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
