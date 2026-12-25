// ---------------------------------------------------------------------------
// DataCamp certificate verification.
//
// One switch point. We do not yet have a confirmed public DataCamp endpoint or
// the exact code format printed on a real certificate, so the check reports
// "unsupported" and every upload goes to the admin queue with its code shown.
// When the format is known, set DATACAMP_VERIFY_URL (and adjust the response
// mapping below) and the same call starts verifying automatically. Nothing else
// in the app needs to change: the caller only reads `state`.
// ---------------------------------------------------------------------------

export type VerifyState = 'verified' | 'unverified' | 'unsupported'

export type VerifyInput = {
  code: string
  studentName: string
  courseName?: string | null
  trackName?: string | null
}

export type VerifyResult = {
  state: VerifyState
  reason?: string
  holderName?: string
  courseName?: string
}

const ENDPOINT = process.env.DATACAMP_VERIFY_URL

export async function checkDataCampCertificate(input: VerifyInput): Promise<VerifyResult> {
  const code = input.code.trim()
  if (code.length < 4) return { state: 'unverified', reason: 'code-too-short' }

  if (!ENDPOINT) {
    // No confirmed endpoint yet: keep the student moving and let the admin decide.
    return { state: 'unsupported', reason: 'no-endpoint' }
  }

  try {
    const url = new URL(ENDPOINT)
    url.searchParams.set('code', code)
    const response = await fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store' })
    if (!response.ok) return { state: 'unverified', reason: `http-${response.status}` }

    const data = (await response.json()) as {
      holder?: string
      course?: string
      valid?: boolean
    }

    if (!data.valid) return { state: 'unverified', reason: 'not-found' }

    const samePerson = normalise(data.holder ?? '').includes(normalise(firstTwoWords(input.studentName)))
    const sameCourse = input.courseName
      ? normalise(data.course ?? '').includes(normalise(input.courseName))
      : true

    if (!samePerson) return { state: 'unverified', reason: 'name-mismatch', holderName: data.holder, courseName: data.course }
    if (!sameCourse) return { state: 'unverified', reason: 'course-mismatch', holderName: data.holder, courseName: data.course }

    return { state: 'verified', holderName: data.holder, courseName: data.course }
  } catch {
    return { state: 'unsupported', reason: 'check-failed' }
  }
}

function normalise(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function firstTwoWords(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).join(' ')
}

export const VERIFY_STATE_LABELS: Record<string, { ar: string; en: string }> = {
  VERIFIED: { ar: 'متحققة', en: 'Verified' },
  PENDING: { ar: 'مستنية مراجعة', en: 'Awaiting review' },
  REJECTED: { ar: 'مرفوضة', en: 'Rejected' },
}
