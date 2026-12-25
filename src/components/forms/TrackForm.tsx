'use client'

import { useActionState } from 'react'
import { createTrackAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'

export function TrackForm() {
  const [state, formAction] = useActionState(createTrackAction, EMPTY_FORM_STATE)

  return (
    <form action={formAction} className="space-y-3">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">
            اسم المسار
          </label>
          <input id="name" name="name" dir="ltr" className="input text-start" placeholder="Data Analyst in SQL" required />
        </div>
        <div>
          <label className="label" htmlFor="description">
            وصف قصير (اختياري)
          </label>
          <input id="description" name="description" className="input" placeholder="وصف بالعربي" />
        </div>
      </div>

      <SubmitButton className="btn-ghost">ضيف مسار</SubmitButton>
    </form>
  )
}
