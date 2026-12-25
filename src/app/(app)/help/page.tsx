import { requireApprovedUser } from '@/lib/auth'
import { pageMeta } from '@/lib/i18n/meta'
import { prisma } from '@/lib/db'
import { getSettings } from '@/lib/progress'
import { formatDate } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle, Stat } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { ZonoMoment } from '@/components/ZonoMoment'
import { HelpForm } from '@/components/forms/HelpForm'
import { IconHandshake, IconStar, IconChart } from '@/components/icons'
import { helpLine } from '@/lib/zono'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('ساعد زميل', "Help a colleague")
}

export default async function HelpPage() {
  const user = await requireApprovedUser()
  const { t, locale } = await getI18n()
  const [entries, settings] = await Promise.all([
    prisma.helpEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
    getSettings(),
  ])

  const points = entries.reduce((sum, entry) => sum + entry.points, 0)

  return (
    <div>
      <PageTitle title={t('help.title')} subtitle={t('help.subtitle')} />

      <ZonoMoment locale={locale} className="mb-6" pose="hammer" line={helpLine(t, entries.length, points)} />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Stat label={t('help.statPoints')} value={points} tone="ember" icon={<IconHandshake className="h-5 w-5" />} />
        <Stat label={t('help.statCount')} value={entries.length} icon={<IconChart className="h-5 w-5" />} />
        <Stat label={t('help.statPer')} value={settings.helpPoints} hint={t('help.statPerHint')} icon={<IconStar className="h-5 w-5" />} tone="electric" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Card className="card-pad h-fit">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('help.new')}</h2>
          <HelpForm points={settings.helpPoints} locale={locale} />
        </Card>

        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('help.mine')}</h2>

          {entries.length === 0 ? (
            <EmptyState
              pose={<Zono pose="thumbsUp" className="h-36" />}
              title={t('help.emptyTitle')}
              body={t('help.emptyBody')}
            />
          ) : (
            <ul className="space-y-2">
              {entries.map((entry) => (
                <li key={entry.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">
                        {entry.helpedName ? t('help.helped', { name: entry.helpedName }) : t('help.someone')}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{entry.description}</p>
                    </div>
                    <Badge tone="ember">+{entry.points}</Badge>
                  </div>
                  <p className="mt-2 text-[11px] text-ink-dim">{formatDate(entry.createdAt, locale)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
