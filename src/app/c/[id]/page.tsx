// A verified certificate's share page. Public, and it reads only the title, the
// member's name, the issue date and the code: no file, no email, no score.

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ShareCardActions } from '@/components/ShareCardActions'
import { cardDate } from '@/lib/share-card'
import { getCertificateCard } from '@/lib/share-card-data'
import { shareWords } from '@/lib/share-copy'
import { siteOrigin } from '@/lib/origin'

type PageProps = { params: Promise<{ id: string }> }

/** The same wording the card uses, per kind. */
function pageTitle(certificate: { kind: string; title: string; trackName: string | null }): string {
  if (certificate.kind === 'WEEKLY_TOP') return 'Top of the week'
  if (certificate.kind === 'TRACK_COMPLETE') return certificate.trackName ?? certificate.title
  return certificate.title
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const certificate = await getCertificateCard(id)
  if (!certificate) return { title: 'Card not found' }

  const title = `${certificate.memberName} · ${pageTitle(certificate)}`
  const description = `Verified on DataCamp · ${certificate.program}`
  const image = `${await siteOrigin()}/c/${id}/card/link`

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function CertificateCardPage({ params }: PageProps) {
  const { id } = await params
  const certificate = await getCertificateCard(id)
  if (!certificate) notFound()

  const origin = await siteOrigin()
  const shareUrl = `${origin}/c/${id}`
  const words = shareWords({
    variant: 'certificate',
    name: certificate.memberName,
    program: certificate.program,
    date: certificate.weekStart ?? certificate.issuedAt,
    subject: certificate.kind === 'TRACK_COMPLETE' ? certificate.trackName ?? certificate.title : certificate.title,
    certKind: certificate.kind,
    url: shareUrl,
  })

  const fileName = `techzone-datacamp-certificate-1080x1350.png`

  return (
    <main dir="ltr" lang="en" className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ember">{certificate.program}</p>

      <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{pageTitle(certificate)}</h1>
      <p dir="ltr" lang="en" className="mt-1.5 text-sm text-ink-muted">
        <bdi>{certificate.memberName}</bdi> · <bdi>{cardDate(certificate.issuedAt)}</bdi>
        {certificate.code ? <bdi>{` · ${certificate.code}`}</bdi> : null}
      </p>

      <div className="mt-5 overflow-hidden rounded-2xl border border-line-soft bg-night">
        <img
          src={`/c/${id}/card/post`}
          alt={`${certificate.memberName} · ${certificate.title}`}
          width={1080}
          height={1350}
          className="block h-auto w-full"
        />
      </div>

      <div className="mt-5">
        <ShareCardActions words={words} downloadUrl={`/c/${id}/card/post?download=1`} fileName={fileName} />
      </div>

      <p dir="ltr" lang="en" className="mt-6 text-xs text-ink-dim">
        Member: <bdi>{certificate.memberName}</bdi>
      </p>
      <p dir="ltr" lang="en" className="mt-2 text-xs leading-relaxed text-ink-dim">
        A verified certificate from this member&apos;s record on the TechZone DataCamp dashboard.
      </p>
      <p className="mt-3 text-xs text-ink-dim">
        <Link href="/" className="font-semibold text-electric hover:underline">
          TechZone
        </Link>{' '}
        · DataCamp
      </p>
    </main>
  )
}
