// ---------------------------------------------------------------------------
// Zono's lines.
//
// Zono walks with the participant. Every screen shows him once, with one short
// line that fits where the student actually is: just starting, in the middle,
// almost there, done. The line is picked with a seed taken from real progress,
// so two students read different words and the words change as they move,
// without a random flicker on every reload. Both languages come from the
// dictionary, so Arabic and English always say the same thing.
// ---------------------------------------------------------------------------

import type { Translate } from './i18n'

function pick(t: Translate, keys: string[], seed: number, vars?: Record<string, string | number>): string {
  const index = Math.abs(Math.trunc(seed)) % keys.length
  return t(keys[index], vars)
}

export function dashboardLine(
  t: Translate,
  s: { certificateCount: number; helpCount: number; goal: number; percent: number; rank: number },
): string {
  const seed = s.certificateCount * 3 + s.helpCount + s.rank
  if (s.certificateCount === 0) return pick(t, ['zono.dash.start1', 'zono.dash.start2'], seed)
  if (s.percent >= 100) return pick(t, ['zono.dash.done1', 'zono.dash.done2'], seed)
  if (s.percent >= 60) {
    return pick(t, ['zono.dash.almost1', 'zono.dash.almost2'], seed, { n: Math.max(1, s.goal - s.certificateCount) })
  }
  return pick(t, ['zono.dash.mid1', 'zono.dash.mid2', 'zono.dash.mid3'], seed)
}

export function tracksLine(t: Translate, s: { started: number; completed: number; certificates: number }): string {
  if (s.started === 0) return t('zono.tracks.none')
  if (s.completed > 0) return pick(t, ['zono.tracks.done1', 'zono.tracks.done2'], s.completed + s.started, { n: s.completed })
  return pick(t, ['zono.tracks.some1', 'zono.tracks.some2'], s.started + s.certificates, {
    started: s.started,
    n: s.certificates,
  })
}

export function trackLine(t: Translate, s: { percent: number; certified: number; total: number }): string {
  if (s.percent >= 100) return t('zono.track.done')
  if (s.certified === 0) return t('zono.track.start')
  if (s.percent >= 50) return t('zono.track.mid', { n: s.total - s.certified })
  return t('zono.track.early', { n: s.certified })
}

export function reviewLine(t: Translate, status: 'PENDING' | 'APPROVED' | 'REJECTED'): string {
  if (status === 'APPROVED') return t('zono.review.approved')
  if (status === 'REJECTED') return t('zono.review.rejected')
  return t('zono.review.pending')
}

export function leaderboardLine(t: Translate, rank: number | undefined, total: number): string {
  if (!rank) return t('zono.lb.none')
  if (rank === 1) return t('zono.lb.first')
  if (rank <= 3) return t('zono.lb.top3')
  return t('zono.lb.mid', { rank, total })
}

export function certificatesLine(t: Translate, count: number): string {
  return pick(t, ['zono.certs.one', 'zono.certs.many'], count, { n: count })
}

export function postsLine(t: Translate, count: number): string {
  if (count === 0) return t('zono.posts.none')
  return t('zono.posts.some', { n: count })
}

export function helpLine(t: Translate, count: number, points: number): string {
  if (count === 0) return t('zono.help.none')
  return t('zono.help.some', { n: count, points })
}

export function celebrationLine(t: Translate, remaining: number): string {
  if (remaining > 0) return t('zono.celebration.remaining', { n: remaining })
  return t('zono.celebration.done')
}

export function profileLine(t: Translate, s: { certificates: number; helpPoints: number; rank: number | undefined }): string {
  return pick(t, ['zono.profile.one', 'zono.profile.two'], s.certificates * 2 + s.helpPoints + (s.rank ?? 0), {
    certs: s.certificates,
    points: s.helpPoints,
  })
}
