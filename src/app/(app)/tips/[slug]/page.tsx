import Link from 'next/link'
import { notFound } from 'next/navigation'
import tips from '@/content/zono-tips.json'
import { getI18n } from '@/lib/i18n/server'
import { Card } from '@/components/ui'
import { GROUP_LABELS, slugFor, type Tip } from '@/lib/tips'
import { ZonoReader } from '@/components/ZonoReader'
import { tipAudio } from '@/lib/tips-audio'

export default async function TipPage({ params }: { params: Promise<{ slug: string }> }) {
  const { locale } = await getI18n()
  const ar = locale !== 'en'
  const { slug } = await params
  const all = tips as Tip[]
  const tip = all.find((item) => slugFor(item) === slug)
  if (!tip) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link href="/tips" className="text-sm font-semibold text-electric hover:underline">
        {ar ? 'رجوع لدليل زونو' : "Back to Zono's guide"}
      </Link>

      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
        {ar ? GROUP_LABELS[tip.group]?.ar ?? tip.group : GROUP_LABELS[tip.group]?.en ?? tip.group}
      </p>
      <h1 className="mt-2 break-words font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
        {ar ? tip.title_ar : tip.title_en}
      </h1>

      <Card className="card-pad mt-5">
        <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-ink-muted">
          {ar ? tip.body_ar : tip.body_en}
        </p>
        <ZonoReader text={ar ? tip.body_ar : tip.body_en} locale={locale} audioSrc={tipAudio(tip, locale)} />
      </Card>
    </div>
  )
}
