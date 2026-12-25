'use client'

import { useActionState } from 'react'
import { submitFeedbackAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert, Card } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { Zono } from '@/components/Zono'
import { translator, type Locale } from '@/lib/i18n'

/**
 * The feedback box and its three questions. The thank you replaces the form
 * once it lands, and it repeats back what the person allowed, so nobody has to
 * guess what they agreed to.
 */
export function FeedbackForm({ locale = 'ar' }: { locale?: Locale }) {
  const [state, formAction] = useActionState(submitFeedbackAction, EMPTY_FORM_STATE)
  const t = translator(locale)

  if (state.success) {
    return (
      <Card className="card-pad">
        <div className="flex flex-col items-center gap-3 text-center">
          <Zono pose="winner" className="h-24 w-auto" alt="" />
          <h2 className="font-display text-xl font-bold text-ink">{t('fb.thanksTitle')}</h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">{state.success}</p>
        </div>
      </Card>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}

      <div>
        <label className="label" htmlFor="feedback-body">
          {t('fb.bodyLabel')}
        </label>
        <textarea
          id="feedback-body"
          name="body"
          rows={5}
          dir="auto"
          required
          className="input resize-y"
          placeholder={t('fb.bodyPlaceholder')}
        />
      </div>

      <fieldset className="rounded-xl border border-line bg-panel-soft/40 p-3">
        <legend className="px-1 text-sm font-bold text-ink">{t('fb.q1')}</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="consentUse" value="yes" defaultChecked className="accent-electric" />
            {t('fb.q1Yes')}
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="consentUse" value="no" className="accent-electric" />
            {t('fb.q1No')}
          </label>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t('fb.q1Hint')}</p>
      </fieldset>

      <fieldset className="rounded-xl border border-line bg-panel-soft/40 p-3">
        <legend className="px-1 text-sm font-bold text-ink">{t('fb.q2')}</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="attribution" value="NAME" className="accent-electric" />
            {t('fb.q2Name')}
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="attribution" value="ANONYMOUS" defaultChecked className="accent-electric" />
            {t('fb.q2Anon')}
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-xl border border-line bg-panel-soft/40 p-3">
        <legend className="px-1 text-sm font-bold text-ink">{t('fb.q3')}</legend>
        <div className="mt-2 space-y-2">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="useWhere" value="ADMIN_ONLY" defaultChecked className="accent-electric" />
            {t('fb.q3Admin')}
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="useWhere" value="LANDING" className="accent-electric" />
            {t('fb.q3Landing')}
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="radio" name="useWhere" value="SOCIAL" className="accent-electric" />
            {t('fb.q3Social')}
          </label>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t('fb.q3Hint')}</p>
      </fieldset>

      <SubmitButton>{t('fb.submit')}</SubmitButton>
    </form>
  )
}
