/**
 * PLACEHOLDER: Google sign-in goes here.
 *
 * Deliberately not built. When Google OAuth credentials exist, this box is
 * replaced by a real "Continue with Google" button that starts the OAuth flow
 * and, for a new account, still sends the person through the full join request
 * (name, DataCamp email, LinkedIn, level, goal, skills) before anything counts.
 * Email and password is the only sign-in path until then.
 */
export function GooglePlaceholder({ locale }: { locale: string }) {
  const ar = locale !== 'en'
  return (
    <div className="rounded-xl border border-dashed border-line bg-white/[0.02] px-4 py-3">
      <p className="text-sm font-semibold text-ink-muted">{ar ? 'الدخول بجوجل' : 'Continue with Google'}</p>
      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
        {ar
          ? 'متأجل لحد ما بيانات Google OAuth تبقى جاهزة. حسابك وباسوردك شغالين عادي.'
          : 'Postponed until the Google OAuth credentials are ready. Email and password work as normal.'}
      </p>
    </div>
  )
}
