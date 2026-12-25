import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { requireApprovedUser } from '@/lib/auth'
import { getProgress, type TrackProgress } from '@/lib/progress'
import { Badge, Card, PageTitle, ProgressBar } from '@/components/ui'
import { ZonoMoment } from '@/components/ZonoMoment'
import { tracksLine } from '@/lib/zono'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('المسارات', "Tracks")
}

export default async function TracksPage() {
  const user = await requireApprovedUser()
  const { t, locale } = await getI18n()
  const progress = await getProgress(user.id)

  const fields = new Map<string, TrackProgress[]>()
  for (const track of progress.tracks) {
    const key = track.field ?? '—'
    const list = fields.get(key) ?? []
    list.push(track)
    fields.set(key, list)
  }

  return (
    <div>
      <PageTitle
        title={t('tracks.title')}
        subtitle={t('tracks.subtitle')}
        action={
          <Link href="/certificates/new" className="btn-ember">
            {t('tracks.upload')}
          </Link>
        }
      />

      <ZonoMoment
        locale={locale}
        className="mb-6"
        pose="mapAhead"
        line={tracksLine(t, {
          started: progress.startedTracks,
          completed: progress.completedTracks,
          certificates: progress.certificateCount,
        })}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card className="card-pad">
          <p className="text-sm text-ink-muted">{t('tracks.started')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{progress.startedTracks}</p>
        </Card>
        <Card className="card-pad">
          <p className="text-sm text-ink-muted">{t('tracks.completed')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{progress.completedTracks}</p>
        </Card>
        <Card className="card-pad">
          <p className="text-sm text-ink-muted">{t('tracks.certs')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-ember">{progress.certificateCount}</p>
        </Card>
      </div>

      <div className="space-y-8">
        {[...fields.entries()].map(([field, tracks]) => (
          <section key={field}>
            <h2 className="mb-3 font-display text-lg font-bold text-ink">{t(`field.${field}`)}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {tracks.map((track) => (
                <Link
                  key={track.id}
                  href={`/tracks/${track.slug}`}
                  className="card card-pad transition hover:border-electric/50 hover:bg-panel-hover"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="track-name text-sm font-bold leading-snug text-ink">{track.name}</span>
                    <Badge tone={track.kind === 'career' ? 'electric' : 'muted'}>
                      {track.kind === 'career' ? 'Career' : 'Skill'}
                    </Badge>
                  </div>

                  <p className="mt-2 text-xs text-ink-muted">
                    {track.courseCount} {t('common.course')}
                    {track.hours ? ` · ${track.hours} ${t('common.hours')}` : ''}
                  </p>

                  <div className="mt-3">
                    <ProgressBar percent={track.percent} tone={track.done ? 'success' : 'electric'} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-ink-dim">
                    <span>
                      {track.certifiedCourses} {t('common.of')} {track.courseCount} {t('common.course')}
                    </span>
                    <span className={track.done ? 'font-bold text-emerald-300' : ''}>
                      {track.done ? t('tracks.done') : `${track.percent}%`}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
