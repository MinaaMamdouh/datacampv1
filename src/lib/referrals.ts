// Referrals: one code per person, one per community or ambassador, one
// attribution row per signup, and points that land once.
//
// The attribution is written at signup (when the admin approves the join
// request, which is when the account is created) and never recomputed. Points
// are awarded on a verified action, the first verified course certificate, so a
// bare signup earns nothing and a refresh cannot pay twice.

import crypto from 'node:crypto'
import { prisma } from './db'
import { getSettings } from './progress'

export type CodeOwnerType = 'USER' | 'COMMUNITY' | 'AMBASSADOR'

function newCode(): string {
  // 8 characters, no vowels to avoid accidental words.
  const alphabet = 'BCDFGHJKLMNPQRSTVWXZ23456789'
  const bytes = crypto.randomBytes(8)
  return [...bytes].map((byte) => alphabet[byte % alphabet.length]).join('')
}

export async function userReferralCode(userId: string): Promise<string> {
  const existing = await prisma.referralCode.findUnique({ where: { userId } })
  if (existing) return existing.code
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const created = await prisma.referralCode.create({ data: { code: newCode(), ownerType: 'USER', userId } })
      return created.code
    } catch {
      // Code collision or a parallel create: try again, then read what exists.
      const again = await prisma.referralCode.findUnique({ where: { userId } })
      if (again) return again.code
    }
  }
  throw new Error('could not create a referral code')
}

export async function communityReferralCode(communityId: string, ownerType: CodeOwnerType = 'COMMUNITY'): Promise<string> {
  const existing = await prisma.referralCode.findUnique({ where: { communityId } })
  if (existing) return existing.code
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const created = await prisma.referralCode.create({ data: { code: newCode(), ownerType, communityId } })
      return created.code
    } catch {
      const again = await prisma.referralCode.findUnique({ where: { communityId } })
      if (again) return again.code
    }
  }
  throw new Error('could not create a community referral code')
}

export async function resolveCode(raw: string) {
  const code = raw.trim().toUpperCase()
  if (!/^[A-Z0-9]{4,16}$/.test(code)) return null
  return prisma.referralCode.findUnique({
    where: { code },
    include: {
      user: { select: { id: true, name: true, email: true } },
      community: { select: { id: true, name: true, kind: true } },
    },
  })
}

export type AttributionResult =
  | { ok: true; referralId: string; sourceType: string; name: string }
  | { ok: false; reason: 'unknown-code' | 'self' | 'already' }

/** Writes the one attribution row for a new account. Safe to call twice. */
export async function attributeSignup(input: {
  code: string | null | undefined
  referredUserId: string
  email: string
}): Promise<AttributionResult> {
  if (!input.code) return { ok: false, reason: 'unknown-code' }
  const resolved = await resolveCode(input.code)
  if (!resolved) return { ok: false, reason: 'unknown-code' }

  // A person cannot come in through their own code.
  if (resolved.user && resolved.user.email.toLowerCase() === input.email.toLowerCase()) {
    return { ok: false, reason: 'self' }
  }

  const existing = await prisma.referral.findUnique({ where: { referredUserId: input.referredUserId } })
  if (existing) return { ok: false, reason: 'already' }

  const created = await prisma.referral.create({
    data: {
      code: resolved.code,
      codeId: resolved.id,
      sourceType: resolved.ownerType,
      referrerUserId: resolved.userId ?? null,
      communityId: resolved.communityId ?? null,
      referredUserId: input.referredUserId,
    },
  })
  return {
    ok: true,
    referralId: created.id,
    sourceType: resolved.ownerType,
    name: resolved.user?.name ?? resolved.community?.name ?? '',
  }
}

/**
 * Pays the referral points once, when the referred person's first course
 * certificate is verified. The `awardedAt: null` guard makes a second call a
 * no-op even if two requests arrive together.
 */
export async function awardReferralForFirstCourse(
  referredUserId: string,
  certificateId: string,
): Promise<{ awarded: boolean; points: number }> {
  const referral = await prisma.referral.findUnique({ where: { referredUserId } })
  if (!referral || referral.awardedAt) return { awarded: false, points: 0 }

  const settings = await getSettings()

  // No cap on how many people one member can bring in: every referral pays,
  // however many of them there are. Only the self-approval guard stands, in
  // approveRequestAction, so a reviewer can never pay themselves.

  const { count } = await prisma.referral.updateMany({
    where: { id: referral.id, awardedAt: null },
    data: { awardedAt: new Date(), awardedPoints: settings.referralPoints, firstCertificateId: certificateId },
  })
  return count === 1 ? { awarded: true, points: settings.referralPoints } : { awarded: false, points: 0 }
}

export type ReferralStats = { joined: number; completed: number; points: number }

function summarise(rows: { awardedAt: Date | null; awardedPoints: number }[]): ReferralStats {
  return {
    joined: rows.length,
    completed: rows.filter((row) => row.awardedAt).length,
    points: rows.reduce((sum, row) => sum + row.awardedPoints, 0),
  }
}

export async function referralStats(userId: string): Promise<ReferralStats> {
  return summarise(await prisma.referral.findMany({ where: { referrerUserId: userId } }))
}

export async function communityStats(communityId: string): Promise<ReferralStats> {
  return summarise(await prisma.referral.findMany({ where: { communityId } }))
}
