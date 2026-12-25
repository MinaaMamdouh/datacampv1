import { BrandLogos } from '@/components/BrandLogos'
import { LocaleSwitch } from '@/components/LocaleSwitch'
import { Zono } from '@/components/Zono'
import { getI18n } from '@/lib/i18n/server'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getI18n()
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col overflow-x-hidden px-4 py-8">
      <div className="mb-8 flex items-center justify-between gap-3">
        <BrandLogos />
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-ink-dim sm:block">{t('brand.tagline')}</span>
          <LocaleSwitch locale={locale} />
        </div>
      </div>
      <div className="grid w-full min-w-0 flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start">
        <div className="card card-pad min-w-0 shadow-lift">{children}</div>

        <div className="hidden lg:block lg:self-start">
          <div className="relative">
            <div className="absolute inset-x-8 bottom-8 h-44 rounded-full bg-ember/15 blur-3xl" aria-hidden="true" />
            <Zono pose="lightbulb" className="relative mx-auto h-72 animate-float" priority />
          </div>
          <p className="mt-4 text-center font-display text-lg font-bold text-ink">{t('auth.companionTitle')}</p>
          <p className="mx-auto mt-2 max-w-xs text-center text-sm leading-relaxed text-ink-muted">
            {t('auth.companionBody')}
          </p>
        </div>
      </div>
    </div>
  )
}
