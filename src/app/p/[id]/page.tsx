// The page a member shares: their card, a button to save it, and the words to
// post with it. Public, because the point is that other people open the link.
//
// It shows the name, the program and the acceptance date. Nothing else from
// the record is read here, so a shared link cannot leak an email, a file or a
// score.

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ShareCardActions } from '@/components/ShareCardActions'
import { cardDate } from '@/lib/share-card'
import { getMemberCard } from '@/lib/share-card-data'
import { shareWords } from '@/lib/share-copy'
import { siteOrigin } from '@/lib/origin'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ variant?: string }>
}

const HEADLINE = {
  accepted: 'I got into DataCamp',
  scholarship: 'I got a DataCamp scholarship',
} as const

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { id } = await params
  const { variant } = await searchParams
  const member = await getMemberCard(id)
  if (!member) return { title: 'Card not found' }

  const kind = variant === 'scholarship' ? 'scholarship' : 'accepted'
  const title = `${member.name} · ${HEADLINE[kind]}`
  const description = `${member.program} · ${cardDate(member.acceptedAt)}`
  const image = `${await siteOrigin()}/p/${id}/card/${kind}/link`

  return {
    title,
    description,
    // A person's name and date should not end up in a search index, but the
    // link still previews as a card wherever it is pasted.
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: `${member.name} · ${HEADLINE[kind]}` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function MemberCardPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { variant } = await searchParams
  const member = await getMemberCard(id)
  if (!member) notFound()

  const kind = variant === 'scholarship' ? 'scholarship' : 'accepted'
  const origin = await siteOrigin()
  const shareUrl = `${origin}/p/${id}${kind === 'scholarship' ? '?variant=scholarship' : ''}`
  const words = shareWords({
    variant: kind,
    name: member.name,
    program: member.program,
    date: member.acceptedAt,
    url: shareUrl,
  })

  const fileName = `techzone-datacamp-${kind}-${member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'card'}-1080x1350.png`

  return (
    <main dir="ltr" lang="en" className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ember">{member.program}</p>
        <div className="flex gap-1 rounded-full border border-line-soft p-1 text-xs font-semibold">
          <Link
            href={`/p/${id}`}
            className={`rounded-full px-3 py-1.5 ${kind === 'accepted' ? 'bg-panel-soft text-ink' : 'text-ink-dim hover:text-ink'}`}
          >
            Accepted
          </Link>
          <Link
            href={`/p/${id}?variant=scholarship`}
            className={`rounded-full px-3 py-1.5 ${kind === 'scholarship' ? 'bg-panel-soft text-ink' : 'text-ink-dim hover:text-ink'}`}
          >
            Scholarship
          </Link>
        </div>
      </div>

      <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{HEADLINE[kind]}</h1>
      <p dir="ltr" lang="en" className="mt-1.5 text-sm text-ink-muted">
        {/* bdi isolates the name: a legacy Arabic name in an English sentence
            would otherwise reorder the words around it. */}
        <bdi>{member.name}</bdi> · <bdi>{cardDate(member.acceptedAt)}</bdi>
      </p>

      <div className="mt-5 overflow-hidden rounded-2xl border border-line-soft bg-night">
        {/* The same PNG the download gives: nothing is redrawn in the browser. */}
        <img
          src={`/p/${id}/card/${kind}/post`}
          alt={`${member.name} · ${HEADLINE[kind]} · ${member.program}`}
          width={1080}
          height={1350}
          className="block h-auto w-full"
        />
      </div>

      <div className="mt-5">
        <ShareCardActions
          words={words}
          downloadUrl={`/p/${id}/card/${kind}/post?download=1`}
          fileName={fileName}
        />
      </div>

      {/* The name is never put inside an English sentence here: a possessive
          after an Arabic name reorders the line. It gets its own field. */}
      <p dir="ltr" lang="en" className="mt-6 text-xs text-ink-dim">
        Member: <bdi>{member.name}</bdi>
      </p>
      <p dir="ltr" lang="en" className="mt-2 text-xs leading-relaxed text-ink-dim">
        Drawn from this member&apos;s record on the TechZone DataCamp dashboard: the name, the program and the day the
        request was approved. Nothing else is on it.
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
