'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { joinRequestAction } from '@/app/actions'
import { EMPTY_FORM_STATE, GOALS, LEVELS, SKILLS } from '@/lib/types'
import { Alert } from '@/components/ui'
import { SubmitButton } from '@/components/SubmitButton'
import { translator, type Locale } from '@/lib/i18n'
import { EGYPTIAN_UNIVERSITIES, OTHER_UNIVERSITY } from '@/lib/universities'

function StepLabel({ index, title, hint }: { index: string; title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-2">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-electric/40 bg-electric-soft text-[11px] font-bold text-electric">
        {index}
      </span>
      <div>
        <p className="text-sm font-bold text-ink">{title}</p>
        {hint ? <p className="text-[11px] text-ink-dim">{hint}</p> : null}
      </div>
    </div>
  )
}

export function JoinForm({ tracks, locale = 'ar' }: { tracks: { id: string; name: string }[]; locale?: Locale }) {
  const [state, formAction] = useActionState(joinRequestAction, EMPTY_FORM_STATE)
  const t = translator(locale)
  const isArabic = locale === 'ar'
  // "أخرى" opens a free-text box, so the select is controlled.
  const [university, setUniversity] = useState('')

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}

      {/* 1 + 2: identity */}
      <div>
        <StepLabel index="1" title={t('join.step1')} hint={t('join.step1Hint')} />

        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="name">
              {t('join.name')}
            </label>
            <input
              id="name"
              name="name"
              className="input"
              placeholder={t('join.namePlaceholder')}
              autoComplete="name"
              pattern="[A-Za-z][A-Za-z .'\-]*"
              title={t('join.nameHint')}
              required
            />
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-dim">
              <span aria-hidden="true" className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-electric/70" />
              {t('join.nameHint')}
            </p>
          </div>

          <div>
            <label className="label" htmlFor="email">
              {t('join.email')}
            </label>
            <input id="email" name="email" type="email" dir="ltr" className="input text-start" placeholder="name@example.com" autoComplete="email" required />
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-dim">
              <span aria-hidden="true" className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-electric/70" />
              {t('join.emailHint')}
            </p>
          </div>

          <div>
            <label className="label" htmlFor="linkedin">
              {t('join.linkedin')}
            </label>
            <input id="linkedin" name="linkedin" dir="ltr" className="input text-start" placeholder="linkedin.com/in/username" required />
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-dim">
              <span aria-hidden="true" className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-electric/70" />
              {t('join.linkedinHint')}
            </p>
          </div>

          <div>
            <label className="label" htmlFor="university">
              {t('join.university')}
            </label>
            <select
              id="university"
              name="university"
              className="input"
              value={university}
              onChange={(event) => setUniversity(event.target.value)}
              required
            >
              <option value="">{t('rs.notChosen')}</option>
              {EGYPTIAN_UNIVERSITIES.map((item) => (
                <option key={item} value={item}>
                  {item === OTHER_UNIVERSITY ? t('join.other') : item}
                </option>
              ))}
            </select>
          </div>

          {university === OTHER_UNIVERSITY ? (
            <div>
              <label className="label" htmlFor="universityOther">
                {t('join.universityOther')}
              </label>
              <input id="universityOther" name="universityOther" className="input" placeholder={t('join.universityOtherPlaceholder')} required />
            </div>
          ) : null}

          <div>
            <label className="label" htmlFor="major">
              {t('join.major')}
            </label>
            <input id="major" name="major" className="input" placeholder={t('join.majorPlaceholder')} required />
          </div>
        </div>
      </div>

      {/* 3: level */}
      <div>
        <StepLabel index="2" title={t('join.step2')} hint={t('join.step2Hint')} />
        <div className="grid grid-cols-3 gap-2">
          {LEVELS.map((level) => (
            <label key={level.value} className="cursor-pointer">
              <input type="radio" name="level" value={level.value} className="peer sr-only" required />
              <span className="flex flex-col items-center rounded-xl border border-line bg-night/50 px-2 py-2.5 text-center transition hover:border-electric/50 peer-checked:border-electric peer-checked:bg-electric-soft peer-checked:text-electric">
                <span className="font-latin text-sm font-bold">{level.label}</span>
                <span className="mt-0.5 text-[11px] text-ink-dim peer-checked:text-electric/80">{isArabic ? level.labelAr : null}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 3b: gender, picks Zono's voice */}
      <div>
        <StepLabel index="3" title={isArabic ? 'صوت زونو' : "Zono's voice"} hint={isArabic ? 'زونو بيتكلم بصوت يناسبك.' : 'Zono speaks in the voice that fits you.'} />
        <div className="grid grid-cols-2 gap-2">
          {[{ value: 'M', ar: 'ذكر', en: 'Male' }, { value: 'F', ar: 'أنثى', en: 'Female' }].map((option) => (
            <label key={option.value} className="cursor-pointer">
              <input type="radio" name="gender" value={option.value} className="peer sr-only" required />
              <span className="flex items-center justify-center rounded-xl border border-line bg-night/50 px-2 py-2.5 text-sm font-semibold transition hover:border-electric/50 peer-checked:border-electric peer-checked:bg-electric-soft peer-checked:text-electric">
                {isArabic ? option.ar : option.en}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 4: goal */}
      <div>
        <StepLabel index="4" title={t('join.step3')} hint={t('join.step3Hint')} />
        <div className="grid grid-cols-3 gap-2">
          {GOALS.map((goal) => (
            <label key={goal.value} className="cursor-pointer">
              <input type="radio" name="goal" value={goal.value} className="peer sr-only" required />
              <span className="flex flex-col items-center rounded-xl border border-line bg-night/50 px-2 py-2.5 text-center transition hover:border-ember/50 peer-checked:border-ember peer-checked:bg-ember-soft peer-checked:text-ember">
                <span className="font-latin text-sm font-bold">{goal.label}</span>
                {isArabic ? (
                  <span className="mt-0.5 text-[11px] text-ink-dim peer-checked:text-ember/80">{goal.labelAr}</span>
                ) : null}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 5: skills */}
      <div>
        <StepLabel index="5" title={t('join.step4')} hint={t('join.step4Hint')} />
        <div className="flex flex-wrap gap-1.5">
          {SKILLS.map((skill) => (
            <label key={skill} className="cursor-pointer">
              <input type="checkbox" name="skills" value={skill} className="peer sr-only" />
              <span className="inline-flex items-center rounded-full border border-line bg-night/50 px-3 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-electric/50 hover:text-ink peer-checked:border-electric peer-checked:bg-electric-soft peer-checked:text-electric">
                {skill}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* LinkedIn + track */}
      <div>
        <StepLabel index="6" title={t('join.step5')} hint={t('join.step5Hint')} />
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="trackId">
              {t('join.track')}
            </label>
            <select id="trackId" name="trackId" className="input" defaultValue="">
              <option value="">{t('rs.notChosen')}</option>
              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* password */}
      <div>
        <StepLabel index="7" title={t('join.step6')} hint={t('join.step6Hint')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="password">
              {t('join.password')}
            </label>
            <input id="password" name="password" type="password" dir="ltr" className="input text-start" placeholder="••••••••" autoComplete="new-password" required />
          </div>
          <div>
            <label className="label" htmlFor="confirm">
              {t('join.confirm')}
            </label>
            <input id="confirm" name="confirm" type="password" dir="ltr" className="input text-start" placeholder="••••••••" autoComplete="new-password" required />
          </div>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="note">
          {t('join.note')}
        </label>
        <textarea id="note" name="note" rows={3} className="input resize-y" placeholder={t('join.notePlaceholder')} />
      </div>

      <div className="space-y-3 border-t border-line-soft pt-4">
        <SubmitButton pendingLabel={t('join.pending')}>{t('join.submit')}</SubmitButton>
        <p className="text-center text-sm text-ink-muted">
          {t('join.haveAccount')}{' '}
          <Link href="/login" className="font-bold text-electric hover:underline">
            {t('join.login')}
          </Link>
        </p>
      </div>
    </form>
  )
}
