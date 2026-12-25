import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import { prisma } from '@/lib/db'
import { setNewPasswordAction } from '@/app/actions'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('باسورد جديد', "New password")
}

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { locale } = await getI18n()
  const { token } = await params
  const ar = locale !== 'en'

  const row = await prisma.passwordReset.findUnique({ where: { token } })
  const valid = !!row && !row.usedAt && row.expiresAt > new Date()

  if (!valid) {
    return (
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {ar ? 'الرابط مش صالح' : 'This link is not valid'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {ar
            ? 'الرابط ده انتهت صلاحيته أو استخدمته قبل كده. اطلب رابط جديد من صفحة نسيت الباسورد.'
            : 'This link has expired or was already used. Ask for a new one from the forgot-password page.'}
        </p>
        <Link href="/forgot" className="btn-primary mt-6 inline-flex px-5 py-2.5 text-sm">
          {ar ? 'رابط جديد' : 'New link'}
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
        {ar ? 'اختار باسورد جديد' : 'Choose a new password'}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {ar ? '8 حروف على الأقل.' : 'At least 8 characters.'}
      </p>

      <form action={setNewPasswordAction} className="mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />
        <div>
          <label htmlFor="password" className="label">
            {ar ? 'الباسورد الجديد' : 'New password'}
          </label>
          <input id="password" name="password" type="password" required minLength={8} className="input" />
        </div>
        <div>
          <label htmlFor="confirm" className="label">
            {ar ? 'تأكيد الباسورد' : 'Confirm password'}
          </label>
          <input id="confirm" name="confirm" type="password" required minLength={8} className="input" />
        </div>
        <button className="btn-primary w-full py-3">{ar ? 'احفظ الباسورد' : 'Save password'}</button>
      </form>
    </div>
  )
}
