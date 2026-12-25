import type { Metadata } from 'next'
import './globals.css'
import { cookies } from 'next/headers'
import { getI18n } from '@/lib/i18n/server'
import { ThemeSwitch } from '@/components/ThemeSwitch'
import { getCurrentUser } from '@/lib/auth'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return {
    title: `${t('brand.product')} | TechZone`,
    description: t('brand.product'),
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, dir } = await getI18n()
  // The theme is read here so the page paints in the right one, with no flash.
  // A signed-in person's stored choice wins over this device's cookie.
  const jar = await cookies()
  const user = await getCurrentUser()
  const cookieTheme = jar.get('tz_theme')?.value === 'light' ? 'light' : 'dark'
  const storedTheme = user?.theme === 'light' ? 'light' : user?.theme === 'dark' ? 'dark' : null
  const theme = storedTheme ?? cookieTheme
  return (
    <html lang={lang} dir={dir} data-theme={theme}>
      <body className="min-h-screen font-sans text-ink antialiased">
        {children}
        {/* Signed-in screens carry the switch in the navbar itself; the
            floating one stays for join, login and the other public screens. */}
        {user ? null : <ThemeSwitch initial={theme} ar={lang !== 'en'} signedIn={false} />}
      </body>
    </html>
  )
}
