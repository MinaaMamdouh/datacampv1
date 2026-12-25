'use client'

// ---------------------------------------------------------------------------
// The weekly winners post, LinkedIn size: 1200x1200.
//
// Same data, same week window and same self-refresh as the feed and story
// versions; a different composition, because a square post is read small in a
// crowded feed. Bigger TechZone mark, Zono given real space, the win stated as
// a headline instead of a caption, and a QR slot that is generated from a URL
// so the destination can change without touching the drawing.
// ---------------------------------------------------------------------------

import { useEffect, useRef, useState } from 'react'
import { LOGOS, POSES } from '@/lib/brand'
import { breakdownLine, type WeekTopData } from '@/lib/weekly'
import type { WeekPostLabels } from '@/components/WeekPost'

export type SquareLabels = WeekPostLabels & {
  congrats: string
  qrCaption: string
}

const W = 1200
const H = 1200
const PAD = 80
const INNER = W - PAD * 2
const DISPLAY = '"IBM Plex Sans Arabic", "Cairo", sans-serif'
const BODY = '"Cairo", "IBM Plex Sans Arabic", sans-serif'
const C = {
  ink: '#E9EFFA',
  muted: '#9AA9C7',
  dim: '#6C7C9B',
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

export function WeekPostSquare({
  data,
  labels,
  qr,
  bare = false,
}: {
  data: WeekTopData
  labels: SquareLabels
  /** A PNG data URL of the QR for the destination URL. */
  qr: string
  bare?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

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

    const draw = (images: {
      techzone: HTMLImageElement | null
      datacamp: HTMLImageElement | null
      zono: HTMLImageElement | null
      qr: HTMLImageElement | null
    }) => {
      ctx.clearRect(0, 0, W, H)

      const base = ctx.createLinearGradient(0, 0, W, H)
      base.addColorStop(0, '#081120')
      base.addColorStop(0.55, '#0D1B2A')
      base.addColorStop(1, '#060C18')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, W, H)

      const blue = ctx.createRadialGradient(W * 0.95, 40, 20, W * 0.95, 40, 820)
      blue.addColorStop(0, 'rgba(37,99,235,0.42)')
      blue.addColorStop(1, 'rgba(37,99,235,0)')
      ctx.fillStyle = blue
      ctx.fillRect(0, 0, W, H * 0.6)

      const ember = ctx.createRadialGradient(30, H * 0.95, 20, 30, H * 0.95, 780)
      ember.addColorStop(0, 'rgba(255,122,0,0.20)')
      ember.addColorStop(1, 'rgba(255,122,0,0)')
      ctx.fillStyle = ember
      ctx.fillRect(0, H - 820, W, 820)

      ctx.fillStyle = 'rgba(255,255,255,0.045)'
      for (let y = 120; y < 560; y += 56) {
        for (let x = 44; x < W - 20; x += 56) {
          ctx.beginPath()
          ctx.arc(x, y, 1.7, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ---- header: the TechZone mark is deliberately large here ----------
      if (images.techzone) {
        const h = 68
        const w = (images.techzone.width / images.techzone.height) * h
        ctx.drawImage(images.techzone, isRtl ? startX - w : startX, 74, w, h)
      }
      const chipW = 228
      const chipH = 70
      const chipX = isRtl ? PAD : endX - chipW
      roundRect(ctx, chipX, 72, chipW, chipH, 18)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      if (images.datacamp) {
        const scale = Math.min((chipW - 36) / images.datacamp.width, (chipH - 26) / images.datacamp.height)
        const iw = images.datacamp.width * scale
        const ih = images.datacamp.height * scale
        ctx.drawImage(images.datacamp, chipX + (chipW - iw) / 2, 72 + (chipH - ih) / 2, iw, ih)
      }

      // ---- kicker ---------------------------------------------------------
      const kickerY = 268
      const pillW = measure(labels.chip, 32, 700, DISPLAY) + 58
      const pillX = isRtl ? startX - pillW : startX
      roundRect(ctx, pillX, kickerY - 46, pillW, 64, 32)
      ctx.fillStyle = 'rgba(255,122,0,0.16)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,122,0,0.45)'
      ctx.lineWidth = 2
      ctx.stroke()
      text(labels.chip, pillX + pillW / 2, kickerY - 2, {
        size: 32,
        weight: 700,
        color: C.emberLight,
        family: DISPLAY,
        align: 'center',
      })
      text(data.rangeLabel, isRtl ? pillX - 26 : pillX + pillW + 26, kickerY - 2, { size: 28, weight: 500, color: C.muted })

      // ---- the win, stated as the headline --------------------------------
      text(truncate(labels.congrats, INNER, 66, 800), startX, 384, {
        size: 66,
        weight: 800,
        color: C.ink,
        family: DISPLAY,
      })
      text(labels.countLine, startX, 426, { size: 26, weight: 500, color: C.muted })

      // ---- rows -----------------------------------------------------------
      const rowsTop = 448
      const rowH = 112
      const rowGap = 10

      if (data.rows.length === 0) {
        roundRect(ctx, PAD, rowsTop, INNER, 200, 30)
        ctx.fillStyle = C.panel
        ctx.fill()
        ctx.strokeStyle = C.hair
        ctx.lineWidth = 2
        ctx.stroke()
        text(labels.emptyLine, W / 2, rowsTop + 112, { size: 30, weight: 600, color: C.muted, align: 'center' })
      } else {
        data.rows.forEach((row, index) => {
          const y = rowsTop + index * (rowH + rowGap)
          const medal = MEDALS[index] ?? C.muted
          roundRect(ctx, PAD, y, INNER, rowH, 28)
          ctx.fillStyle = C.panel
          ctx.fill()
          ctx.strokeStyle = index === 0 ? 'rgba(255,211,122,0.45)' : C.hair
          ctx.lineWidth = 2
          ctx.stroke()

          const badgeR = 26
          const badgeCx = isRtl ? startX - badgeR - 20 : startX + badgeR + 20
          const badgeCy = y + rowH / 2
          ctx.beginPath()
          ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(255,255,255,0.07)'
          ctx.fill()
          ctx.strokeStyle = medal
          ctx.lineWidth = 3
          ctx.stroke()
          text(String(row.rank), badgeCx, badgeCy + 11, {
            size: 30,
            weight: 800,
            color: medal,
            family: DISPLAY,
            align: 'center',
          })

          const nameX = isRtl ? badgeCx - badgeR - 22 : badgeCx + badgeR + 22
          text(truncate(row.name, INNER - 420, 34, 800), nameX, y + rowH / 2 - 3, {
            size: 34,
            weight: 800,
            color: C.ink,
            family: DISPLAY,
          })
          const breakdown = breakdownLine(labels.breakdown, labels.breakdownWords, row, isRtl)
          text(truncate(breakdown, INNER - 420, 19, 500), nameX, y + rowH / 2 + 24, {
            size: 20,
            weight: 500,
            color: C.dim,
          })

          const pointsLabel = String(row.points)
          const pointsSize = 46
          const unitSize = 20
          const unitWidth = measure(labels.pointsWord, unitSize, 600, BODY)
          const pointsWidth = measure(pointsLabel, pointsSize, 800, DISPLAY)
          if (isRtl) {
            text(labels.pointsWord, endX + unitWidth, y + rowH / 2 + 8, {
              size: unitSize,
              weight: 600,
              color: C.muted,
              align: 'end',
            })
            text(pointsLabel, endX + unitWidth + 14 + pointsWidth, y + rowH / 2 + 12, {
              size: pointsSize,
              weight: 800,
              color: medal,
              family: DISPLAY,
              align: 'end',
            })
          } else {
            text(pointsLabel, endX, y + rowH / 2 + 12, {
              size: pointsSize,
              weight: 800,
              color: medal,
              family: DISPLAY,
              align: 'end',
            })
            text(labels.pointsWord, endX - pointsWidth - 14, y + rowH / 2 + 8, {
              size: unitSize,
              weight: 600,
              color: C.muted,
              align: 'end',
            })
          }
        })
      }

      // ---- bottom band: Zono, the line, and the QR slot --------------------
      const stripH = 272
      const stripY = H - 96 - stripH
      roundRect(ctx, PAD, stripY, INNER, stripH, 30)
      ctx.fillStyle = 'rgba(255,255,255,0.035)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      ctx.lineWidth = 2
      ctx.stroke()

      // QR sits at the outer edge, in a white plate so it scans on dark.
      const qrSize = 188
      const qrX = isRtl ? PAD + 26 : W - PAD - 26 - qrSize
      const qrY = stripY + 18
      roundRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 16)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      if (images.qr) ctx.drawImage(images.qr, qrX, qrY, qrSize, qrSize)
      text(labels.qrCaption, qrX + qrSize / 2, qrY + qrSize + 42, {
        size: 20,
        weight: 600,
        color: C.muted,
        align: 'center',
      })

      // Zono at the inner edge, as big as the band allows.
      const zonoH = stripH - 24
      const zonoW = images.zono ? (images.zono.width / images.zono.height) * zonoH : 0
      if (images.zono) {
        ctx.drawImage(images.zono, isRtl ? startX - zonoW + 4 : startX + 4, stripY + 12, zonoW, zonoH)
      }

      // The line fills the gap between Zono and the QR plate, and is anchored
      // on the QR side in both directions: right-aligned in Arabic, and in
      // English it ends just short of the plate instead of running under it.
      const textEnd = isRtl ? startX - 250 : W - PAD - 26 - qrSize - 34
      const textStart = isRtl ? qrX + qrSize + 40 : PAD + 26 + zonoW + 26
      const lineAlign: 'start' | 'end' = isRtl ? 'start' : 'end'
      const lineSize = 28
      const words = labels.zonoLine.split(' ')
      const lines: string[] = []
      let line = ''
      ctx.save()
      ctx.font = `600 ${lineSize}px ${BODY}`
      for (const word of words) {
        const next = line ? `${line} ${word}` : word
        if (ctx.measureText(next).width <= Math.abs(textEnd - textStart) || !line) line = next
        else {
          lines.push(line)
          line = word
        }
      }
      if (line) lines.push(line)
      ctx.restore()
      const shown = lines.slice(0, 3)
      shown.forEach((row, index) => {
        text(row, textEnd, stripY + stripH / 2 - (shown.length - 1) * 21 + index * 42, {
          size: lineSize,
          weight: 600,
          color: C.ink,
          align: lineAlign,
        })
      })

      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      ctx.fillRect(PAD, H - 64, INNER, 2)
      text(labels.footer, W / 2, H - 26, { size: 22, weight: 500, color: C.dim, align: 'center' })
    }

    const run = async () => {
      const sample = 'أفضل الأسبوع نقاط شهادة 0123456789'
      await Promise.all([
        document.fonts.load(`800 100px ${DISPLAY}`, sample),
        document.fonts.load(`700 100px ${DISPLAY}`, sample),
        document.fonts.load(`600 100px ${BODY}`, sample),
        document.fonts.load(`500 100px ${BODY}`, sample),
      ]).catch(() => undefined)
      const [techzone, datacamp, zono, qrImage] = await Promise.all([
        loadImage(LOGOS.techzone),
        loadImage(LOGOS.datacamp),
        loadImage(POSES.winner),
        loadImage(qr),
      ])
      if (cancelled) return
      draw({ techzone, datacamp, zono, qr: qrImage })
      setReady(true)
    }

    run().catch(() => setError(labels.error))
    return () => {
      cancelled = true
    }
  }, [data, labels, qr])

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
      link.download = `techzone-week-linkedin-${data.rangeLabel.replace(/\s+/g, '-')}.png`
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
