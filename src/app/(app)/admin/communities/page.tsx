import { prisma } from '@/lib/db'
import { pageMeta } from '@/lib/i18n/meta'
import { requireAdmin } from '@/lib/auth'
import { communityReferralCode, communityStats, type CodeOwnerType } from '@/lib/referrals'
import { Card, EmptyState, PageTitle, SectionHeading } from '@/components/ui'
import { CommunityForm } from '@/components/forms/CommunityForm'
import { Zono } from '@/components/Zono'
import { headers } from 'next/headers'

export async function generateMetadata() {
  return pageMeta('المجتمعات والسفراء', "Communities and ambassadors")
}

export default async function AdminCommunitiesPage() {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  await requireAdmin()

  const communities = await prisma.community.findMany({ orderBy: { createdAt: 'desc' } })
  const rows = await Promise.all(
    communities.map(async (community) => {
      const code = await communityReferralCode(community.id, (community.kind === 'AMBASSADOR' ? 'AMBASSADOR' : 'COMMUNITY') as CodeOwnerType)
      const stats = await communityStats(community.id)
      return { ...community, code, stats }
    }),
  )

  const host = (await headers()).get('host') ?? ''
  const proto = process.env.COOKIE_SECURE === '1' || process.env.NODE_ENV === 'production' ? 'https' : 'http'

  return (
    <div>
      <PageTitle
        title="المجتمعات والسفراء"
        subtitle="كل مجتمع أو سفير ليه لينك إحالة خاص، وبتشوف منه كام حد دخل وكام واحد منهم خلّص أول كورس."
      />

      <Card className="card-pad mb-4">
        <SectionHeading title="ضيف مجتمع أو سفير" subtitle="بيتولّد له كود إحالة فورًا، واللينك بيظهر في الجدول." />
        <CommunityForm />
      </Card>

      {rows.length === 0 ? (
        <EmptyState pose={<Zono pose="mapAhead" className="h-32" />} title="مفيش مجتمعات لسه" body="ضيف أول مجتمع من الفورم فوق." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-start text-sm">
            <thead className="bg-panel-soft text-xs text-ink-muted">
              <tr>
                <th className="px-3 py-3 text-start font-semibold">الاسم</th>
                <th className="px-3 py-3 text-start font-semibold">النوع</th>
                <th className="px-3 py-3 text-start font-semibold">لينك الإحالة</th>
                <th className="px-3 py-3 text-start font-semibold">دخلوا</th>
                <th className="px-3 py-3 text-start font-semibold">كملوا أول كورس</th>
                <th className="px-3 py-3 text-start font-semibold">النقاط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-ink">{row.name}</p>
                    {row.contact ? (
                      <p dir="ltr" className="text-start text-xs text-ink-dim">
                        {row.contact}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-muted">{row.kind === 'AMBASSADOR' ? 'سفير' : 'مجتمع'}</td>
                  <td className="px-3 py-3">
                    <p dir="ltr" className="text-start text-xs text-electric">{`${proto}://${host}/r/${row.code}`}</p>
                  </td>
                  <td className="px-3 py-3 font-display text-base font-bold text-ink">{row.stats.joined}</td>
                  <td className="px-3 py-3 font-display text-base font-bold text-ink">{row.stats.completed}</td>
                  <td className="px-3 py-3 font-display text-base font-bold text-electric">{row.stats.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
