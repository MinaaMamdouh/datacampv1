// GET /c/<certificateId>/card/<link|post>
//
// One component, three kinds of certificate. Each kind gets its own headline,
// its own orange line and its own fact labels, so a weekly award never reads
// like a finished course.

import { getCertificateCard, type CertificateCard } from '@/lib/share-card-data'
import { CARD_SIZES, cardDate, headlineLines, isCardFormat, renderShareCard, type CardContent } from '@/lib/share-card'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

function contentFor(certificate: CertificateCard): CardContent {
  if (certificate.kind === 'WEEKLY_TOP') {
    const week = certificate.weekStart ?? certificate.issuedAt
    return {
      variant: 'certificate',
      name: certificate.memberName,
      program: certificate.program,
      date: week,
      headline: ['Top of', 'the week'],
      sub: 'Top performer of the week',
      pill: 'WEEKLY TOP',
      leftLabel: 'MEMBER',
      rightLabel: 'WEEK OF',
      rightValue: cardDate(week),
    }
  }

  if (certificate.kind === 'TRACK_COMPLETE') {
    return {
      variant: 'certificate',
      name: certificate.memberName,
      program: certificate.program,
      date: certificate.issuedAt,
      headline: headlineLines(certificate.trackName ?? certificate.title, 16),
      sub: 'Track complete',
      pill: 'TRACK COMPLETE',
      leftLabel: 'COMPLETED BY',
      rightLabel: 'DATE',
    }
  }

  return {
    variant: 'certificate',
    name: certificate.memberName,
    program: certificate.program,
    date: certificate.issuedAt,
    subject: certificate.title,
    pill: 'VERIFIED',
    leftLabel: 'AWARDED TO',
    rightLabel: 'DATE',
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string; format: string }> }) {
  const { id, format } = await params
  if (!isCardFormat(format)) return new Response('Not found', { status: 404 })

  const certificate = await getCertificateCard(id)
  if (!certificate) return new Response('Not found', { status: 404 })

  const download = new URL(request.url).searchParams.get('download') === '1'
  const fileName = `techzone-datacamp-${slug(certificate.kind)}-${slug(certificate.title)}-${CARD_SIZES[format].width}x${CARD_SIZES[format].height}.png`

  return renderShareCard(contentFor(certificate), format, new URL(request.url).origin, {
    'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
    'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${fileName}"`,
  })
}
