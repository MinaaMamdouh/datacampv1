import { NextResponse } from 'next/server'
import { resolveCode } from '@/lib/referrals'

// A referral link: /r/<code>. It remembers the code in a cookie and sends the
// visitor to the join form, so the attribution survives the multi-step form,
// the gender step, and someone closing the tab and coming back later.
export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params
  const resolved = await resolveCode(code)

  const target = new URL('/join', request.url)
  if (!resolved) {
    target.searchParams.set('ref', 'invalid')
    return NextResponse.redirect(target)
  }

  const response = NextResponse.redirect(target)
  response.cookies.set('tz_ref', resolved.code, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.COOKIE_SECURE === '1' || (process.env.NODE_ENV === 'production' && !!process.env.VERCEL),
  })
  return response
}
