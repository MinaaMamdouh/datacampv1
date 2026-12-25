'use client'

import { useActionState } from 'react'
import { createPostAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { translator, type Locale } from '@/lib/i18n'

export function PostForm({ locale = 'ar' }: { locale?: Locale }) {
  const [state, formAction] = useActionState(createPostAction, EMPTY_FORM_STATE)
  const t = translator(locale)

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div>
        <label className="label" htmlFor="url">
          {t('form.post.url')}
        </label>
        <input id="url" name="url" dir="ltr" className="input text-start" placeholder="https://www.linkedin.com/posts/..." required />
        <p className="mt-1.5 text-xs text-ink-dim">{t('form.post.hint')}</p>
      </div>

      <SubmitButton pendingLabel={t('form.post.pending')}>{t('form.post.submit')}</SubmitButton>
    </form>
  )
}
