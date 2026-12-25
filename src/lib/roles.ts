// The three roles, from the least to the most access.
//
// PARTICIPANT  a student in the cohort: their own dashboard, nothing else.
// MODERATOR    a student who was promoted to review the cohort's work:
//              certificate verification, contributions, posts. They never get
//              emails, join requests, settings or the CSV exports, and the
//              screens they open are read from queries that do not select
//              those fields at all.
// ADMIN        Mina's account: everything, including the role itself.
//
// Roles are plain strings in the database so the same schema runs on SQLite
// and Postgres, so these constants are the one place the values are written.

export const ROLE_PARTICIPANT = 'PARTICIPANT'
export const ROLE_MODERATOR = 'MODERATOR'
export const ROLE_ADMIN = 'ADMIN'

export const ROLE_LABELS: Record<string, string> = {
  [ROLE_PARTICIPANT]: 'مشارك',
  [ROLE_MODERATOR]: 'موديريتور',
  [ROLE_ADMIN]: 'أدمن',
}

export function isAdmin(role: string): boolean {
  return role === ROLE_ADMIN
}

export function isModerator(role: string): boolean {
  return role === ROLE_MODERATOR
}

/** A student account: participates in the ranking, holds a membership card. */
export function isStudent(role: string): boolean {
  return role === ROLE_PARTICIPANT || role === ROLE_MODERATOR
}

/** Admin or moderator: the people who review the cohort's work. */
export function canModerate(role: string): boolean {
  return isAdmin(role) || isModerator(role)
}
