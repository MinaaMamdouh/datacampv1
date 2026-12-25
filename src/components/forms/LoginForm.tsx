'use client'

import { useActionState } from 'react'
import { loginAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { translator, type Locale } from '@/lib/i18n'

export function LoginForm({ locale = 'ar' }: { locale?: Locale }) {
  const [state, formAction] = useActionState(loginAction, EMPTY_FORM_STATE)
  const t = translator(locale)

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}

      <div>
        <label className="label" htmlFor="email">
          {t('login.email')}
        </label>
        <input id="email" name="email" type="email" dir="ltr" className="input text-start" placeholder="name@example.com" required />
      </div>

      <div>
        <label className="label" htmlFor="password">
          {t('login.password')}
        </label>
        <input id="password" name="password" type="password" dir="ltr" className="input text-start" required />
      </div>

      <SubmitButton pendingLabel={t('login.pending2')}>
        {t('login.submit')}
      </SubmitButton>
    </form>
  )
}
