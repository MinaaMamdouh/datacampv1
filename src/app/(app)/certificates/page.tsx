import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { requireApprovedUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { formatDate, formatBytes } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { ZonoMoment } from '@/components/ZonoMoment'
import { certificatesLine } from '@/lib/zono'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('شهاداتي', "My certificates")
}

export default async function CertificatesPage() {
  const user = await requireApprovedUser()
  const { t, locale } = await getI18n()

  const certificates = await prisma.certificate.findMany({
    where: { userId: user.id },
    include: { track: true, course: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <PageTitle
        title={t('cert.title')}
        subtitle={t('cert.subtitle')}
        action={
          <Link href="/certificates/new" className="btn-ember">
            {t('cert.new')}
          </Link>
        }
      />

      {certificates.length > 0 ? (
        <ZonoMoment locale={locale} className="mb-4" pose="thumbsUp" line={certificatesLine(t, certificates.length)} />
      ) : null}

      {certificates.length === 0 ? (
        <EmptyState
          pose={<Zono pose="mapAhead" className="h-40" />}
          title={t('cert.emptyTitle')}
          body={t('cert.emptyBody')}
          action={
            <Link href="/certificates/new" className="btn-primary">
              {t('cert.first')}
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {certificates.map((certificate) => (
            <Card key={certificate.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="track-name text-base font-bold text-ink">{certificate.title}</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {certificate.track ? certificate.track.name : t('cert.noTrack')}
                    {certificate.course ? ` · ${certificate.course.name}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-ink-dim">
                    {formatDate(certificate.issuedAt, locale)} · {formatBytes(certificate.sizeBytes, locale)}
                  </p>
                  {certificate.code ? (
                    <p dir="ltr" className="mt-1 text-start text-[11px] text-ink-dim">
                      {t('cert.codeLabel', { code: certificate.code })}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {certificate.verification === 'VERIFIED' ? (
                    <Badge tone="success">{t('cert.verified')}</Badge>
                  ) : certificate.verification === 'REJECTED' ? (
                    <Badge tone="danger">{t('cert.rejected')}</Badge>
                  ) : (
                    <Badge tone="warning">{t('cert.pending')}</Badge>
                  )}
                  <Badge tone="ember">{t('cert.points', { n: certificate.points })}</Badge>
                  {certificate.storedName ? (
                    <a
                      href={`/api/certificates/${certificate.id}/file`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn-ghost px-3 py-1.5 text-xs"
                    >
                      {t('cert.open')}
                    </a>
                  ) : (
                    <Badge tone="electric">{t('cert.techzone')}</Badge>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
