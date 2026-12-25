import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { prisma } from './db'
import { canModerate, isAdmin } from './roles'

const COOKIE_NAME = 'tz_session'
const SESSION_DAYS = 30

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/** Creates a server-side session row and sets the http-only cookie. */
export async function createSession(userId: string): Promise<void> {
  const token = crypto.randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)

  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } })

  const jar = await cookies()
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    // Local dev runs on plain http, so only require HTTPS when told to.
    secure: process.env.COOKIE_SECURE === '1' || process.env.NODE_ENV === 'production' && !!process.env.VERCEL,
    path: '/',
    expires: expiresAt,
  })
}

export async function destroySession(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
  }
  jar.delete(COOKIE_NAME)
}

export type SessionUser = {
  id: string
  name: string
  email: string
  role: string
  status: string
  gender: string
  theme: string
  linkedinUrl: string | null
  linkedinSlug: string | null
}

/** Reads the session cookie and returns the signed-in user, or null. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  })
  if (!session) return null

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.deleteMany({ where: { id: session.id } })
    return null
  }

  const user = session.user
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    gender: user.gender,
    theme: user.theme,
    linkedinUrl: user.linkedinUrl,
    linkedinSlug: user.linkedinSlug,
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

/** Any signed-in user who is allowed to see the dashboard. */
export async function requireApprovedUser(): Promise<SessionUser> {
  const user = await requireUser()
  if (user.role === 'ADMIN') return user
  if (user.status !== 'APPROVED') redirect('/pending')
  return user
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser()
  if (!isAdmin(user.role)) redirect('/dashboard')
  return user
}

/**
 * The review screens: admin or moderator.
 *
 * This is the guard the moderation pages call. It is deliberately separate
 * from requireAdmin so a page can say "a reviewer may open this" and the
 * narrower admin pages keep their own check.
 */
export async function requireModerator(): Promise<SessionUser> {
  const user = await requireUser()
  if (!canModerate(user.role)) redirect('/dashboard')
  return user
}
