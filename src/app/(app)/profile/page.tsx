import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { redirect } from 'next/navigation'
import { requireApprovedUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getLeaderboard, getPointsHistory, getProgress } from '@/lib/progress'
import { formatDate } from '@/lib/format'
import { GOAL_LABELS, LEVEL_LABELS, labelIn } from '@/lib/types'
import { Badge, Card, EmptyState, PageTitle, ProgressRing, Stat } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { ZonoMoment } from '@/components/ZonoMoment'
import { profileLine } from '@/lib/zono'
import { getI18n } from '@/lib/i18n/server'
import { IconCap, IconHandshake, IconLink, IconStar } from '@/components/icons'
import { CopyLink } from '@/components/CopyLink'
import { referralStats, userReferralCode } from '@/lib/referrals'
import { headers } from 'next/headers'

export async function generateMetadata() {
  return pageMeta('بروفايلي', "My profile")
}

export default async function ProfilePage() {
  const user = await requireApprovedUser()
  if (user.role === 'ADMIN') redirect('/admin')
  const { t, locale } = await getI18n()

  const [progress, rows, certificates, posts, request, history, record] = await Promise.all([
    getProgress(user.id),
    getLeaderboard(),
    prisma.certificate.findMany({
      where: { userId: user.id },
      include: { track: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
    prisma.post.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 4 }),
    prisma.joinRequest.findFirst({ where: { userId: user.id } }),
    getPointsHistory(user.id, 12),
    prisma.user.findUnique({ where: { id: user.id }, select: { createdAt: true } }),
  ])

  const referralCode = await userReferralCode(user.id)
  const refStats = await referralStats(user.id)
  const host = (await headers()).get('host') ?? ''
  const proto = process.env.COOKIE_SECURE === '1' || process.env.NODE_ENV === 'production' ? 'https' : 'http'
  const referralUrl = `${proto}://${host}/r/${referralCode}`

  const myRank = rows.find((row) => row.userId === user.id)
  const skills = request?.skills ? (JSON.parse(request.skills) as string[]) : []
  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')

  return (
    <div>
      <PageTitle title={t('prof.title')} subtitle={t('prof.subtitle')} />

      <Card className="card-pad mb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-ink">{t('prof.refTitle')}</h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">{t('prof.refSub')}</p>
            <p dir="ltr" className="mt-2 break-all rounded-lg border border-line bg-night px-3 py-2 text-start text-xs text-electric">
              {referralUrl}
            </p>
          </div>
          <CopyLink url={referralUrl} ar={locale !== 'en'} />
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3 border-t border-line-soft pt-4">
          <div>
            <p className="font-display text-4xl font-bold leading-none text-ink">{refStats.joined}</p>
            <p className="mt-1 text-xs font-semibold text-ink-muted">{t('prof.refJoined')}</p>
          </div>
          <div className="flex gap-8">
            <div>
              <p className="font-display text-xl font-bold leading-none text-ink">{refStats.completed}</p>
              <p className="mt-1 text-[11px] text-ink-muted">{t('prof.refCompleted')}</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold leading-none text-electric">{refStats.points}</p>
              <p className="mt-1 text-[11px] text-ink-muted">{t('prof.refPoints')}</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="card-pad lg:col-span-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-electric/30 bg-electric-soft font-display text-xl font-bold text-electric">
              {initials}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-ink">{user.name}</h2>
              <p dir="ltr" className="mt-0.5 truncate text-start text-xs text-ink-dim">
                {user.email}
              </p>
              {user.linkedinUrl ? (
                <a
                  href={user.linkedinUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  dir="ltr"
                  className="mt-1 block truncate text-start text-xs font-semibold text-electric hover:underline"
                >
                  {user.linkedinUrl}
                </a>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {request?.trackName ? <Badge tone="electric">{request.trackName}</Badge> : null}
            {request?.level ? <Badge>{labelIn(LEVEL_LABELS[request.level] ?? request.level, locale)}</Badge> : null}
            {request?.goal ? <Badge tone="ember">{labelIn(GOAL_LABELS[request.goal] ?? request.goal, locale)}</Badge> : null}
            <Badge tone="success">{t('prof.member', { date: formatDate(record?.createdAt ?? new Date(), locale) })}</Badge>
          </div>

          {skills.length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-bold text-ink-muted">{t('prof.skills')}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-4">
            <ZonoMoment
              locale={locale}
              pose="laughing"
              line={profileLine(t, {
                certificates: progress.certificateCount,
                helpPoints: progress.helpPoints,
                rank: myRank?.rank,
              })}
            />
          </div>
        </Card>

        <Card className="card-pad flex flex-col items-center justify-center gap-3 text-center">
          <ProgressRing percent={progress.percent} size={140}>
            <span className="font-display text-2xl font-bold text-ink">{progress.percent}%</span>
            <span className="mt-0.5 text-[11px] text-ink-muted">
              {progress.certificateCount} {t('common.of')} {progress.goal}
            </span>
          </ProgressRing>
          <p className="text-sm text-ink-muted">
            {t('prof.rank', { rank: myRank?.rank ?? '—', total: rows.length })}
          </p>
          <Link href="/leaderboard" className="btn-ghost px-3 py-1.5 text-xs">
            {t('prof.seeRank')}
          </Link>
        </Card>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label={t('prof.certs')} value={progress.certificateCount} hint={`${progress.certificatePoints} ${t('common.points')}`} icon={<IconCap className="h-5 w-5" />} />
        <Stat label={t('prof.points')} value={progress.helpPoints} tone="ember" icon={<IconHandshake className="h-5 w-5" />} />
        <Stat label={t('prof.total')} value={progress.totalPoints} tone="electric" icon={<IconStar className="h-5 w-5" />} />
      </div>

      <Card className="card-pad mt-4">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">{t('prof.history')}</h2>
          <p className="text-xs text-ink-dim">{t('prof.historyHint')}</p>
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-ink-muted">{t('prof.historyEmpty')}</p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {history.map((event) => (
              <li key={event.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-panel-soft">
                    {event.kind === 'certificate' ? <IconCap className="h-4 w-4 text-electric" /> : <IconHandshake className="h-4 w-4 text-ember" />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {event.kind === 'certificate'
                        ? t('points.certificate', { title: event.title })
                        : event.title
                          ? t('help.helped', { name: event.title })
                          : t('points.help')}
                    </p>
                    <p className="text-[11px] text-ink-dim">{formatDate(event.at, locale)}</p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-bold text-ember">+{event.points}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="card-pad">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('prof.recentCerts')}</h2>
          {certificates.length === 0 ? (
            <EmptyState
              pose={<Zono pose="mapAhead" className="h-28" />}
              title={t('prof.emptyCertsTitle')}
              body={t('prof.emptyCertsBody')}
            />
          ) : (
            <ul className="space-y-2">
              {certificates.map((certificate) => (
                <li key={certificate.id} className="rounded-xl border border-line-soft bg-night/40 px-3 py-2.5">
                  <p className="track-name text-sm font-semibold text-ink">{certificate.title}</p>
                  <p className="mt-0.5 text-xs text-ink-dim">
                    {certificate.track?.name ?? t('cert.noTrack')} · {formatDate(certificate.issuedAt, locale)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="card-pad">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('prof.posts')}</h2>
          {posts.length === 0 ? (
            <EmptyState
              pose={<Zono pose="lightbulb" className="h-28" />}
              title={t('prof.emptyPostsTitle')}
              body={t('prof.emptyPostsBody')}
            />
          ) : (
            <ul className="space-y-2">
              {posts.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-2 rounded-xl border border-line-soft bg-night/40 px-3 py-2.5">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    dir="ltr"
                    className="min-w-0 flex-1 truncate text-start text-xs font-semibold text-electric hover:underline"
                  >
                    {post.url}
                  </a>
                  <IconLink className="h-4 w-4 shrink-0 text-ink-dim" />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
