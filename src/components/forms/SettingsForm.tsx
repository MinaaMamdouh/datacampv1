'use client'

import { useActionState } from 'react'
import { saveSettingsAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'

export function SettingsForm({
  certificatePoints,
  helpPoints,
  certificatesGoal,
}: {
  certificatePoints: number
  helpPoints: number
  certificatesGoal: number
}) {
  const [state, formAction] = useActionState(saveSettingsAction, EMPTY_FORM_STATE)

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="certificatePoints">
            نقاط الشهادة
          </label>
          <input id="certificatePoints" name="certificatePoints" type="number" min={0} step={1} defaultValue={certificatePoints} className="input" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="helpPoints">
            نقاط المساعدة
          </label>
          <input id="helpPoints" name="helpPoints" type="number" min={0} step={1} defaultValue={helpPoints} className="input" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="certificatesGoal">
            هدف الشهادات للفرد
          </label>
          <input id="certificatesGoal" name="certificatesGoal" type="number" min={1} step={1} defaultValue={certificatesGoal} className="input" dir="ltr" />
        </div>
      </div>

      <p className="text-xs text-ink-dim">
        نقاط الشهادة والمساعدة بتتطبق على اللي بيتسجل بعد الحفظ، والسجلات القديمة بتحتفظ بنقاطها.
      </p>

      <SubmitButton className="btn-primary">احفظ الإعدادات</SubmitButton>
    </form>
  )
}
