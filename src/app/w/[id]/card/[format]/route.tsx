// GET /w/<userId>/card/<link|post>
//
// The week summary the dashboard already counts, as a card: the member, the
// week, and the points earned in it.

import { getWeeklyCard } from '@/lib/share-card-data'
import { CARD_SIZES, isCardFormat, renderShareCard } from '@/lib/share-card'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request, { params }: { params: Promise<{ id: string; format: string }> }) {
  const { id, format } = await params
  if (!isCardFormat(format)) return new Response('Not found', { status: 404 })

  const week = await getWeeklyCard(id)
  if (!week) return new Response('Not found', { status: 404 })

  const download = new URL(request.url).searchParams.get('download') === '1'
  const fileName = `techzone-datacamp-week-${CARD_SIZES[format].width}x${CARD_SIZES[format].height}.png`

  return renderShareCard(
    {
      variant: 'weekly',
      name: week.name,
      program: week.program,
      date: new Date(),
      headline: ['My week in', 'DataCamp'],
      sub: week.rangeLabel,
      pill: 'THIS WEEK',
      leftLabel: 'MEMBER',
      rightLabel: 'POINTS',
      rightValue: String(week.points),
    },
    format,
    new URL(request.url).origin,
    {
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${fileName}"`,
    },
  )
}
