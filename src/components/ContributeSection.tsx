import { requireApprovedUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Badge, Card, SectionHeading } from '@/components/ui'
import { ContributionForm } from '@/components/forms/ContributionForm'
import { Zono } from '@/components/Zono'
import { getI18n } from '@/lib/i18n/server'

const KIND_KEY: Record<string, string> = { TEXT: 'contribute.kindText', VIDEO: 'contribute.kindVideo', LINK: 'contribute.kindLink' }

/**
 * "ساعد غيرك": a student shares something they made or found, an admin reviews
 * it, and an approved one shows up here for the whole cohort. Nothing is shown
 * before it is approved, and the empty state asks for the first one instead of
 * showing a blank box.
 */
export async function ContributeSection() {
  const user = await requireApprovedUser()
  const { locale, t } = await getI18n()
  const [approved, mine] = await Promise.all([
    prisma.contribution.findMany({ where: { status: 'APPROVED' }, orderBy: { reviewedAt: 'desc' }, take: 12 }),
    prisma.contribution.findMany({
      where: { userId: user.id, status: { in: ['PENDING', 'REJECTED'] } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  return (
    <Card className="card-pad mt-4">
      <div className="flex items-start gap-3">
        <span className="zono-plate shrink-0">
          <Zono pose="winner" className="h-24 w-auto sm:h-28" alt="" />
        </span>
        <SectionHeading
          title={t('contribute.title')}
          subtitle={t('contribute.sub')}
        />
      </div>

      <ContributionForm locale={locale} />

      {mine.length > 0 ? (
        <ul className="mt-5 space-y-2">
          {mine.map((row) => (
            <li key={row.id} className="rounded-xl border border-line-soft bg-night/40 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink">{row.title}</span>
                <Badge tone={row.status === 'REJECTED' ? 'danger' : 'warning'}>
                  {row.status === 'REJECTED' ? t('contribute.rejected') : t('contribute.pending')}
                </Badge>
              </div>
              {row.status === 'REJECTED' && row.reviewNote ? (
                <p className="mt-1 text-xs text-ink-muted">{t('contribute.rejectReason', { note: row.reviewNote })}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6">
        {approved.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-night/30 p-4 text-center">
            <p className="text-sm font-semibold text-ink">{t('contribute.emptyTitle')}</p>
            <p className="mt-1 text-xs text-ink-muted">{t('contribute.emptyBody')}</p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {approved.map((row) => (
              <li key={row.id} className="rounded-xl border border-line-soft bg-night/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{row.title}</span>
                  <span className="text-[11px] font-semibold text-ink-dim">{t(KIND_KEY[row.kind] ?? 'contribute.kindText')}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{row.description}</p>
                <p className="mt-1 text-[11px] text-ink-dim">
                  {t('contribute.from', { name: row.displayName || t('contribute.contributor') })}
                </p>
                {row.kind === 'TEXT' ? (
                  <p className="mt-2 whitespace-pre-line rounded-lg bg-panel-soft p-2 text-xs text-ink-muted">{row.content}</p>
                ) : (
                  <a
                    href={row.content}
                    target="_blank"
                    rel="noreferrer noopener"
                    dir="ltr"
                    className="mt-2 inline-block break-all text-start text-xs font-semibold text-electric hover:underline"
                  >
                    {row.content}
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
