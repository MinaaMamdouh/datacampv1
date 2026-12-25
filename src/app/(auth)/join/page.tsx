import { redirect } from 'next/navigation'
import { pageMeta } from '@/lib/i18n/meta'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { JoinForm } from '@/components/forms/JoinForm'
import { getI18n } from '@/lib/i18n/server'

export async function generateMetadata() {
  return pageMeta('طلب انضمام', "Request to join")
}

export default async function JoinPage() {
  const user = await getCurrentUser()
  if (user) {
    if (user.role === 'ADMIN') redirect('/admin')
    if (user.status === 'APPROVED') redirect('/dashboard')
    redirect('/request-status')
  }

  const { locale, t } = await getI18n()

  const tracks = await prisma.track.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true },
  })

  return (
    <div>
      <span className="chip">{t('join.chip')}</span>
      <h1 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">{t('join.title')}</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('join.sub')}</p>
      <div className="mt-6">
        <JoinForm tracks={tracks} locale={locale} />
      </div>
    </div>
  )
}
