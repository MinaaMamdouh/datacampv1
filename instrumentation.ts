// Runs once when a server instance starts. On a fresh deploy this is where the
// first admin comes from: the database starts empty, so without it nobody could
// sign in to approve the first join request. See src/lib/bootstrap.ts.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { ensureBootstrapAdmin } = await import('./src/lib/bootstrap')
  await ensureBootstrapAdmin()
}
