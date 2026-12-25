'use client'

import { useActionState } from 'react'
import { createCommunityAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'

export function CommunityForm() {
  const [state, formAction] = useActionState(createCommunityAction, EMPTY_FORM_STATE)

  return (
    <form action={formAction} className="space-y-3">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="name">
            الاسم
          </label>
          <input id="name" name="name" className="input" placeholder="مجتمع أو سفير" required />
        </div>
        <div>
          <label className="label" htmlFor="kind">
            النوع
          </label>
          <select id="kind" name="kind" className="input" defaultValue="COMMUNITY">
            <option value="COMMUNITY">مجتمع</option>
            <option value="AMBASSADOR">سفير</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="contact">
            تواصل (اختياري)
          </label>
          <input id="contact" name="contact" dir="ltr" className="input text-start" placeholder="@handle أو إيميل" />
        </div>
      </div>

      <SubmitButton className="btn-ghost">ضيف ولّد لينك</SubmitButton>
    </form>
  )
}
