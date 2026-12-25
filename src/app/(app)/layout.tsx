import { cookies } from 'next/headers'
import { requireApprovedUser } from '@/lib/auth'
import { AppHeader } from '@/components/AppHeader'
import { getI18n } from '@/lib/i18n/server'
import { LearningPartner } from '@/components/LearningPartner'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireApprovedUser()
  const { locale, t } = await getI18n()
  // Same rule as the root layout: the stored choice wins over this device's
  // cookie, so the switch in the navbar starts on the theme actually painted.
  const jar = await cookies()
  const cookieTheme = jar.get('tz_theme')?.value === 'light' ? 'light' : 'dark'
  const theme: 'dark' | 'light' =
    user.theme === 'light' || user.theme === 'dark' ? (user.theme as 'dark' | 'light') : cookieTheme

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader name={user.name} role={user.role} locale={locale} gender={user.gender} theme={theme} />
      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-clip px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      <LearningPartner locale={locale} />
      <footer className="border-t border-line/60 px-4 py-6 text-center text-xs text-ink-dim">
        {t('brand.footer')}
      </footer>
    </div>
  )
}
