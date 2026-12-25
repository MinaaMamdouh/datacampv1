// GET /p/<userId>/card/<variant>/<format>
//
// The card as a real image route: a shared link previews the 1200x630 one, and
// "Save the picture" downloads the 1080x1350 one. Public on purpose: a link
// preview is fetched by LinkedIn and WhatsApp, not by the member.

import { getMemberCard } from '@/lib/share-card-data'
import { CARD_SIZES, isCardFormat, isCardVariant, renderShareCard, type CardVariant } from '@/lib/share-card'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; variant: string; format: string }> },
) {
  const { id, variant, format } = await params
  if (!isCardFormat(format) || !isCardVariant(variant) || variant === 'certificate') {
    return new Response('Not found', { status: 404 })
  }

  const member = await getMemberCard(id)
  if (!member) return new Response('Not found', { status: 404 })

  const download = new URL(request.url).searchParams.get('download') === '1'
  const fileName = `techzone-datacamp-${variant}-${slug(member.name)}-${CARD_SIZES[format].width}x${CARD_SIZES[format].height}.png`

  return renderShareCard(
    {
      variant: variant as CardVariant,
      name: member.name,
      program: member.program,
      date: member.acceptedAt,
    },
    format,
    new URL(request.url).origin,
    {
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${fileName}"`,
    },
  )
}
