'use client'

// The weekly top three, at the top of the leaderboard.
//
// It reads the current week on every render, so it is already right when the
// week turns over and nobody has to generate anything. The two images behind
// the download buttons are the same drawing the weekly card uses.
import { WeekPost, type WeekPostLabels } from '@/components/WeekPost'
import { WeekPostSquare, type SquareLabels } from '@/components/WeekPostSquare'
import { breakdownLine, type WeekTopData } from '@/lib/weekly'

const MEDALS = ['#FFD37A', '#DEE6F0', '#E7A96B']

export function WeekTopBlock({
  data,
  labels,
  feedLabel,
  storyLabel,
  linkedinLabel,
  title,
  note,
  square,
  qr,
  qrNote,
}: {
  data: WeekTopData
  labels: WeekPostLabels
  feedLabel: string
  storyLabel: string
  linkedinLabel: string
  title: string
  note: string
  square: Pick<SquareLabels, 'congrats' | 'qrCaption'>
  qr: string
  qrNote: string | null
}) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl border border-ember/30 bg-panel/70 p-5 shadow-card sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-ember/10 blur-3xl"
      />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="chip border-ember/40 bg-ember-soft text-ember">{labels.chip}</span>
          <span className="text-xs font-semibold text-ink-dim">{data.rangeLabel}</span>
        </div>

        <h2 className="mt-3 font-display text-xl font-bold text-ink sm:text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-ink-muted">{labels.countLine}</p>

        {data.rows.length === 0 ? (
          <p className="mt-4 rounded-xl border border-line-soft bg-night/40 px-4 py-6 text-center text-sm text-ink-muted">
            {labels.emptyLine}
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {data.rows.map((row) => {
              const medal = MEDALS[row.rank - 1] ?? '#9AA9C7'
              return (
                <li
                  key={row.rank}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-line-soft bg-night/40 px-3 py-2.5"
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 font-display text-sm font-bold"
                    style={{ borderColor: medal, color: medal, background: 'rgba(255,255,255,0.06)' }}
                  >
                    {row.rank}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{row.name}</span>
                    <span className="block truncate text-xs text-ink-dim">
                      {breakdownLine(labels.breakdown, labels.breakdownWords, row, labels.dir === 'rtl')}
                    </span>
                  </span>
                  <span className="flex items-baseline gap-1">
                    <span className="font-display text-xl font-extrabold" style={{ color: medal }}>
                      {row.points}
                    </span>
                    <span className="text-xs text-ink-muted">{labels.pointsWord}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        )}

        {data.rows.length > 0 && data.rows.length < 3 ? (
          <p className="mt-2 text-xs text-ink-dim">{labels.gapLine}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
          <WeekPost data={data} format="feed" labels={{ ...labels, download: feedLabel }} bare />
          <WeekPost data={data} format="story" labels={{ ...labels, download: storyLabel }} bare />
          <WeekPostSquare
            data={data}
            qr={qr}
            bare
            labels={{
              ...labels,
              download: linkedinLabel,
              formatName: linkedinLabel,
              congrats: square.congrats,
              qrCaption: square.qrCaption,
            }}
          />
          <span className="text-xs text-ink-dim">{note}</span>
          {qrNote ? <p className="w-full text-xs font-semibold text-amber-300">{qrNote}</p> : null}
        </div>
      </div>
    </section>
  )
}
