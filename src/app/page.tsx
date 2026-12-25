import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { TierShowcase } from '@/components/TierShowcase'
import { BrandLogos } from '@/components/BrandLogos'
import { LearningPartner } from '@/components/LearningPartner'
import { Zono } from '@/components/Zono'
import { IconCap, IconChart, IconTrophy } from '@/components/icons'
import { LocaleSwitch } from '@/components/LocaleSwitch'
import { getI18n } from '@/lib/i18n/server'

export default async function LandingPage() {
  const user = await getCurrentUser()
  if (user) {
    if (user.role === 'ADMIN') redirect('/admin')
    if (user.status === 'APPROVED') redirect('/dashboard')
    redirect('/request-status')
  }

  const { locale, t } = await getI18n()

  const [trackCount, courseCount, teaser] = await Promise.all([
    prisma.track.count({ where: { isActive: true } }),
    prisma.course.count(),
    prisma.track.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      take: 6,
      select: {
        id: true,
        name: true,
        kind: true,
        hours: true,
        _count: { select: { courses: true } },
        courses: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], take: 3, select: { id: true, name: true } },
      },
    }),
  ])

  const steps = [
    { n: '01', title: t('land.s1Title'), body: t('land.s1Body') },
    { n: '02', title: t('land.s2Title'), body: t('land.s2Body') },
    { n: '03', title: t('land.s3Title'), body: t('land.s3Body') },
  ]

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -top-56 start-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-electric/25 blur-[150px]" />
        <div className="absolute top-64 end-[-6rem] h-[26rem] w-[26rem] rounded-full bg-ember/15 blur-[130px]" />
        <div className="absolute inset-0 grid-lines opacity-50 [mask-image:radial-gradient(70%_50%_at_50%_15%,black,transparent)]" />
      </div>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6">
        <BrandLogos size="md" />
        <div className="flex items-center gap-2">
          <LocaleSwitch locale={locale} />
          <Link href="/login" className="btn-ghost text-sm">
            {t('land.loginShort')}
          </Link>
          <Link href="/join" className="btn-ember text-sm">
            {t('land.joinShort')}
          </Link>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-6 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-16 lg:pt-10">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-electric/30 bg-electric-soft/70 px-3.5 py-1.5 text-xs font-bold text-electric">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
            </span>
            {t('brand.tagline')}
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.22] text-ink sm:text-6xl">
            {t('land.h1a')}
            <br />
            <span className="text-gradient">{t('land.h1b')}</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            {t('land.p')}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/join" className="btn-ember px-7 py-3.5 text-base">
              {t('land.cta')}
            </Link>
            <Link href="/login" className="btn-ghost px-7 py-3.5 text-base">
              {t('land.haveAccount')}
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-dim">
            <span className="flex items-center gap-1.5">✓ {t('land.tick1')}</span>
            <span className="flex items-center gap-1.5">✓ {t('land.tick2')}</span>
            <span className="flex items-center gap-1.5">✓ {t('land.tick3')}</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-rise">
          <div className="absolute inset-x-10 bottom-8 h-52 rounded-full bg-electric/30 blur-[90px]" aria-hidden="true" />

          <div className="relative rounded-[2rem] border border-line/70 bg-panel/40 p-4 shadow-lift backdrop-blur-sm">
            <Zono pose="waving" className="mx-auto h-72 animate-float sm:h-96" priority />
          </div>

          <div className="absolute -top-2 start-0 rounded-2xl border border-line bg-panel/90 px-4 py-2.5 shadow-lift backdrop-blur">
            <p className="text-[11px] font-semibold text-ink-dim">{t('land.tracks')}</p>
            <p className="font-display text-xl font-bold text-ink">{trackCount}</p>
          </div>

          <div className="absolute bottom-6 end-0 rounded-2xl border border-ember/40 bg-panel/90 px-4 py-2.5 shadow-lift backdrop-blur">
            <p className="text-[11px] font-semibold text-ink-dim">{t('land.courses')}</p>
            <p className="font-display text-xl font-bold text-ember">{courseCount}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="glass rounded-2xl p-5">
              <span className="font-display text-sm font-bold text-ember">{step.n}</span>
              <h2 className="mt-2 font-display text-lg font-bold text-ink">{step.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-14">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card card-pad">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel-soft text-electric"><IconCap className="h-5 w-5" /></span>
            <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('land.f1Title')}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t('land.f1Body')}</p>
          </div>
          <div className="card card-pad">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel-soft text-electric"><IconChart className="h-5 w-5" /></span>
            <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('land.f2Title')}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t('land.f2Body', { tracks: trackCount, courses: courseCount })}</p>
          </div>
          <div className="card card-pad">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel-soft text-ember"><IconTrophy className="h-5 w-5" /></span>
            <h2 className="mt-3 font-display text-lg font-bold text-ink">{t('land.f3Title')}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t('land.f3Body')}</p>
          </div>
        </div>
      </section>


      <section className="mx-auto w-full max-w-6xl px-4 pb-4">
        <div className="mb-6 max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{t('land.benTitle')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('land.benSub')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: t('land.b1Title'), body: t('land.b1Body') },
            { title: t('land.b2Title'), body: t('land.b2Body') },
            { title: t('land.b3Title'), body: t('land.b3Body') },
            { title: t('land.b4Title'), body: t('land.b4Body') },
          ].map((item) => (
            <div key={item.title} className="card card-pad">
              <h3 className="font-display text-base font-bold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <TierShowcase locale={locale} href="/join" />

      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="card card-pad">
          <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="chip">{t('land.helpChip')}</span>
              <h2 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">{t('land.helpTitle')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('land.helpSub')}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { title: t('land.help1Title'), body: t('land.help1Body') },
                  { title: t('land.help2Title'), body: t('land.help2Body') },
                  { title: t('land.help3Title'), body: t('land.help3Body') },
                ].map((item) => (
                  <li key={item.title} className="rounded-xl border border-line-soft bg-panel-soft/60 p-3">
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.body}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/join" className="btn-ember px-6 py-3">
                  {t('land.helpCta')}
                </Link>
                <Link href="/login" className="btn-ghost px-4 py-2 text-sm">
                  {t('land.helpLogin')}
                </Link>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <span className="zono-plate">
                <Zono pose="lightbulb" className="h-40 w-auto sm:h-48" />
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="chip">{t('land.roadChip')}</span>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">{t('land.roadTitle')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('land.roadSub')}</p>
          </div>
          <Link href="/join" className="btn-ember px-6 py-3">
            {t('land.roadCta')}
          </Link>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {teaser.map((track) => (
            <div key={track.id} className="card card-pad">
              <div className="flex items-start justify-between gap-2">
                <h3 className="track-name text-sm font-bold leading-snug text-ink">{track.name}</h3>
                <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] font-bold text-ink-dim">
                  {track.kind === 'career' ? 'Career' : 'Skill'}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-ink-dim">
                {track._count.courses} {t('common.course')}
                {track.hours ? ` · ${track.hours} ${t('common.hours')}` : ''}
              </p>
              <ul className="mt-3 space-y-1.5">
                {track.courses.map((course) => (
                  <li key={course.id} className="flex items-start gap-1.5 text-xs text-ink-muted">
                    <span aria-hidden="true" className="mt-1 h-1 w-1 shrink-0 rounded-full bg-electric/70" />
                    <span className="track-name">{course.name}</span>
                  </li>
                ))}
                <li className="flex items-center gap-1.5 text-xs text-ink-dim">
                  <span aria-hidden="true" className="text-ember">+</span>
                  {t('land.roadMore', { n: Math.max(0, track._count.courses - track.courses.length) })}
                </li>
              </ul>
              <Link href="/join" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline">
                {t('land.roadUnlock')}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-soft bg-night/40 px-4 py-3 text-xs text-ink-muted">
          <span>{t('land.roadNote')}</span>
          <Link href="/join" className="font-bold text-electric hover:underline">
            {t('land.roadCta')}
          </Link>
        </div>
      </section>

      <LearningPartner locale={locale} />

      <footer className="border-t border-line/60 px-4 pb-24 pt-6 sm:pb-6">
        {/* ps-24 keeps the credit line clear of the floating theme button,
            which sits at the bottom-start corner of this page. */}
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 ps-24 text-xs text-ink-dim">
          <BrandLogos size="sm" />
          <p>{t('brand.footer')}</p>
        </div>
      </footer>
    </main>
  )
}
