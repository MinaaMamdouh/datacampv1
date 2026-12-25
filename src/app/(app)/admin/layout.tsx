import { requireModerator } from '@/lib/auth'
import { pageMeta } from '@/lib/i18n/meta'
import { isAdmin } from '@/lib/roles'
import { AdminTabs } from '@/components/AdminTabs'
import { AdminI18n } from '@/components/AdminI18n'
import { ADMIN_DICT } from '@/lib/i18n/admin-dict'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('لوحة الأدمن', "Admin panel")
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireModerator()
  const { locale } = await getI18n()
  const admin = isAdmin(user.role)

  return (
    <div id="admin-i18n-root">
      {locale === 'en' && <AdminI18n dict={ADMIN_DICT} />}
      <div className="mb-5">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {admin ? 'لوحة الأدمن' : 'لوحة المراجعة'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
          {admin
            ? 'كل حاجة عن الدفعة في مكان واحد: المستخدمين وشهاداتهم وبوستاتهم ونقاطهم، والنقاط اللي بتتحدد منها.'
            : 'مراجعة الشهادات والمساهمات والبوستات. مفيش إيميلات ولا طلبات انضمام ولا إعدادات هنا.'}
        </p>
      </div>
      <AdminTabs role={user.role} />
      {children}
    </div>
  )
}
