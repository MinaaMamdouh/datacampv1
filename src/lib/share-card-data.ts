// Loads the record a card is drawn from: a member (acceptance or scholarship),
// one verified certificate of any kind, or the week the dashboard already
// counts.
//
// The public card pages take an id and return only what is printed on the card.
// No email, no points ledger, no files.

import { prisma } from './db'
import { PROGRAM, type CardVariant } from './share-card'
import { getWeekSummary } from './weekly'

export type MemberCard = {
  id: string
  name: string
  acceptedAt: Date
  program: string
}

export type CertificateKind = 'COURSE' | 'WEEKLY_TOP' | 'TRACK_COMPLETE'

export type CertificateCard = {
  id: string
  memberName: string
  title: string
  issuedAt: Date
  code: string | null
  program: string
  kind: CertificateKind
  trackName: string | null
  weekStart: Date | null
  awardedFor: string | null
}

export type WeeklyCard = {
  id: string
  name: string
  rangeLabel: string
  points: number
  rank: number
  cohortSize: number
  certificates: number
  program: string
}

/** An accepted member, and the day their request was approved. */
export async function getMemberCard(userId: string): Promise<MemberCard | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, status: true, role: true, createdAt: true },
  })
  if (!user || user.status !== 'APPROVED') return null

  // The approval date is the honest "accepted on" date. Accounts made before
  // join requests existed fall back to when the account was created.
  const request = await prisma.joinRequest.findFirst({
    where: { userId: user.id, status: 'APPROVED' },
    select: { reviewedAt: true },
    orderBy: { reviewedAt: 'asc' },
  })

  return {
    id: user.id,
    name: user.name,
    acceptedAt: request?.reviewedAt ?? user.createdAt,
    program: PROGRAM,
  }
}

/** One verified certificate, with the member it belongs to. */
export async function getCertificateCard(certificateId: string): Promise<CertificateCard | null> {
  const certificate = await prisma.certificate.findUnique({
    where: { id: certificateId },
    select: {
      id: true,
      title: true,
      kind: true,
      verification: true,
      issuedAt: true,
      code: true,
      weekStart: true,
      awardedFor: true,
      user: { select: { name: true } },
      track: { select: { name: true } },
    },
  })
  if (!certificate || certificate.verification !== 'VERIFIED') return null

  const kind: CertificateKind =
    certificate.kind === 'WEEKLY_TOP' || certificate.kind === 'TRACK_COMPLETE' ? certificate.kind : 'COURSE'

  return {
    id: certificate.id,
    memberName: certificate.user.name,
    title: certificate.title,
    issuedAt: certificate.issuedAt,
    code: certificate.code,
    program: PROGRAM,
    kind,
    trackName: certificate.track?.name ?? null,
    weekStart: certificate.weekStart,
    awardedFor: certificate.awardedFor,
  }
}

/** This week, from the same numbers the dashboard prints. */
export async function getWeeklyCard(userId: string): Promise<WeeklyCard | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, status: true },
  })
  if (!user || user.status !== 'APPROVED') return null

  const summary = await getWeekSummary(user.id, 'en')
  return {
    id: user.id,
    name: summary.name,
    rangeLabel: summary.rangeLabel,
    points: summary.weekPoints,
    rank: summary.rank,
    cohortSize: summary.cohortSize,
    certificates: summary.weekCertificateCount,
    program: PROGRAM,
  }
}

export function isMemberVariant(variant: CardVariant): boolean {
  return variant === 'accepted' || variant === 'scholarship'
}
