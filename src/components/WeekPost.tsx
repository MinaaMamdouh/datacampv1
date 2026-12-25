'use client'

// ---------------------------------------------------------------------------
// The weekly post, for the admin to download and publish.
//
// Two sizes from one drawing: 1080x1350 for a feed post and 1080x1920 for a
// story. Only people who actually scored that week are drawn, so a quiet week
// produces a short list rather than a padded one.
// ---------------------------------------------------------------------------

import { useEffect, useRef, useState } from 'react'
import { LOGOS, POSES } from '@/lib/brand'
import { breakdownLine, type BreakdownWords, type WeekTopData } from '@/lib/weekly'

export type WeekPostLabels = {
  dir: 'rtl' | 'ltr'
  chip: string
  headline: string
  countLine: string
  emptyLine: string
  gapLine: string
  pointsWord: string
  breakdown: string
  breakdownWords: BreakdownWords
  zonoLine: string
  footer: string
  download: string
  hint: string
  error: string
  formatName: string
}

const W = 1080
const DISPLAY = '"IBM Plex Sans Arabic", "Cairo", sans-serif'
const BODY = '"Cairo", "IBM Plex Sans Arabic", sans-serif'

const C = {
  ink: '#E9EFFA',
  muted: '#9AA9C7',
  dim: '#6C7C9B',
  ember: '#FF7A00',
  emberLight: '#FFC285',
  hair: 'rgba(255,255,255,0.10)',
  panel: 'rgba(255,255,255,0.05)',
}
const MEDALS = ['#FFD37A', '#DEE6F0', '#E7A96B']

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.arcTo(x + w, y, x + w, y + radius, radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius)
  ctx.lineTo(x + radius, y + h)
  ctx.arcTo(x, y + h, x, y + h - radius, radius)
  ctx.lineTo(x, y + radius)
  ctx.arcTo(x, y, x + radius, y, radius)
  ctx.closePath()
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

export function WeekPost({
  data,
  format,
  labels,
  bare = false,
}: {
  data: WeekTopData
  format: 'feed' | 'story'
  labels: WeekPostLabels
  /** Draw the image off-screen and show only the download button. */
  bare?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const story = format === 'story'
  const H = story ? 1920 : 1350

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const PAD = 76
    const INNER = W - PAD * 2
    const isRtl = labels.dir === 'rtl'
    const startX = isRtl ? W - PAD : PAD
    const endX = isRtl ? PAD : W - PAD

    const text = (
      value: string,
      x: number,
      y: number,
      options: { size: number; weight?: number; color?: string; family?: string; align?: 'start' | 'end' | 'center' },
    ) => {
      ctx.save()
      ctx.font = `${options.weight ?? 600} ${options.size}px ${options.family ?? BODY}`
      ctx.textBaseline = 'alphabetic'
      const align = options.align ?? 'start'
      ctx.direction = isRtl ? 'rtl' : 'ltr'
      if (align === 'center') ctx.textAlign = 'center'
      else if (align === 'start') ctx.textAlign = isRtl ? 'right' : 'left'
      else ctx.textAlign = isRtl ? 'left' : 'right'
      ctx.fillStyle = options.color ?? C.ink
      ctx.fillText(value, x, y)
      ctx.restore()
    }

    const measure = (value: string, size: number, weight: number, family: string) => {
      ctx.save()
      ctx.font = `${weight} ${size}px ${family}`
      const width = ctx.measureText(value).width
      ctx.restore()
      return width
    }

    const truncate = (value: string, maxWidth: number, size: number, weight: number) => {
      ctx.save()
      ctx.font = `${weight} ${size}px ${BODY}`
      if (ctx.measureText(value).width <= maxWidth) {
        ctx.restore()
        return value
      }
      let cut = value
      while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1)
      ctx.restore()
      return `${cut}…`
    }

    const draw = (images: { techzone: HTMLImageElement | null; datacamp: HTMLImageElement | null; zono: HTMLImageElement | null }) => {
      ctx.clearRect(0, 0, W, H)

      const base = ctx.createLinearGradient(0, 0, W, H)
      base.addColorStop(0, '#081120')
      base.addColorStop(0.55, '#0D1B2A')
      base.addColorStop(1, '#060C18')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, W, H)

      const blue = ctx.createRadialGradient(W * 0.95, 60, 20, W * 0.95, 60, 760)
      blue.addColorStop(0, 'rgba(37,99,235,0.40)')
      blue.addColorStop(1, 'rgba(37,99,235,0)')
      ctx.fillStyle = blue
      ctx.fillRect(0, 0, W, H * 0.6)

      const ember = ctx.createRadialGradient(40, H * 0.95, 20, 40, H * 0.95, 720)
      ember.addColorStop(0, 'rgba(255,122,0,0.18)')
      ember.addColorStop(1, 'rgba(255,122,0,0)')
      ctx.fillStyle = ember
      ctx.fillRect(0, H - 900, W, 900)

      ctx.fillStyle = 'rgba(255,255,255,0.045)'
      for (let y = 130; y < 640; y += 58) {
        for (let x = 48; x < W - 20; x += 58) {
          ctx.beginPath()
          ctx.arc(x, y, 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ---- header ---------------------------------------------------------
      if (images.techzone) {
        const h = 44
        const w = (images.techzone.width / images.techzone.height) * h
        ctx.drawImage(images.techzone, isRtl ? startX - w : startX, 96, w, h)
      }
      const chipW = 200
      const chipH = 62
      const chipX = isRtl ? PAD : endX - chipW
      roundRect(ctx, chipX, 88, chipW, chipH, 16)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      if (images.datacamp) {
        const scale = Math.min((chipW - 32) / images.datacamp.width, (chipH - 24) / images.datacamp.height)
        const iw = images.datacamp.width * scale
        const ih = images.datacamp.height * scale
        ctx.drawImage(images.datacamp, chipX + (chipW - iw) / 2, 88 + (chipH - ih) / 2, iw, ih)
      }

      // ---- kicker ---------------------------------------------------------
      const kickerY = story ? 250 : 224
      const pillW = measure(labels.chip, 30, 700, DISPLAY) + 56
      // The pill sits at the reading start edge: on the right in Arabic, on
      // the left in English. Everything inside a row follows the same rule.
      const pillX = isRtl ? startX - pillW : startX
      roundRect(ctx, pillX, kickerY - 44, pillW, 62, 31)
      ctx.fillStyle = 'rgba(255,122,0,0.16)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,122,0,0.45)'
      ctx.lineWidth = 2
      ctx.stroke()
      text(labels.chip, pillX + pillW / 2, kickerY - 2, {
        size: 30,
        weight: 700,
        color: C.emberLight,
        family: DISPLAY,
        align: 'center',
      })
      text(data.rangeLabel, isRtl ? pillX - 26 : pillX + pillW + 26, kickerY - 2, { size: 28, weight: 500, color: C.muted })

      // ---- headline -------------------------------------------------------
      const headY = kickerY + (story ? 130 : 104)
      text(labels.headline, startX, headY, {
        size: story ? 76 : 64,
        weight: 800,
        color: C.ink,
        family: DISPLAY,
      })
      text(labels.countLine, startX, headY + (story ? 56 : 46), { size: story ? 30 : 27, weight: 500, color: C.muted })

      // ---- rows -----------------------------------------------------------
      const rowsTop = headY + (story ? 108 : 86)
      const rowH = story ? 250 : 168
      const rowGap = story ? 30 : 20

      if (data.rows.length === 0) {
        const panelH = story ? 320 : 210
        roundRect(ctx, PAD, rowsTop, INNER, panelH, 34)
        ctx.fillStyle = C.panel
        ctx.fill()
        ctx.strokeStyle = C.hair
        ctx.lineWidth = 2
        ctx.stroke()
        text(labels.emptyLine, W / 2, rowsTop + panelH / 2 + 12, {
          size: story ? 34 : 30,
          weight: 600,
          color: C.muted,
          align: 'center',
        })
      } else {
        data.rows.forEach((row, index) => {
          const y = rowsTop + index * (rowH + rowGap)
          const medal = MEDALS[index] ?? C.muted
          roundRect(ctx, PAD, y, INNER, rowH, 32)
          ctx.fillStyle = C.panel
          ctx.fill()
          ctx.strokeStyle = index === 0 ? 'rgba(255,211,122,0.45)' : C.hair
          ctx.lineWidth = 2
          ctx.stroke()

          const badgeR = story ? 46 : 36
          const badgePad = story ? 26 : 20
          const badgeCx = isRtl ? startX - badgeR - badgePad : startX + badgeR + badgePad
          const badgeCy = y + rowH / 2
          ctx.beginPath()
          ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(255,255,255,0.07)'
          ctx.fill()
          ctx.strokeStyle = medal
          ctx.lineWidth = 3
          ctx.stroke()
          text(String(row.rank), badgeCx, badgeCy + (story ? 20 : 16), {
            size: story ? 54 : 42,
            weight: 800,
            color: medal,
            family: DISPLAY,
            align: 'center',
          })

          const nameX = isRtl ? badgeCx - badgeR - (story ? 28 : 22) : badgeCx + badgeR + (story ? 28 : 22)
          const nameSize = story ? 54 : 42
          text(truncate(row.name, INNER - (story ? 420 : 340), nameSize, 800), nameX, y + rowH / 2 + (story ? 4 : 2), {
            size: nameSize,
            weight: 800,
            color: C.ink,
            family: DISPLAY,
          })
          const breakdown = breakdownLine(labels.breakdown, labels.breakdownWords, row, isRtl)
          text(truncate(breakdown, INNER - (story ? 420 : 340), story ? 26 : 22, 500), nameX, y + rowH / 2 + (story ? 52 : 40), {
            size: story ? 26 : 22,
            weight: 500,
            color: C.dim,
          })

          const pointsLabel = String(row.points)
          const pointsSize = story ? 72 : 56
          const unitSize = story ? 26 : 22
          const unitWidth = measure(labels.pointsWord, unitSize, 600, BODY)
          const pointsWidth = measure(pointsLabel, pointsSize, 800, DISPLAY)
          // The pair reads "the number, then the word" in the reader's
          // direction, so in Arabic the word sits at the outer edge.
          if (isRtl) {
            text(labels.pointsWord, endX + unitWidth, y + rowH / 2 + (story ? 14 : 10), {
              size: unitSize,
              weight: 600,
              color: C.muted,
              align: 'end',
            })
            text(
              pointsLabel,
              endX + unitWidth + 14 + pointsWidth,
              y + rowH / 2 + (story ? 16 : 12),
              { size: pointsSize, weight: 800, color: medal, family: DISPLAY, align: 'end' },
            )
          } else {
            text(pointsLabel, endX, y + rowH / 2 + (story ? 16 : 12), {
              size: pointsSize,
              weight: 800,
              color: medal,
              family: DISPLAY,
              align: 'end',
            })
            text(labels.pointsWord, endX - pointsWidth - 14, y + rowH / 2 + (story ? 14 : 10), {
              size: unitSize,
              weight: 600,
              color: C.muted,
              align: 'end',
            })
          }
        })

        if (data.rows.length < 3) {
          const gapY = rowsTop + data.rows.length * (rowH + rowGap) + (story ? 34 : 26)
          text(labels.gapLine, startX, gapY, { size: story ? 26 : 23, weight: 500, color: C.dim })
        }
      }

      // ---- Zono + footer ---------------------------------------------------
      const stripH = story ? 300 : 210
      const stripY = H - stripH - (story ? 130 : 96)
      roundRect(ctx, PAD, stripY, INNER, stripH, 34)
      ctx.fillStyle = 'rgba(255,255,255,0.035)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      ctx.lineWidth = 2
      ctx.stroke()
      if (images.zono) {
        const zonoH = stripH
        const zonoW = (images.zono.width / images.zono.height) * zonoH
        ctx.drawImage(images.zono, isRtl ? startX - zonoW + 6 : startX + 6, stripY, zonoW, zonoH)
      }
      const zonoW2 = story ? 280 : 220
      const lineStart = isRtl ? startX - zonoW2 : startX + zonoW2
      const lineSize = story ? 30 : 26
      const words = labels.zonoLine.split(' ')
      const lines: string[] = []
      let line = ''
      ctx.save()
      ctx.font = `600 ${lineSize}px ${BODY}`
      for (const word of words) {
        const next = line ? `${line} ${word}` : word
        const wrapWidth = isRtl ? lineStart - endX - 40 : endX - lineStart - 40
        if (ctx.measureText(next).width <= wrapWidth || !line) line = next
        else {
          lines.push(line)
          line = word
        }
      }
      if (line) lines.push(line)
      ctx.restore()
      lines.slice(0, 3).forEach((row, index) => {
        text(row, lineStart, stripY + stripH / 2 - (Math.min(lines.length, 3) - 1) * 21 + index * 42, {
          size: lineSize,
          weight: 600,
          color: C.ink,
        })
      })

      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      ctx.fillRect(PAD, H - 76, INNER, 2)
      text(labels.footer, W / 2, H - 34, { size: 24, weight: 500, color: C.dim, align: 'center' })
    }

    const run = async () => {
      const sample = 'أفضل الأسبوع نقاط شهادة 0123456789'
      await Promise.all([
        document.fonts.load(`800 100px ${DISPLAY}`, sample),
        document.fonts.load(`700 100px ${DISPLAY}`, sample),
        document.fonts.load(`600 100px ${BODY}`, sample),
        document.fonts.load(`500 100px ${BODY}`, sample),
      ]).catch(() => undefined)
      const [techzone, datacamp, zono] = await Promise.all([
        loadImage(LOGOS.techzone),
        loadImage(LOGOS.datacamp),
        loadImage(POSES.winner),
      ])
      if (cancelled) return
      draw({ techzone, datacamp, zono })
      setReady(true)
    }

    run().catch(() => setError(labels.error))
    return () => {
      cancelled = true
    }
  }, [data, format, labels, H, story])

  const download = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) {
        setError(labels.error)
        return
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `techzone-week-${format}-${data.rangeLabel.replace(/\s+/g, '-')}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 5000)
    } catch {
      setError(labels.error)
    }
  }

  return (
    <div>
      {!bare ? <p className="mb-2 text-xs font-semibold text-ink-muted">{labels.formatName}</p> : null}
      <div
        className={
          bare
            ? 'pointer-events-none fixed -left-[10000px] top-0'
            : 'overflow-hidden rounded-2xl border border-line bg-night shadow-lift'
        }
      >
        <canvas ref={canvasRef} width={W} height={H} className="block h-auto w-full" />
      </div>
      <div className={bare ? '' : 'mt-3 flex flex-wrap items-center gap-3'}>
        <button type="button" onClick={download} disabled={!ready} className={bare ? 'btn-ghost px-3 py-2 text-xs' : 'btn-ember'}>
          {labels.download}
        </button>
        {!bare ? <span className="text-xs text-ink-dim">{labels.hint}</span> : null}
      </div>
      {error ? <p className="mt-2 text-xs font-semibold text-rose-300">{error}</p> : null}
    </div>
  )
}
