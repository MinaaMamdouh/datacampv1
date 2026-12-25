'use client'

import { useActionState, useState } from 'react'
import { uploadCertificateAction } from '@/app/actions'
import { EMPTY_FORM_STATE } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { translator, type Locale } from '@/lib/i18n'

type TrackOption = {
  id: string
  name: string
  courses: { id: string; name: string }[]
}

export function CertificateForm({
  tracks,
  defaultTrackId = '',
  defaultCourseId = '',
  points,
  locale = 'ar',
}: {
  tracks: TrackOption[]
  defaultTrackId?: string
  defaultCourseId?: string
  points: number
  locale?: Locale
}) {
  const [state, formAction] = useActionState(uploadCertificateAction, EMPTY_FORM_STATE)
  const t = translator(locale)
  const [trackId, setTrackId] = useState(defaultTrackId)

  const courses = tracks.find((track) => track.id === trackId)?.courses ?? []
  const today = new Date().toISOString().slice(0, 10)

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}

      <div>
        <label className="label" htmlFor="title">
          {t('form.cert.title')}
        </label>
        <input id="title" name="title" className="input" placeholder="Introduction to Python" required />
      </div>

      <div>
        <label className="label" htmlFor="code">
          {t('form.cert.code')}
        </label>
        <input id="code" name="code" dir="ltr" className="input text-start" placeholder="DC-XXXXXXXX" required />
        <p className="mt-1.5 text-xs text-ink-dim">{t('form.cert.codeHint')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="trackId">
            {t('form.cert.track')}
          </label>
          <select
            id="trackId"
            name="trackId"
            className="input"
            value={trackId}
            onChange={(event) => setTrackId(event.target.value)}
          >
            <option value="">{t('cert.noTrack')}</option>
            {tracks.map((track) => (
              <option key={track.id} value={track.id}>
                {track.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="courseId">
            {t('form.cert.course')}
          </label>
          <select id="courseId" name="courseId" className="input" defaultValue={defaultCourseId} disabled={courses.length === 0}>
            <option value="">{t('form.cert.courseNone')}</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="issuedAt">
          {t('form.cert.date')}
        </label>
        <input id="issuedAt" name="issuedAt" type="date" max={today} className="input" defaultValue={today} required />
      </div>

      <div>
        <label className="label" htmlFor="file">
          {t('form.cert.file')}
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept="application/pdf,image/png,image/jpeg,image/webp"
          className="input file:me-3 file:rounded-lg file:border-0 file:bg-electric-soft file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-electric"
          required
        />
        <p className="mt-1.5 text-xs text-ink-dim">{t('form.cert.fileHint')}</p>
      </div>

      <div className="rounded-xl border border-line bg-panel-soft px-4 py-3 text-sm text-ink-muted">
        {t('form.cert.pointsBefore')} <span className="font-bold text-ember">{points} {t('common.points')}</span> {t('form.cert.pointsAfter')}
      </div>

      <SubmitButton pendingLabel={t('form.cert.pending')}>{t('form.cert.submit')}</SubmitButton>
    </form>
  )
}
