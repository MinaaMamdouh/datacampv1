'use client'

import { useActionState } from 'react'
import { addCourseAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'

export function CourseForm({ trackId }: { trackId: string }) {
  const [state, formAction] = useActionState(addCourseAction, EMPTY_FORM_STATE)

  return (
    <form action={formAction} className="mt-3 space-y-2 rounded-xl border border-line-soft bg-night/40 p-3">
      <input type="hidden" name="trackId" value={trackId} />
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.success ? <Alert kind="success">{state.success}</Alert> : null}

      <div className="grid gap-2 sm:grid-cols-3">
        <input name="name" dir="ltr" className="input text-start" placeholder="Course name" required />
        <input name="descriptionAr" className="input" placeholder="وصف بالعربي (اختياري)" />
        <input name="url" dir="ltr" className="input text-start" placeholder="https://www.datacamp.com/courses/..." />
      </div>
      <SubmitButton className="btn-ghost text-xs">ضيف كورس للمسار</SubmitButton>
    </form>
  )
}
