import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { requireApprovedUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getSettings } from '@/lib/progress'
import { Card, PageTitle } from '@/components/ui'
import { CertificateForm } from '@/components/forms/CertificateForm'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('ارفع شهادة', "Upload a certificate")
}

export default async function NewCertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; course?: string }>
}) {
  const params = await searchParams
  await requireApprovedUser()
  const { locale, t } = await getI18n()
  const [tracks, settings] = await Promise.all([
    prisma.track.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { courses: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] } },
    }),
    getSettings(),
  ])

  const selectedTrack = params.track ? tracks.find((track) => track.slug === params.track) : undefined
  const selectedCourse = params.course
    ? selectedTrack?.courses.find((course) => course.id === params.course)
    : undefined

  const options = tracks.map((track) => ({
    id: track.id,
    name: track.name,
    courses: track.courses.map((course) => ({ id: course.id, name: course.name })),
  }))

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/certificates" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-muted transition hover:text-electric">
        <span aria-hidden="true">→</span> {t('cert.title')}
      </Link>

      <PageTitle title={t('cert.newTitle')} subtitle={t('cert.newSub')} />

      <Card className="card-pad">
        <CertificateForm
          tracks={options}
          defaultTrackId={selectedTrack?.id ?? ''}
          defaultCourseId={selectedCourse?.id ?? ''}
          points={settings.certificatePoints}
          locale={locale}
        />
      </Card>

      <p className="mt-4 text-center text-xs text-ink-dim">
        {t('cert.notSureBefore')}{' '}
        <Link href="/tracks" className="text-electric hover:underline">
          {t('nav.tracks')}
        </Link>{' '}
        {t('cert.notSureAfter')}
      </p>
    </div>
  )
}
