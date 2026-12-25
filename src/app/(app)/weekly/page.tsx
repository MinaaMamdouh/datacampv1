import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { redirect } from 'next/navigation'
import { requireApprovedUser } from '@/lib/auth'
import { getWeekSummary } from '@/lib/weekly'
import { getI18n } from '@/lib/i18n/server'
import { Card, PageTitle, SectionHeading } from '@/components/ui'
import { WeeklyCard, type WeeklyLabels } from '@/components/WeeklyCard'

export async function generateMetadata() {
  return pageMeta('ملخص الأسبوع', "Week summary")
}

export default async function WeeklyPage() {
  const user = await requireApprovedUser()
  if (user.role === 'ADMIN') redirect('/admin')

  const { locale, t, dir } = await getI18n()
  const summary = await getWeekSummary(user.id, locale)

  const labels: WeeklyLabels = {
    dir,
    chip: t('week.chip'),
    heroLabel: t('week.heroLabel'),
    unit: t('week.unit'),
    certWord: t('week.certWord'),
    helpWord: t('week.helpWord'),
    contribWord: t('week.contribWord'),
    tileCerts: t('week.tileCerts'),
    tileTracks: t('week.tileTracks'),
    tileRank: t('week.tileRank'),
    of: t('dash.rankOf', { n: summary.cohortSize }),
    listTitle: t('week.listTitle'),
    listEmpty: t('week.listEmpty'),
    tracksTitle: t('week.tracksTitle'),
    tracksEmpty: t('week.tracksEmpty'),
    footer: t('week.footer'),
    download: t('week.download'),
    hint: t('week.hint'),
    error: t('week.error'),
  }

  return (
    <div>
      <PageTitle
        title={t('week.title')}
        subtitle={t('week.subtitle')}
        action={
          <a href={`/w/${user.id}/card/post?download=1`} download className="btn-ember">
            {t('week.download')}
          </a>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)] lg:items-start">
        <WeeklyCard data={summary} labels={labels} />

        <div className="space-y-4">
          <Card className="card-pad">
            <SectionHeading title={t('week.sourcesTitle')} />
            <ul className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                <span>{t('week.source1')}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />
                <span>{t('week.source2')}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />
                <span>{t('week.source3')}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                <span>{t('week.source4')}</span>
              </li>
            </ul>
          </Card>

          <Card className="card-pad text-sm leading-relaxed text-ink-muted">{t('week.private')}</Card>

          <Link href="/dashboard" className="btn-ghost">
            {t('nav.home')}
          </Link>
        </div>
      </div>
    </div>
  )
}
