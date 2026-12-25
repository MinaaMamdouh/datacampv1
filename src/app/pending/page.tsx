import { redirect } from 'next/navigation'
import { pageMeta } from '@/lib/i18n/meta'
import { requireUser } from '@/lib/auth'
import { logoutAction } from '@/app/actions'
import { Zono } from '@/components/Zono'
import { BrandLogos } from '@/components/BrandLogos'
import { Alert } from '@/components/ui'

export async function generateMetadata() {
  return pageMeta('حسابك مستني موافقة', "Your account is awaiting approval")
}

export default async function PendingPage() {
  const user = await requireUser()
  if (user.role === 'ADMIN') redirect('/admin')
  if (user.status === 'APPROVED') redirect('/dashboard')

  const blocked = user.status === 'BLOCKED'

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-6 flex justify-center">
        <BrandLogos />
      </div>

      <div className="card card-pad text-center shadow-lift">
        <Zono pose="mapAhead" className="mx-auto h-56" />

        <h1 className="mt-2 font-display text-2xl font-bold text-ink">
          {blocked ? 'حسابك موقوف دلوقتي' : 'حسابك مستني موافقة'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {blocked
            ? 'الأدمن وقف حسابك. كلّمه لو في حاجة مش واضحة أو لو ده حصل بالغلط.'
            : `وصلنا طلبك يا ${user.name} وكل حاجة تمام. الأدمن لسه بيراجع الطلبات، وأول ما يوافق هتقدر تدخل الداشبورد وتشوف تقدمك في المسارات.`}
        </p>

        {!blocked ? (
          <div className="mt-4">
            <Alert kind="info">مش لازم تعمل حساب تاني. حسابك محفوظ ومستني الموافقة بس.</Alert>
          </div>
        ) : null}

        <form action={logoutAction} className="mt-5">
          <button type="submit" className="btn-ghost w-full">
            خروج
          </button>
        </form>
      </div>
    </main>
  )
}
