import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireApprovedUser } from '@/lib/auth'
import { getTrackDetail } from '@/lib/progress'
import { formatDate } from '@/lib/format'
import { Badge, Card, PageTitle, ProgressBar } from '@/components/ui'
import { ZonoMoment } from '@/components/ZonoMoment'
import { trackLine } from '@/lib/zono'
import { getI18n } from '@/lib/i18n/server'

export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const user = await requireApprovedUser()
  const { t, locale, isArabic } = await getI18n()
  const data = await getTrackDetail(slug, user.id)
  if (!data) notFound()

  const { track, byCourse, certifiedCourses, percent } = data
  const description = isArabic ? track.descriptionAr : track.descriptionEn ?? track.descriptionAr

  return (
    <div>
      <Link href="/tracks" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-muted transition hover:text-electric">
        <span aria-hidden="true">→</span> {t('td.back')}
      </Link>

      <PageTitle
        title={track.name}
        subtitle={description ?? undefined}
        action={
          <Link href={`/certificates/new?track=${track.slug}`} className="btn-ember">
            {t('td.upload')}
          </Link>
        }
      />

      <Card className="card-pad">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={track.kind === 'career' ? 'electric' : 'muted'}>
            {track.kind === 'career' ? 'Career track' : 'Skill track'}
          </Badge>
          {track.field ? <Badge>{t(`field.${track.field}`)}</Badge> : null}
          <span className="text-xs text-ink-muted">
            {track.courses.length} {t('common.course')}
            {track.hours ? ` · ${track.hours} ${t('common.hours')}` : ''}
          </span>
          {track.url ? (
            <a href={track.url} target="_blank" rel="noreferrer noopener" className="text-xs font-semibold text-electric hover:underline">
              {t('td.onDataCamp')}
            </a>
          ) : null}
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-ink">
              {t('td.certified', { done: certifiedCourses, total: track.courses.length })}
            </span>
            <span className="font-bold text-ember">{percent}%</span>
          </div>
          <ProgressBar percent={percent} tone={percent >= 100 ? 'success' : 'electric'} />
        </div>

        <div className="mt-4">
          <ZonoMoment
            locale={locale}
            pose={percent >= 100 ? 'winner' : percent >= 50 ? 'thumbsUp' : 'mapAhead'}
            line={trackLine(t, { percent, certified: certifiedCourses, total: track.courses.length })}
          />
        </div>
      </Card>

      <h2 className="mb-3 mt-8 font-display text-lg font-bold text-ink">{t('td.courses')}</h2>

      <ol className="space-y-2">
        {track.courses.map((course, index) => {
          const certificate = byCourse.get(course.id)
          const courseDescription = isArabic ? course.descriptionAr : course.descriptionEn ?? course.descriptionAr
          return (
            <li key={course.id} className="card flex flex-wrap items-start gap-3 p-4">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-night text-xs font-bold text-ink-muted">
                {index + 1}
              </span>

              <div className="min-w-0 flex-1">
                <p className="track-name text-sm font-bold text-ink">{course.name}</p>
                {courseDescription ? (
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{courseDescription}</p>
                ) : null}
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-dim">
                  {course.url ? (
                    <a href={course.url} target="_blank" rel="noreferrer noopener" className="font-semibold text-electric hover:underline">
                      {t('td.courseOnDataCamp')}
                    </a>
                  ) : null}
                  {certificate ? <span>{t('td.registered', { date: formatDate(certificate.issuedAt, locale) })}</span> : null}
                </div>
              </div>

              <div className="shrink-0">
                {certificate ? (
                  <Badge tone="success">{t('td.done')}</Badge>
                ) : (
                  <Link
                    href={`/certificates/new?track=${track.slug}&course=${course.id}`}
                    className="btn-ghost px-3 py-1.5 text-xs"
                  >
                    {t('td.uploadShort')}
                  </Link>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
