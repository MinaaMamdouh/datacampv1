'use client'

import { useActionState } from 'react'
import { addContributionAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { translator, type Locale } from '@/lib/i18n'

const KINDS = [
  { value: 'TEXT', key: 'contribute.kindText' },
  { value: 'VIDEO', key: 'contribute.kindVideo' },
  { value: 'LINK', key: 'contribute.kindLink' },
]

export function ContributionForm({ locale = 'ar' }: { locale?: Locale }) {
  const [state, formAction] = useActionState(addContributionAction, EMPTY_FORM_STATE)
  const t = translator(locale)

  return (
    <form action={formAction} className="mt-3 space-y-3">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="contribution-kind">
            {t('contribute.kind')}
          </label>
          <select id="contribution-kind" name="kind" className="input" defaultValue="TEXT">
            {KINDS.map((kind) => (
              <option key={kind.value} value={kind.value}>
                {t(kind.key)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="contribution-title">
            {t('contribute.titleLabel')}
          </label>
          <input
            id="contribution-title"
            name="title"
            className="input"
            placeholder={t('contribute.titlePlaceholder')}
            required
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="contribution-description">
          {t('contribute.descLabel')}
        </label>
        <textarea
          id="contribution-description"
          name="description"
          rows={2}
          className="input resize-y"
          placeholder={t('contribute.descPlaceholder')}
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="contribution-content">
          {t('contribute.contentLabel')}
        </label>
        <textarea
          id="contribution-content"
          name="content"
          rows={3}
          dir="auto"
          className="input resize-y"
          placeholder={t('contribute.contentPlaceholder')}
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="contribution-name">
          {t('contribute.nameLabel')}
        </label>
        <input
          id="contribution-name"
          name="displayName"
          className="input"
          placeholder={t('contribute.namePlaceholder')}
        />
      </div>

      <SubmitButton className="btn-primary px-4 py-2 text-sm">{t('contribute.submit')}</SubmitButton>
    </form>
  )
}
