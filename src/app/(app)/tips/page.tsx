import Link from 'next/link'
import { pageMeta } from '@/lib/i18n/meta'
import tips from '@/content/zono-tips.json'
import { getI18n } from '@/lib/i18n/server'
import { Card, PageTitle } from '@/components/ui'
import { ZonoMoment } from '@/components/ZonoMoment'
import { slugFor, groupLabel, orderGroups, type Tip } from '@/lib/tips'
import { ZonoReader } from '@/components/ZonoReader'
import { tipAudio } from '@/lib/tips-audio'

export async function generateMetadata() {
  return pageMeta('دليل زونو', "Zono guide")
}

export default async function TipsPage() {
  const { locale } = await getI18n()
  const ar = locale !== 'en'
  const all = tips as Tip[]
  const groups = orderGroups(all)

  return (
    <div>
      <PageTitle
        title={ar ? 'دليل زونو' : "Zono's guide"}
        subtitle={
          ar
            ? 'نصايح عملية ترفع ترتيبك، مكتوبة ببساطة. كل نصيحة صفحة لوحدها.'
            : 'Practical tips that raise your rank, written plainly. Every tip has its own page.'
        }
      />

      <div className="mb-6">
        <ZonoMoment locale={locale} line={ar ? 'خد النصيحة، جرّبها، وارجع قوللي عملت إيه.' : 'Take one tip, try it, then tell me how it went.'} />
      </div>

      <div className="space-y-7">
        {groups.map((group) => (
          <section key={group}>
            <h2 className="mb-3 font-display text-lg font-bold text-ink">{groupLabel(group, locale)}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {all
                .filter((tip) => tip.group === group)
                .map((tip) => (
                  <Card key={slugFor(tip)} className="card-pad flex h-full min-w-0 flex-col transition hover:border-electric/50">
                    <Link href={`/tips/${slugFor(tip)}`} className="block min-w-0">
                      <p className="break-words font-semibold leading-relaxed text-ink">
                        {ar ? tip.title_ar : tip.title_en}
                      </p>
                      <p className="mt-2 line-clamp-2 break-words text-sm leading-relaxed text-ink-muted">
                        {ar ? tip.body_ar : tip.body_en}
                      </p>
                      <span className="mt-3 inline-block text-xs font-semibold text-electric">
                        {ar ? 'اقرا النصيحة' : 'Read the tip'}
                      </span>
                    </Link>
                    <div className="mt-auto pt-3">
                      <ZonoReader text={ar ? tip.body_ar : tip.body_en} locale={locale} audioSrc={tipAudio(tip, locale)} compact />
                    </div>
                  </Card>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
