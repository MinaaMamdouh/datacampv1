import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { GOAL_LABELS, LEVEL_LABELS, REQUEST_COOKIE, labelIn } from '@/lib/types'
import { formatDate } from '@/lib/format'
import { Zono } from '@/components/Zono'
import { BrandLogos } from '@/components/BrandLogos'
import { Badge, Card } from '@/components/ui'
import { reviewLine } from '@/lib/zono'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('حالة الطلب', "Request status")
}

export default async function RequestStatusPage() {
  const jar = await cookies()
  const requestId = jar.get(REQUEST_COOKIE)?.value
  if (!requestId) redirect('/join')

  const { t, locale } = await getI18n()
  const request = await prisma.joinRequest.findUnique({ where: { id: requestId } })
  if (!request) redirect('/join')

  const approved = request.status === 'APPROVED'
  const rejected = request.status === 'REJECTED'

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-10">
      <div className="mb-6 flex justify-center">
        <BrandLogos />
      </div>

      <Card className="card-pad text-center shadow-lift">
        <Zono pose={approved ? 'winner' : rejected ? 'laughing' : 'mapAhead'} className="mx-auto h-52" />

        <div className="mt-3 flex justify-center">
          {approved ? (
            <Badge tone="success">{t('rs.approved')}</Badge>
          ) : rejected ? (
            <Badge tone="danger">{t('rs.rejected')}</Badge>
          ) : (
            <Badge tone="warning">{t('rs.pending')}</Badge>
          )}
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          {approved ? t('rs.approvedTitle') : rejected ? t('rs.rejectedTitle') : t('rs.pendingTitle')}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
          {approved
            ? t('rs.approvedBody', { name: request.name })
            : rejected
              ? t('rs.rejectedBody')
              : t('rs.pendingBody', { name: request.name })}
        </p>

        <p className="mx-auto mt-3 max-w-md rounded-xl border border-line-soft bg-night/40 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
          <span className="me-1 font-display font-bold text-ember">{t('zono.label')}</span>
          {reviewLine(t, approved ? 'APPROVED' : rejected ? 'REJECTED' : 'PENDING')}
        </p>

        {request.adminNote ? (
          <div className="mt-4 rounded-xl border border-line bg-panel-soft px-4 py-3 text-start text-sm text-ink-muted">
            <p className="mb-1 text-xs font-bold text-ink">{t('rs.adminNote')}</p>
            {request.adminNote}
          </div>
        ) : null}

        <div className="mt-5 rounded-xl border border-line-soft bg-night/40 p-4 text-start text-sm">
          <p className="mb-2 text-xs font-bold text-ink-muted">{t('rs.details')}</p>
          <dl className="space-y-1.5 text-xs text-ink-muted">
            <div className="flex justify-between gap-3">
              <dt>{t('rs.name')}</dt>
              <dd className="font-semibold text-ink">{request.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t('rs.email')}</dt>
              <dd dir="ltr" className="font-semibold text-ink">
                {request.email}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>LinkedIn</dt>
              <dd dir="ltr" className="truncate font-semibold text-electric">
                {request.linkedinUrl}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t('rs.track')}</dt>
              <dd className="track-name font-semibold text-ink">{request.trackName ?? t('rs.notChosen')}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t('rs.level')}</dt>
              <dd className="font-semibold text-ink">{request.level ? labelIn(LEVEL_LABELS[request.level] ?? request.level, locale) : '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t('rs.goal')}</dt>
              <dd className="font-semibold text-ink">{request.goal ? labelIn(GOAL_LABELS[request.goal] ?? request.goal, locale) : '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t('rs.skills')}</dt>
              <dd className="flex flex-wrap justify-end gap-1">
                {request.skills
                  ? (JSON.parse(request.skills) as string[]).map((skill) => (
                      <span key={skill} className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                        {skill}
                      </span>
                    ))
                  : '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{t('rs.date')}</dt>
              <dd className="font-semibold text-ink">{formatDate(request.createdAt, locale)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          {approved ? (
            <Link href="/login" className="btn-primary flex-1">
              {t('rs.enter')}
            </Link>
          ) : (
            <Link href="/request-status" className="btn-ghost flex-1">
              {t('rs.refresh')}
            </Link>
          )}
        </div>

        <p className="mt-3 text-[11px] text-ink-dim">
          {t('rs.keepLink')}
        </p>
      </Card>
    </main>
  )
}
