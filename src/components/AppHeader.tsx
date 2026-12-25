'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logoutAction } from '@/app/actions'
import { BrandLogos } from './BrandLogos'
import { LocaleSwitch } from './LocaleSwitch'
import { ZonoSound } from './ZonoSound'
import { ThemeSwitch } from './ThemeSwitch'
import { canModerate, isAdmin as isAdminRole } from '@/lib/roles'
import { translator, type Locale } from '@/lib/i18n'

const NAV = [
  { href: '/dashboard', key: 'nav.home' },
  { href: '/tracks', key: 'nav.tracks' },
  { href: '/certificates', key: 'nav.certificates' },
  { href: '/posts', key: 'nav.posts' },
  { href: '/help', key: 'nav.help' },
  { href: '/leaderboard', key: 'nav.leaderboard' },
  { href: '/feedback', key: 'nav.feedback' },
]

function isActive(pathname: string, href: string): boolean {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function AppHeader({
  name,
  role,
  locale,
  gender,
  theme = 'dark',
}: {
  name: string
  role: string
  locale: Locale
  gender?: string | null
  theme?: 'dark' | 'light'
}) {
  const pathname = usePathname()
  const t = translator(locale)
  const isAdmin = isAdminRole(role)
  const isStaff = canModerate(role)

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-night/85 backdrop-blur-xl">
      <div className="mx-auto flex min-w-0 max-w-6xl items-center gap-2.5 px-4 py-3.5 sm:gap-4 sm:px-6">
        <Link href={isStaff ? '/admin' : '/dashboard'} className="shrink-0">
          <BrandLogos />
        </Link>

        <nav className="ms-auto hidden items-center gap-1 xl:flex">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold transition xl:px-3 xl:text-sm ${
                  active ? 'bg-electric-soft text-electric' : 'text-ink-muted hover:bg-panel-soft hover:text-ink'
                }`}
              >
                {t(item.key)}
              </Link>
            )
          })}
        </nav>

        <div className="ms-auto flex items-center gap-2 xl:ms-0">
          <LocaleSwitch locale={locale} />
          <ThemeSwitch initial={theme} ar={locale !== 'en'} signedIn variant="inline" />
          <ZonoSound gender={gender} locale={locale} />

          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-electric/50 hover:text-ink">
              <span className="grid h-6 w-6 place-items-center rounded-full border border-electric/30 bg-electric-soft text-[10px] font-bold text-electric">
                {name.trim().charAt(0)}
              </span>
              <span className="hidden max-w-[8rem] truncate 2xl:block">{name}</span>
              <span aria-hidden="true" className="text-[10px]">▾</span>
            </summary>

            <div className="absolute end-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-panel shadow-lift">
              {isStaff ? (
                <Link href="/admin" className="block px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-panel-soft">
                  {t(isAdmin ? 'nav.admin' : 'nav.review')}
                </Link>
              ) : null}
              {isAdmin ? null : (
                <Link href="/profile" className="block px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-panel-soft">
                  {t('nav.profile')}
                </Link>
              )}
              <Link href="/dashboard" className="block px-3 py-2.5 text-sm font-semibold text-ink-muted transition hover:bg-panel-soft hover:text-ink">
                {t('nav.home')}
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full px-3 py-2.5 text-start text-sm font-semibold text-ink-muted transition hover:bg-panel-soft hover:text-rose-300"
                >
                  {t('nav.logout')}
                </button>
              </form>
            </div>
          </details>
        </div>
      </div>

      <nav className="flex gap-1.5 overflow-x-auto px-3 pb-2.5 xl:hidden">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                active ? 'bg-electric-soft text-electric' : 'text-ink-muted hover:bg-panel-soft hover:text-ink'
              }`}
            >
              {t(item.key)}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
