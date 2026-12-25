import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { requireApprovedUser } from '@/lib/auth'
import { getLeaderboard } from '@/lib/progress'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { Medal } from '@/components/icons'
import { getI18n } from '@/lib/i18n/server'
import { getWeekTop } from '@/lib/weekly'
import { WeekTopBlock } from '@/components/WeekTopBlock'

export async function generateMetadata() {
  return pageMeta('المتصدرين', "Leaderboard")
}

type Sort = 'xp' | 'certs' | 'help'

function sortRows<T extends { totalPoints: number; certificateCount: number; helpPoints: number }>(rows: T[], sort: Sort): T[] {
  const key = (row: T) => (sort === 'certs' ? row.certificateCount : sort === 'help' ? row.helpPoints : row.totalPoints)
  return [...rows].sort((a, b) => key(b) - key(a) || b.totalPoints - a.totalPoints || a.certificateCount - b.certificateCount)
}

function Cup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M8 4h8v4a4 4 0 0 1-8 0V4Z" strokeLinejoin="round" />
      <path d="M8 5H5.5A2.5 2.5 0 0 0 8 9.5M16 5h2.5A2.5 2.5 0 0 1 16 9.5" strokeLinecap="round" />
      <path d="M12 12v4m-3 4h6m-6 0c0-2 1.3-4 3-4s3 2 3 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ by?: string }> }) {
  const { by } = await searchParams
  const user = await requireApprovedUser()
  const { t, locale } = await getI18n()
  const [rows, weekTop] = await Promise.all([getLeaderboard(), getWeekTop(locale)])

  const sort: Sort = by === 'certs' ? 'certs' : by === 'help' ? 'help' : 'xp'
  const ranked = sortRows(rows, sort).map((row, index) => ({ ...row, rank: index + 1 }))
  const mine = ranked.find((row) => row.userId === user.id)
  const metric = (row: (typeof ranked)[number]) =>
    sort === 'certs' ? row.certificateCount : sort === 'help' ? row.helpPoints : row.totalPoints

  const top = ranked.slice(0, 3)
  const podium = [top[1], top[0], top[2]].filter(Boolean)

  const tabs: { key: Sort; label: string }[] = [
    { key: 'xp', label: t('lb.byXp') },
    { key: 'certs', label: t('lb.byCerts') },
    { key: 'help', label: t('lb.byHelp') },
  ]

  return (
    <div>
      <PageTitle title={t('lb.title')} subtitle={t('lb.subtitle')} />

      <WeekTopBlock
        data={weekTop}
        title={t('post.headline')}
        note={t('post.refreshNote')}
        feedLabel={t('post.downloadFeed')}
        storyLabel={t('post.downloadStory')}
        linkedinLabel={t('post.downloadLinkedin')}
        square={{ congrats: t('post.congrats'), qrCaption: t('post.qrCaption') }}
        qr="/brand/techzone-qr.png"
        qrNote={null}
        labels={{
          dir: locale === 'ar' ? 'rtl' : 'ltr',
          chip: t('post.chip'),
          headline: t('post.headline'),
          countLine: t('post.countLine', { scored: weekTop.scoredCount, cohort: weekTop.cohortSize }),
          emptyLine: t('post.emptyLine'),
          gapLine: t('post.gapLine'),
          pointsWord: t('post.pointsWord'),
          breakdown: t('post.breakdown'),
          breakdownWords: {
            certOne: t('post.certOne'),
            certMany: t('post.certMany'),
            help: t('post.helpWord'),
            contribOne: t('post.contribOne'),
            contribMany: t('post.contribMany'),
          },
          zonoLine: t('zono.post.line'),
          footer: t('post.footer'),
          download: t('post.download'),
          hint: t('post.hint'),
          error: t('post.error'),
          formatName: t('post.feed'),
        }}
      />

      {top.length > 0 && (
        <Card className="card-pad relative mb-6 overflow-hidden border-ember/25">
          <div className="relative flex flex-wrap items-center gap-5">
            <Zono pose="winner" className="h-32 w-auto shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-ember">{t('lb.heroKicker')}</p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
                {t('lb.heroLine', { names: top.map((row) => row.name).join(locale === 'en' ? ', ' : '، ') })}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">{t('lb.heroBody')}</p>
            </div>
          </div>
        </Card>
      )}

      {podium.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
          {podium.map((row) => {
            const first = row.rank === 1
            return (
              <Card
                key={row.userId}
                className={`card-pad relative text-center ${first ? 'border-ember/40 bg-ember/[0.06] pb-7 pt-7 sm:order-2' : row.rank === 2 ? 'sm:order-1' : 'sm:order-3'}`}
              >
                <div className={`mx-auto grid place-items-center rounded-full border ${first ? 'h-14 w-14 border-ember/50 bg-ember/15 text-ember' : 'h-11 w-11 border-line bg-panel-soft text-ink-muted'}`}>
                  {first ? <Cup className="h-7 w-7" /> : <Medal rank={row.rank} />}
                </div>
                <p className="mt-3 truncate font-display font-bold text-ink">{row.name}</p>
                <p className={`mt-1 font-display text-2xl font-bold ${first ? 'text-ember' : 'text-ink'}`}>{row.totalPoints}</p>
                <p className="text-xs text-ink-muted">{t('common.points')}</p>
                {row.userId === user.id && (
                  <span className="mt-2 inline-block">
                    <Badge tone="electric">{t('lb.you')}</Badge>
                  </span>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card className="card-pad">
          <p className="text-sm text-ink-muted">{t('lb.yourRank')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-ember">#{mine?.rank ?? '—'}</p>
        </Card>
        <Card className="card-pad">
          <p className="text-sm text-ink-muted">{t('lb.yourPoints')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{mine?.totalPoints ?? 0}</p>
        </Card>
        <Card className="card-pad">
          <p className="text-sm text-ink-muted">{t('lb.people')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{ranked.length}</p>
        </Card>
      </div>

      {ranked.length === 0 ? (
        <EmptyState pose={<Zono pose="laughing" className="h-36" />} title={t('lb.emptyTitle')} body={t('lb.emptyBody')} />
      ) : (
        <details className="group">
          <summary className="btn-ghost inline-flex cursor-pointer list-none items-center gap-2 px-5 py-2.5 text-sm font-semibold">
            <span className="group-open:hidden">{t('lb.showAll')}</span>
            <span className="hidden group-open:inline">{t('lb.hideAll')}</span>
            <svg viewBox="0 0 24 24" className="h-4 w-4 transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>

          <div className="mt-4">
            <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-line bg-panel/60 p-1">
              {tabs.map((tab) => (
                <Link
                  key={tab.key}
                  href={tab.key === 'xp' ? '/leaderboard' : `/leaderboard?by=${tab.key}`}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    sort === tab.key ? 'bg-electric text-white shadow-lg shadow-electric/25' : 'text-ink-muted hover:bg-panel-soft hover:text-ink'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full min-w-[36rem] text-start text-sm">
                <thead className="bg-panel-soft text-xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3 text-start font-semibold">{t('lb.rank')}</th>
                    <th className="px-4 py-3 text-start font-semibold">{t('lb.name')}</th>
                    <th className="px-4 py-3 text-start font-semibold">{t('lb.certs')}</th>
                    <th className="px-4 py-3 text-start font-semibold">{t('lb.helpPoints')}</th>
                    <th className="px-4 py-3 text-start font-semibold">{t('lb.total')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {ranked.map((row) => (
                    <tr key={row.userId} className={row.userId === user.id ? 'bg-electric-soft/60' : ''}>
                      <td className="px-4 py-3 font-bold text-ink">
                        <Medal rank={row.rank} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-ink">{row.name}</span>
                        {row.userId === user.id ? (
                          <span className="ms-2">
                            <Badge tone="electric">{t('lb.you')}</Badge>
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{row.certificateCount}</td>
                      <td className="px-4 py-3 text-ink-muted">{row.helpPoints}</td>
                      <td className="px-4 py-3 font-bold text-ember">{row.totalPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            {mine && ranked.length > 6 ? (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-electric/40 bg-electric-soft px-4 py-3 text-sm">
                <span className="font-semibold text-ink">
                  {t('lb.yourPosition')}: #{mine.rank} {t('lb.ofPeople', { n: ranked.length })}
                </span>
                <span className="font-bold text-ember">
                  {metric(mine)} {sort === 'xp' ? t('common.points') : ''}
                </span>
              </div>
            ) : null}
          </div>
        </details>
      )}
    </div>
  )
}
