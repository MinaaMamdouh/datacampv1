import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { BRAND } from '@/lib/brand'
import { getPublicCard, TIER_STYLE } from '@/lib/idcard'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('التحقق من كارت العضوية', 'Membership card verification', { ar: 'TechZone', en: 'TechZone' })
}

// Public page: it takes the token from the card's QR and answers one question,
// "is this card genuine, and whose is it". It reads nothing else from the
// database, and it shows nothing beyond the name, the cohort, the tier and the
// points, so a scan can never leak an email, a profile or a certificate file.
export default async function VerifyCardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const { t } = await getI18n()
  const card = await getPublicCard(token)

  if (!card) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
        <div className="card card-pad text-center">
          <span aria-hidden="true" className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-rose-500/40 bg-rose-500/10 text-2xl text-rose-300">
            !
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-ink">{t('verify.bad')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('verify.badBody')}</p>
          <Link href="/" className="btn-ghost mt-5">
            {t('verify.open')}
          </Link>
        </div>
      </main>
    )
  }

  const style = TIER_STYLE[card.tier]
  const isBlack = card.tier === 'black'

  const facts = [
    { label: t('verify.name'), value: card.name },
    { label: t('verify.cohort'), value: t('card.cohort') },
    { label: t('verify.member'), value: card.memberNo },
    { label: t('verify.tier'), value: t(`card.tier.${card.tier}`) },
    { label: t('verify.points'), value: String(card.points) },
  ]

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-4 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-300">
        <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full border border-emerald-500/40 bg-emerald-500/10">
          ✓
        </span>
        {t('verify.ok')}
      </div>

      <div
        className="relative overflow-hidden rounded-3xl border p-6"
        style={{
          background: `linear-gradient(135deg, ${style.from}, ${style.to})`,
          borderColor: isBlack ? 'rgba(255,194,133,0.75)' : style.border,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ background: style.glow }}
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: style.muted }}>
                TechZone ID
              </p>
              <p className="mt-1 font-display text-2xl font-bold" style={{ color: style.ink }}>
                {card.name}
              </p>
              <p className="mt-1 text-xs" style={{ color: style.muted }}>
                {t('card.cohort')} · {card.memberNo}
              </p>
            </div>
            <span
              className="shrink-0 rounded-full border px-3 py-1 text-xs font-bold"
              style={{ borderColor: style.border, color: style.accent, background: 'rgba(255,255,255,0.10)' }}
            >
              {t(`card.tier.${card.tier}`)}
            </span>
          </div>

          <div className="mt-6 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold" style={{ color: style.muted }}>
                {t('card.totalPoints')}
              </p>
              <p className="font-display text-4xl font-extrabold leading-none" style={{ color: style.accent }}>
                {card.points}
              </p>
            </div>
            <p className="text-[11px] font-semibold" style={{ color: style.muted }}>
              {t('verify.issuedBy')}
            </p>
          </div>
        </div>
      </div>

      <dl className="card card-pad mt-4 divide-y divide-line-soft">
        {facts.map((fact) => (
          <div key={fact.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <dt className="text-sm text-ink-muted">{fact.label}</dt>
            <dd className="text-sm font-semibold text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-xs leading-relaxed text-ink-dim">{t('verify.privacy')}</p>

      <div className="mt-6 flex items-center justify-between gap-3 text-xs text-ink-dim">
        <span>{t('verify.okBody')}</span>
        <Link href="/" className="font-semibold text-electric hover:underline">
          {t('verify.open')}
        </Link>
      </div>

      <p className="mt-6 text-center text-[11px] text-ink-dim">{BRAND.name} · {t('brand.product')}</p>
    </main>
  )
}
