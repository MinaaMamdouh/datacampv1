import { LOGOS } from '@/lib/brand'
import type { Locale } from '@/lib/i18n'
import { translator } from '@/lib/i18n'

/**
 * The Learning Partner section.
 *
 * A real page section, not a footer block: a divider, the heading, the
 * DataCamp mark and the description, with its own spacing. The header carries
 * the TechZone mark alone; DataCamp is named here.
 */
export function LearningPartner({ locale }: { locale: Locale }) {
  const t = translator(locale)
  return (
    <section
      aria-label={t('brand.learningPartner')}
      className="mx-auto w-full max-w-6xl border-t border-line/70 px-4 py-12 sm:py-14"
    >
      <div className="max-w-2xl text-start">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
          {t('brand.learningPartner')}
        </p>
        <span className="mt-4 inline-flex items-center rounded-xl bg-white px-3 py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGOS.datacamp} alt={t('brand.partnerName')} className="h-5 w-auto" />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{t('brand.partnerLine')}</p>
      </div>
    </section>
  )
}
