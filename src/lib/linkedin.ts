// LinkedIn link handling for completion posts.
//
// A completion post is submitted as a link. We normalise it (https, www host,
// no tracking query, no trailing slash) and pull the author slug out of the
// path so it can be compared with the slug of the person's profile URL.

export type NormalizedPost = {
  url: string
  slug: string | null
  kind: 'post' | 'feed'
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string }

const ERR_NOT_URL = 'مش عارفين نقرا اللينك ده. جرّب تنسخه من البوست نفسه.'
const ERR_NOT_LINKEDIN = 'اللينك ده مش من LinkedIn. لازم يكون بوست على linkedin.com'
const ERR_PROFILE = 'اللينك ده بروفايل مش بوست. ارفع لينك البوست نفسه.'
const ERR_NOT_POST = 'اللينك لازم يكون بوست على LinkedIn. الصق لينك البوست نفسه.'
const ERR_PROFILE_LINK = 'لينك LinkedIn مش مظبوط. لازم يكون شكله كده: linkedin.com/in/username'

function parseLooseUrl(raw: string): URL | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/+/, '')}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url
  } catch {
    return null
  }
}

function isLinkedInHost(hostname: string): boolean {
  const host = hostname.toLowerCase()
  return host === 'linkedin.com' || host.endsWith('.linkedin.com')
}

/** Normalises a LinkedIn post link. */
export function normalizePostUrl(raw: string): Result<NormalizedPost> {
  const url = parseLooseUrl(raw)
  if (!url) return { ok: false, error: ERR_NOT_URL }
  if (!isLinkedInHost(url.hostname)) return { ok: false, error: ERR_NOT_LINKEDIN }

  const segments = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)
  const head = (segments[0] ?? '').toLowerCase()

  if (head === 'in') return { ok: false, error: ERR_PROFILE }

  let path: string
  let slug: string | null = null
  let kind: 'post' | 'feed' = 'post'

  if (head === 'posts' && segments[1]) {
    const segment = segments[1]
    path = `/posts/${segment}`
    if (!segment.startsWith('urn:')) {
      const beforeUnderscore = segment.split('_')[0]
      slug = beforeUnderscore ? beforeUnderscore.toLowerCase() : null
    }
  } else if (head === 'feed' && segments[1]?.toLowerCase() === 'update' && segments[2]) {
    kind = 'feed'
    path = `/feed/update/${segments[2]}`
  } else if (head === 'pulse' && segments[1]) {
    path = `/pulse/${segments[1]}`
  } else {
    return { ok: false, error: ERR_NOT_POST }
  }

  return { ok: true, value: { url: `https://www.linkedin.com${path}`, slug, kind } }
}

/** Normalises a LinkedIn profile link and returns its public slug. */
export function normalizeProfileUrl(raw: string): Result<{ url: string; slug: string }> {
  const url = parseLooseUrl(raw)
  if (!url) return { ok: false, error: ERR_PROFILE_LINK }
  if (!isLinkedInHost(url.hostname)) return { ok: false, error: ERR_PROFILE_LINK }

  const segments = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)
  if ((segments[0] ?? '').toLowerCase() !== 'in' || !segments[1]) {
    return { ok: false, error: ERR_PROFILE_LINK }
  }
  const slug = segments[1].toLowerCase().replace(/[^a-z0-9-]/g, '')
  if (slug.length < 2) return { ok: false, error: ERR_PROFILE_LINK }

  return { ok: true, value: { url: `https://www.linkedin.com/in/${slug}`, slug } }
}

function canonical(slug: string): string {
  return slug.toLowerCase().replace(/[^a-z0-9]/g, '')
}

/**
 * Compares the author slug of a post link with the person's profile slug.
 * LinkedIn sometimes truncates one of them, so a prefix match counts as a
 * match. When either side is missing we cannot tell, and the post is flagged
 * for the admin instead of being blocked.
 */
export function compareSlugs(profileSlug: string | null, postSlug: string | null): 'match' | 'mismatch' | 'unknown' {
  if (!profileSlug || !postSlug) return 'unknown'
  const a = canonical(profileSlug)
  const b = canonical(postSlug)
  if (!a || !b) return 'unknown'
  if (a === b) return 'match'
  if (a.length >= 6 && b.startsWith(a)) return 'match'
  if (b.length >= 6 && a.startsWith(b)) return 'match'
  return 'mismatch'
}
