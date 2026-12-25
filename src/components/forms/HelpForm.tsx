'use client'

import { useActionState } from 'react'
import { addHelpAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { translator, type Locale } from '@/lib/i18n'

export function HelpForm({ points, locale = 'ar' }: { points: number; locale?: Locale }) {
  const [state, formAction] = useActionState(addHelpAction, EMPTY_FORM_STATE)
  const t = translator(locale)

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div>
        <label className="label" htmlFor="helpedName">
          {t('form.help.name')}
        </label>
        <input id="helpedName" name="helpedName" className="input" placeholder={t('form.help.namePlaceholder')} required />
      </div>

      <div>
        <label className="label" htmlFor="description">
          {t('form.help.what')}
        </label>
        <textarea id="description" name="description" rows={3} className="input" placeholder={t('form.help.whatPlaceholder')} required />
      </div>

      <p className="text-xs text-ink-dim">{t('form.help.points', { n: points })}</p>

      <SubmitButton pendingLabel={t('form.help.pending')}>{t('form.help.submit')}</SubmitButton>
    </form>
  )
}
