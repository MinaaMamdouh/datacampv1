import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { LoginForm } from '@/components/forms/LoginForm'
import { getI18n } from '@/lib/i18n/server'
import { GooglePlaceholder } from '@/components/GooglePlaceholder'
import { ensureBootstrapAdmin } from '@/lib/bootstrap'

export async function generateMetadata() {
  return pageMeta('دخول', "Sign in")
}

export default async function LoginPage() {
  // A fresh deploy has no accounts yet; this is the cheapest place to make
  // sure the environment's first admin exists before anyone tries to sign in.
  await ensureBootstrapAdmin()
  const user = await getCurrentUser()
  if (user) {
    if (user.role === 'ADMIN') redirect('/admin')
    if (user.status === 'APPROVED') redirect('/dashboard')
    redirect('/request-status')
  }
  const { locale, t } = await getI18n()

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t('login.title')}</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('login.sub')}</p>

      <div className="mt-6">
        <LoginForm locale={locale} />
      </div>

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-ink-muted">
        <span className="h-px flex-1 bg-line" />
        {locale === 'en' ? 'or' : 'أو'}
        <span className="h-px flex-1 bg-line" />
      </div>

      <GooglePlaceholder locale={locale} />

      <p className="mt-4 text-sm">
        <Link href="/forgot" className="font-semibold text-electric hover:underline">
          {t('login.forgot')}
        </Link>
      </p>

      <p className="mt-6 text-sm text-ink-muted">
        {t('login.noAccount')}{' '}
        <Link href="/join" className="font-semibold text-electric hover:underline">
          {t('login.request')}
        </Link>
      </p>
    </div>
  )
}
