import { headers } from 'next/headers'
import { pageMeta } from '@/lib/i18n/meta'
import { redirect } from 'next/navigation'
import QRCode from 'qrcode'
import { requireApprovedUser } from '@/lib/auth'
import { getCardData, TIERS, TIER_STYLE, tierFor } from '@/lib/idcard'
import { getI18n } from '@/lib/i18n/server'
import { Card, PageTitle, SectionHeading } from '@/components/ui'
import { IdCard, type CardLabels } from '@/components/IdCard'

export async function generateMetadata() {
  return pageMeta('كارت العضوية', "Membership card")
}

export default async function CardPage() {
  const user = await requireApprovedUser()
  if (user.role === 'ADMIN') redirect('/admin')

  const { t, dir } = await getI18n()
  const data = await getCardData(user.id)
  if (!data) redirect('/dashboard')

  const requestHeaders = await headers()
  const host = requestHeaders.get('host') ?? 'localhost:3000'
  const proto = requestHeaders.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  const verifyUrl = `${proto}://${host}/v/${data.token}`

  const qr = await QRCode.toDataURL(verifyUrl, {
    margin: 0,
    width: 512,
    errorCorrectionLevel: 'M',
    color: { dark: '#0D1B2A', light: '#FFFFFF' },
  })

  const tierName = (key: string) => t(`card.tier.${key}`)

  const labels: CardLabels = {
    dir,
    cohort: t('card.cohort'),
    member: t('card.member'),
    points: t('card.points'),
    totalPoints: t('card.totalPoints'),
    tier: t('card.tier'),
    qrCaption: t('card.qrCaption'),
    certWord: t('card.certWord'),
    trackWord: t('card.trackWord'),
    contribWord: t('card.contribWord'),
    download: t('card.download'),
    hint: t('card.hint'),
    error: t('card.error'),
    tierName: tierName(data.tier),
  }

  return (
    <div>
      <PageTitle title={t('card.title')} subtitle={t('card.subtitle')} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-start">
        <div>
          <IdCard data={data} qr={qr} labels={labels} />

          <Card className="card-pad mt-5">
            <SectionHeading title={t('card.ladderTitle')} subtitle={t('card.ladderBody')} />
            <ul className="space-y-2">
              {TIERS.map((tier) => {
                const active = tier.key === data.tier
                const style = TIER_STYLE[tier.key]
                return (
                  <li
                    key={tier.key}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                      active ? 'border-electric/50 bg-electric-soft' : 'border-line-soft bg-night/40'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 rounded-lg border"
                        style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})`, borderColor: style.border }}
                      />
                      <span className="text-sm font-semibold text-ink">{tierName(tier.key)}</span>
                      {active ? <span className="chip text-[11px]">{t('card.current')}</span> : null}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">
                      {tier.min === 0 ? t('card.fromJoin') : t('card.from', { n: tier.min })}
                    </span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-dim">{t('card.ladderNote')}</p>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="card-pad">
            <SectionHeading title={t('card.verifyTitle')} />
            <p className="text-sm leading-relaxed text-ink-muted">{t('card.verifyBody')}</p>
            <p dir="ltr" className="mt-3 break-all rounded-xl border border-line-soft bg-night/50 px-3 py-2.5 text-start text-xs text-ink-muted">
              {verifyUrl}
            </p>
            <a href={verifyUrl} target="_blank" rel="noreferrer noopener" className="btn-ghost mt-3 px-3 py-2 text-xs">
              {t('card.openVerify')}
            </a>
          </Card>

          <Card className="card-pad">
            <SectionHeading title={t('card.nextTitle')} />
            <p className="text-sm leading-relaxed text-ink-muted">
              {data.nextTier
                ? t('card.next', { n: data.pointsToNext, tier: tierName(data.nextTier) })
                : t('card.topTier')}
            </p>
          </Card>

          <Card className="card-pad text-sm leading-relaxed text-ink-muted">{t('card.private')}</Card>
        </div>
      </div>
    </div>
  )
}
