import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { requestPasswordResetAction } from '@/app/actions'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('نسيت الباسورد', "Forgot password")
}

export default async function ForgotPage({ searchParams }: { searchParams: Promise<{ sent?: string; link?: string }> }) {
  const { locale } = await getI18n()
  const params = await searchParams
  const ar = locale !== 'en'

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
        {ar ? 'نسيت الباسورد؟' : 'Forgot your password?'}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {ar
          ? 'اكتب بريدك اللي سجلت بيه، وهنبعتلك رابط تعمل بيه باسورد جديد. الرابط صالح لمدة ساعة.'
          : 'Enter the email you registered with and we will send you a link to set a new password. The link is valid for one hour.'}
      </p>

      {params.sent === '1' && (
        <div className="mt-5 rounded-xl border border-electric/30 bg-electric/5 p-4 text-sm leading-relaxed text-ink">
          {ar
            ? 'لو البريد ده مسجل عندنا، الرابط اتعمل. شوف بريدك.'
            : 'If that email is registered, the link has been created. Check your inbox.'}
          {params.link && (
            <div className="mt-3">
              <p className="text-xs text-ink-muted">
                {ar
                  ? 'التسليم بالإيميل لسه مش متوصل في النسخة اللي بتشتغل محليًا، فده الرابط جاهز:'
                  : 'Email delivery is not wired up in the local build yet, so here is the link:'}
              </p>
              <Link href={params.link} className="mt-1 block break-all text-xs font-semibold text-electric hover:underline">
                {params.link}
              </Link>
            </div>
          )}
        </div>
      )}

      <form action={requestPasswordResetAction} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="label">
            {ar ? 'البريد الإلكتروني' : 'Email'}
          </label>
          <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" />
        </div>
        <button className="btn-primary w-full py-3">{ar ? 'ابعتلي رابط' : 'Send me a link'}</button>
      </form>

      <p className="mt-6 text-sm text-ink-muted">
        <Link href="/login" className="font-semibold text-electric hover:underline">
          {ar ? 'رجوع لتسجيل الدخول' : 'Back to sign in'}
        </Link>
      </p>
    </div>
  )
}
