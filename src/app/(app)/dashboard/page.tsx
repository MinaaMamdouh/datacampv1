import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { redirect } from 'next/navigation'
import { requireApprovedUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getLeaderboard, getProgress } from '@/lib/progress'
import { timeAgo } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle, ProgressBar, ProgressRing, SectionHeading, Stat } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { Celebration } from '@/components/Celebration'
import { ContributeSection } from '@/components/ContributeSection'
import { IconCap, IconHandshake, IconLink, IconStar } from '@/components/icons'
import { getI18n } from '@/lib/i18n/server'
import { dashboardLine, celebrationLine } from '@/lib/zono'

export async function generateMetadata() {
  return pageMeta('الرئيسية', "Home")
}

type Activity = {
  id: string
  kind: 'certificate' | 'help' | 'post'
  title: string
  meta?: string
  points?: number
  at: Date
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>
}) {
  const params = await searchParams
  const user = await requireApprovedUser()
  if (user.role === 'ADMIN') redirect('/admin')

  const { locale, t } = await getI18n()

  const [progress, leaderboard, certificates, helps, posts, cohortPosts, helpCount, celebrated] =
    await Promise.all([
      getProgress(user.id),
      getLeaderboard(),
      prisma.certificate.findMany({
        // Same rule as the totals: verified, and a TechZone recognition
        // certificate only once it has been released to the student.
        where: {
          userId: user.id,
          verification: 'VERIFIED',
          OR: [{ source: 'DATACAMP' }, { releasedAt: { not: null } }],
        },
        include: { track: true, course: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.helpEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.post.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.post.findMany({
        where: { user: { status: 'APPROVED' } },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 4,
      }),
      prisma.helpEntry.count({ where: { userId: user.id } }),
      params.new
        ? prisma.certificate.findFirst({ where: { id: params.new, userId: user.id } })
        : Promise.resolve(null),
    ])

  const firstName = user.name.split(' ')[0]
  const myRank = leaderboard.find((row) => row.userId === user.id)
  const topThree = leaderboard.slice(0, 3)
  const remaining = Math.max(0, progress.goal - progress.certificateCount)
  const zonoLine = dashboardLine(t, {
    certificateCount: progress.certificateCount,
    helpCount,
    goal: progress.goal,
    percent: progress.percent,
    rank: myRank?.rank ?? 0,
  })

  const activity: Activity[] = [
    ...certificates.map((cert) => ({
      id: `cert-${cert.id}`,
      kind: 'certificate' as const,
      title: cert.title,
      meta: cert.track?.name ?? t('dash.newCert'),
      points: cert.points,
      at: cert.createdAt,
    })),
    ...helps.map((help) => ({
      id: `help-${help.id}`,
      kind: 'help' as const,
      title: help.helpedName ? t('dash.helped', { name: help.helpedName }) : t('dash.helpedSome'),
      meta: help.description,
      points: help.points,
      at: help.createdAt,
    })),
    ...posts.map((post) => ({
      id: `post-${post.id}`,
      kind: 'post' as const,
      title: t('dash.postActivity'),
      meta: post.url,
      at: post.createdAt,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 6)

  const activeTracks = [...progress.tracks]
    .sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name))
    .slice(0, 5)

  return (
    <div>
      {celebrated ? <Celebration name={firstName} points={celebrated.points} line={celebrationLine(t, remaining)} /> : null}

      <PageTitle title={t('dash.title', { name: firstName })} subtitle={t('dash.subtitle')} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="card-pad lg:col-span-2">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex-1">
              <span className="chip">{t('dash.chip')}</span>
              <h2 className="mt-3 font-display text-2xl font-bold text-ink">{t('dash.heroTitle')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t('dash.heroBody', {
                  certs: progress.certificateCount,
                  goal: progress.goal,
                  tracks: progress.startedTracks,
                  help: helpCount,
                })}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/certificates/new" className="btn-ember">
                  {t('dash.upload')}
                </Link>
                <Link href="/tracks" className="btn-ghost">
                  {t('dash.seeTracks')}
                </Link>
                <Link href="/profile" className="btn-ghost">
                  {t('dash.profile')}
                </Link>
              </div>

              <div className="mt-4 rounded-xl border border-line-soft bg-night/45 px-3.5 py-2.5 text-sm leading-relaxed text-ink-muted">
                <span className="me-1 font-display font-bold text-ember">{t('zono.label')}</span>
                {zonoLine}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ProgressRing percent={progress.percent} size={132}>
                <span className="font-display text-2xl font-bold text-ink">{progress.percent}%</span>
                <span className="mt-0.5 text-[11px] text-ink-muted">
                  {progress.certificateCount} {t('common.of')} {progress.goal}
                </span>
              </ProgressRing>
              <Zono pose="waving" className="hidden h-36 w-auto sm:block lg:h-44" />
            </div>
          </div>
        </Card>

        <Card className="card-pad">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">{t('dash.rank')}</h2>
            <Link href="/leaderboard" className="text-xs font-semibold text-electric hover:underline">
              {t('dash.allLeaders')}
            </Link>
          </div>

          <div className="mt-3 flex items-end gap-2">
            <span className="font-display text-4xl font-bold text-ember">#{myRank?.rank ?? '—'}</span>
            <span className="pb-1 text-sm text-ink-muted">{t('dash.rankOf', { n: leaderboard.length })}</span>
          </div>

          <ul className="mt-4 space-y-2">
            {topThree.map((row, index) => (
              <li
                key={row.userId}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm ${
                  row.userId === user.id ? 'bg-electric-soft text-ink' : 'text-ink-muted'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full border border-line bg-night/60 text-[11px] font-bold text-ink-muted">{index + 1}</span>
                  <span className="font-semibold">{row.name}</span>
                </span>
                <span className="font-bold text-ink">{row.totalPoints}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Stat label={t('dash.statCerts')} value={progress.certificateCount} hint={t('dash.statCertsHint', { n: progress.certificatePoints })} icon={<IconCap className="h-5 w-5" />} />
        <Stat label={t('dash.statHelp')} value={progress.helpPoints} hint={t('dash.statHelpHint', { n: helpCount })} icon={<IconHandshake className="h-5 w-5" />} tone="ember" />
        <Stat label={t('dash.statTotal')} value={progress.totalPoints} hint={t('dash.statTotalHint')} icon={<IconStar className="h-5 w-5" />} tone="electric" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="card-pad">
          <div className="flex items-center gap-4">
            <Zono pose="winner" className="h-16 w-auto sm:h-20" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold text-ink">{t('card.dashTitle')}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t('card.dashBody')}</p>
            </div>
          </div>
          <Link href="/card" className="btn-ember mt-4 w-full">
            {t('card.dashCta')}
          </Link>
        </Card>

        <Card className="card-pad">
          <div className="flex items-center gap-4">
            <Zono pose="thumbsUp" className="h-16 w-auto sm:h-20" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold text-ink">{t('week.dashTitle')}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t('week.dashBody')}</p>
            </div>
          </div>
          <Link href="/weekly" className="btn-ghost mt-4 w-full">
            {t('week.cta')}
          </Link>
        </Card>

        <Card className="card-pad">
          <div className="flex items-center gap-4">
            <Zono pose="winner" className="h-16 w-auto sm:h-20" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold text-ink">{t('share.dashTitle')}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t('share.dashBody')}</p>
            </div>
          </div>
          <Link href={`/p/${user.id}`} className="btn-primary mt-4 w-full">
            {t('share.dashCta')}
          </Link>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="card-pad lg:col-span-2">
          <SectionHeading
            title={t('dash.tracksTitle')}
            subtitle={t('dash.tracksSubtitle')}
            action={
              <Link href="/tracks" className="btn-ghost text-xs">
                {t('dash.allTracks', { n: progress.tracks.length })}
              </Link>
            }
          />

          {activeTracks.length === 0 ? (
            <EmptyState
              pose={<Zono pose="mapAhead" className="h-32" />}
              title={t('dash.noTracksTitle')}
              body={t('dash.noTracksBody')}
            />
          ) : (
            <div className="space-y-2.5">
              {activeTracks.map((track) => (
                <Link
                  key={track.id}
                  href={`/tracks/${track.slug}`}
                  className="block rounded-xl border border-line-soft bg-night/40 p-3 transition hover:border-electric/50 hover:bg-panel-hover"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="track-name truncate text-sm font-semibold text-ink">{track.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-ink-muted">
                      {t('dash.courseOf', { done: track.certifiedCourses, total: track.courseCount })}
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar percent={track.percent} tone={track.done ? 'success' : 'electric'} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="card-pad">
          <SectionHeading title={t('dash.guideTitle')} />
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('dash.guideBody')}</p>
          <Link href="/tips" className="btn-ghost mt-3 inline-flex px-4 py-2 text-sm">
            {t('dash.guideCta')}
          </Link>
        </Card>

        <Card className="card-pad">
          <SectionHeading title={t('prof.history')} />
          {activity.length === 0 ? (
            <EmptyState
              pose={<Zono pose="laughing" className="h-28" />}
              title={t('dash.noActivityTitle')}
              body={t('dash.noActivityBody')}
            />
          ) : (
            <ul className="space-y-3">
              {activity.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-panel-soft">
                    {item.kind === 'certificate' ? <IconCap className="h-4 w-4 text-electric" /> : item.kind === 'help' ? <IconHandshake className="h-4 w-4 text-ember" /> : <IconLink className="h-4 w-4 text-ink-muted" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                    {item.meta ? <p className="truncate text-xs text-ink-dim">{item.meta}</p> : null}
                    <p className="mt-0.5 text-[11px] text-ink-dim">{timeAgo(item.at, locale)}</p>
                  </div>
                  {item.points ? <span className="shrink-0 text-xs font-bold text-ember">+{item.points}</span> : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ContributeSection />

      <Card className="card-pad mt-4">
        <SectionHeading
          title={t('dash.cohortTitle')}
          subtitle={t('dash.cohortSubtitle')}
          action={
            <Link href="/posts" className="btn-ghost text-xs">
              {t('dash.myPosts')}
            </Link>
          }
        />

        {cohortPosts.length === 0 ? (
          <EmptyState
            pose={<Zono pose="thumbsUp" className="h-28" />}
            title={t('dash.noPostsTitle')}
            body={t('dash.noPostsBody')}
          />
        ) : (
          <ul className="divide-y divide-line-soft">
            {cohortPosts.map((post) => (
              <li key={post.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{post.user.name}</p>
                  <p dir="ltr" className="truncate text-start text-xs text-ink-dim">
                    {post.url}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {post.needsReview ? <Badge tone="warning">{t('dash.review')}</Badge> : null}
                  <a href={post.url} target="_blank" rel="noreferrer noopener" className="btn-ghost px-3 py-1.5 text-xs">
                    {t('dash.openPost')}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
