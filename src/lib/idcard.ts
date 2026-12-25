// ---------------------------------------------------------------------------
// The TechZone ID card.
//
// One card per participant, with a stable member number and a token behind the
// QR. The tier is a pure function of the points the app already computes plus
// the person's rank: it is never stored and never set by hand, so it can only
// ever say what the numbers say.
//
// The card itself is drawn in the browser (components/IdCard.tsx) and this
// module only decides the facts: member number, tier, what the next tier
// costs, and what the public verification page is allowed to show.
// ---------------------------------------------------------------------------

import crypto from 'node:crypto'
import { prisma } from './db'
import { isStudent } from './roles'
import { getLeaderboard, getProgress } from './progress'
import { nextTierFor, tierFor, type TierKey } from './tiers'

export { TIERS, TIER_STYLE, tierFor, nextTierFor } from './tiers'
export type { TierKey } from './tiers'

export type CardData = {
  name: string
  initial: string
  memberNo: string
  token: string
  points: number
  rank: number
  cohortSize: number
  tier: TierKey
  nextTier: TierKey | null
  pointsToNext: number
  certificateCount: number
  contributionCount: number
  completedTracks: number
  trackCount: number
}

/** Assign the member number and the QR token the first time a card is opened. */
async function ensureCard(userId: string): Promise<{ memberNo: string; token: string }> {
  const current = await prisma.user.findUnique({
    where: { id: userId },
    select: { memberNo: true, verifyToken: true },
  })
  if (current?.memberNo && current.verifyToken) {
    return { memberNo: current.memberNo, token: current.verifyToken }
  }

  let memberNo = current?.memberNo ?? ''
  if (!memberNo) {
    const rows = await prisma.user.findMany({
      where: { memberNo: { not: null } },
      select: { memberNo: true },
    })
    let max = 0
    for (const row of rows) {
      const digits = Number((row.memberNo ?? '').replace(/\D/g, ''))
      if (Number.isFinite(digits)) max = Math.max(max, digits)
    }
    memberNo = `TZ-${String(max + 1).padStart(4, '0')}`
  }
  const token = current?.verifyToken ?? crypto.randomBytes(18).toString('base64url')

  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { memberNo, verifyToken: token },
        select: { memberNo: true, verifyToken: true },
      })
      return { memberNo: updated.memberNo ?? memberNo, token: updated.verifyToken ?? token }
    } catch {
      // Someone else took that number in the same moment: move to the next one.
      memberNo = `TZ-${String(Number(memberNo.replace(/\D/g, '')) + 1).padStart(4, '0')}`
    }
  }
  throw new Error('member number could not be assigned')
}

export async function getCardData(userId: string): Promise<CardData | null> {
  const [user, progress, leaderboard, card, contributionCount] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
    getProgress(userId),
    getLeaderboard(),
    ensureCard(userId),
    prisma.contribution.count({ where: { userId, status: 'APPROVED' } }),
  ])
  if (!user) return null

  const myRank = leaderboard.find((row) => row.userId === userId)
  const tier = tierFor(progress.totalPoints)
  const next = nextTierFor(tier, progress.totalPoints)

  return {
    name: user.name,
    initial: user.name.trim().charAt(0),
    memberNo: card.memberNo,
    token: card.token,
    points: progress.totalPoints,
    rank: myRank?.rank ?? 0,
    cohortSize: leaderboard.length,
    tier,
    nextTier: next?.key ?? null,
    pointsToNext: next?.points ?? 0,
    certificateCount: progress.certificateCount,
    contributionCount,
    completedTracks: progress.completedTracks,
    trackCount: progress.tracks.length,
  }
}

export type PublicCard = {
  name: string
  memberNo: string
  points: number
  tier: TierKey
  rank: number
  cohortSize: number
}

/**
 * What the QR opens. Name, member number, tier, points and the rank position,
 * and nothing else: no email, no profile fields, no certificate files.
 */
export async function getPublicCard(token: string): Promise<PublicCard | null> {
  if (!token || token.length < 8) return null
  const user = await prisma.user.findUnique({
    where: { verifyToken: token },
    select: { id: true, name: true, memberNo: true, status: true, role: true },
  })
  // A moderator is a student with a review role, so their card verifies too.
  // An admin has no membership card at all.
  if (!user || user.status !== 'APPROVED' || !isStudent(user.role)) return null

  const [progress, leaderboard] = await Promise.all([getProgress(user.id), getLeaderboard()])
  const myRank = leaderboard.find((row) => row.userId === user.id)

  return {
    name: user.name,
    memberNo: user.memberNo ?? '',
    points: progress.totalPoints,
    tier: tierFor(progress.totalPoints),
    rank: myRank?.rank ?? 0,
    cohortSize: leaderboard.length,
  }
}
