import { LOGOS } from '@/lib/brand'
import { translator, type Locale } from '@/lib/i18n'
import { TIERS, TIER_STYLE } from '@/lib/tiers'

// The five card tiers, side by side, so a visitor sees the whole ladder at
// once. This is a showcase, not anybody's card: no name, no points, no level of
// a real person. Each card carries the TechZone mark.
export function TierShowcase({ locale, href }: { locale: Locale; href: string }) {
  const t = translator(locale)

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="text-center">
        <span className="chip">{t('land.tiersChip')}</span>
        <h2 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">{t('land.tiersTitle')}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('land.tiersSub')}</p>
      </div>

      <div
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
        className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {TIERS.map((tier, index) => {
          const style = TIER_STYLE[tier.key]
          const last = index === TIERS.length - 1
          return (
            <div
              key={tier.key}
              dir={locale === 'ar' ? 'rtl' : 'ltr'}
              className={`relative aspect-[1.586] overflow-hidden rounded-2xl border p-3 shadow-lift ${
                last ? 'col-span-2 sm:col-span-1' : ''
              }`}
              style={{
                background: `linear-gradient(135deg, ${style.from}, ${style.to})`,
                borderColor: tier.key === 'black' ? 'rgba(255,194,133,0.7)' : style.border,
              }}
            >
              <span
                aria-hidden="true"
                className="tier-glint"
                style={{ animationDelay: `${index * 0.9}s` }}
              />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-start justify-between gap-1.5">
                  <img src={LOGOS.techzone} alt="TechZone" className="h-3.5 w-auto opacity-90" />
                  <span
                    className="shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-bold"
                    style={{ borderColor: style.border, color: style.accent, background: 'rgba(255,255,255,0.10)' }}
                  >
                    {t(`card.tier.${tier.key}`)}
                  </span>
                </div>
                <div>
                  <p className="font-display text-[13px] font-bold leading-tight" style={{ color: style.ink }}>
                    TechZone ID
                  </p>
                  <p className="mt-0.5 text-[9px] font-semibold" style={{ color: style.muted }}>
                    {tier.min === 0 ? t('card.fromJoin') : t('card.from', { n: tier.min })}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-relaxed text-ink-dim">{t('land.tiersNote')}</p>
      <div className="mt-5 text-center">
        <a href={href} className="btn-ember">
          {t('land.tiersCta')}
        </a>
      </div>
    </section>
  )
}
