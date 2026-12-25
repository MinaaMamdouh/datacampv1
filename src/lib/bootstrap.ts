// The first admin, created from the environment.
//
// A fresh database has no accounts at all, so nobody can sign in and nobody can
// approve the first join request: the deployed app would be a dead end. When
// ADMIN_EMAIL and ADMIN_PASSWORD are set and the database has no admin yet,
// this creates that account as ADMIN + APPROVED.
//
// The rules it keeps:
//   - it only ever runs when there is no ADMIN row at all, so an existing
//     admin is never touched, promoted, renamed or given a new password;
//   - it never modifies an account that already exists, whatever its role;
//   - it is idempotent and safe when several server instances boot at once
//     (the email is unique, and losing that race is not an error);
//   - it never throws: a database that is not ready yet must not stop the app
//     from starting, and a bad value must not break the build.
//
// Called once per server instance from instrumentation.ts, and again (cheaply,
// through the memoized promise below) from the sign-in path, so a host that
// does not run instrumentation still bootstraps on the first visit.

import bcrypt from 'bcryptjs'
import { prisma } from './db'
import { ROLE_ADMIN } from './roles'

const MIN_PASSWORD = 8

let started: Promise<void> | null = null

/** Runs the bootstrap once per server instance and never rejects. */
export function ensureBootstrapAdmin(): Promise<void> {
  if (!started) {
    started = run().catch((error) => {
      console.error('[bootstrap] skipped:', error instanceof Error ? error.message : error)
    })
  }
  return started
}

function log(message: string): void {
  console.log(`[bootstrap] ${message}`)
}

async function run(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD ?? ''
  const name = (process.env.ADMIN_NAME ?? '').trim() || 'Admin'

  if (!email || !password) {
    log('ADMIN_EMAIL / ADMIN_PASSWORD not set, nothing to do.')
    return
  }
  if (!email.includes('@')) {
    log(`ADMIN_EMAIL "${email}" does not look like an email address, nothing created.`)
    return
  }
  if (password.length < MIN_PASSWORD) {
    log(`ADMIN_PASSWORD is shorter than ${MIN_PASSWORD} characters, nothing created.`)
    return
  }

  const existingAdmin = await prisma.user.findFirst({
    where: { role: ROLE_ADMIN },
    select: { id: true, email: true },
  })
  if (existingAdmin) {
    log(`an admin already exists (${existingAdmin.email}), left untouched.`)
    return
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  })
  if (existing) {
    // Someone signed up with that address before the first deploy, or the
    // variable points at a participant. Never overwrite an existing account.
    log(`${email} already exists as ${existing.role}, left untouched.`)
    return
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: ROLE_ADMIN,
        status: 'APPROVED',
      },
    })
    log(`created the first admin ${email}.`)
  } catch (error) {
    // Two instances booting together: the unique email settles it, and the
    // other instance's admin is just as good as ours.
    if ((error as { code?: string })?.code === 'P2002') {
      log(`${email} was created by another instance first.`)
      return
    }
    throw error
  }
}
