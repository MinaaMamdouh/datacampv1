'use client'

// ---------------------------------------------------------------------------
// The weekly card.
//
// Drawn on a real 1080x1920 canvas, so what the student sees on the page is
// exactly the PNG they download: same pixels, same type, same layout. The
// browser draws the Arabic text, which means proper shaping and the same fonts
// the app uses (Cairo body, IBM Plex Sans Arabic display).
//
// Nothing here is stored and nothing is public: the card is built in the
// browser from the numbers the server already sent, and it only leaves as a
// file the student downloads themselves.
//
// Text alignment: every string is placed with `align: 'start'` (the leading
// edge sits at x, in the reading direction) or `'end'` (the trailing edge sits
// at x). That way the same code lays the card out in Arabic and in English.
// ---------------------------------------------------------------------------

import { useEffect, useRef, useState } from 'react'
import { LOGOS, POSES } from '@/lib/brand'
import type { WeekSummary } from '@/lib/weekly'

export type WeeklyLabels = {
  dir: 'rtl' | 'ltr'
  chip: string
  heroLabel: string
  unit: string
  certWord: string
  helpWord: string
  contribWord: string
  tileCerts: string
  tileTracks: string
  tileRank: string
  of: string
  listTitle: string
  listEmpty: string
  tracksTitle: string
  tracksEmpty: string
  footer: string
  download: string
  hint: string
  error: string
}

const W = 1080
const H = 1920
const PAD = 72
const INNER = W - PAD * 2
const DISPLAY = '"IBM Plex Sans Arabic", "Cairo", sans-serif'
const BODY = '"Cairo", "IBM Plex Sans Arabic", sans-serif'

const C = {
  ink: '#E9EFFA',
  muted: '#9AA9C7',
  dim: '#6C7C9B',
  electric: '#2563EB',
  electricLight: '#7FB4FF',
  ember: '#FF7A00',
  emberLight: '#FFC285',
  hair: 'rgba(255,255,255,0.10)',
  hairSoft: 'rgba(255,255,255,0.06)',
  panel: 'rgba(255,255,255,0.045)',
  panelSoft: 'rgba(255,255,255,0.028)',
}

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

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 34) {
  roundRect(ctx, x, y, w, h, r)
  ctx.fillStyle = C.panel
  ctx.fill()
  ctx.strokeStyle = C.hair
  ctx.lineWidth = 2
  ctx.stroke()
}

function fitImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, maxW: number, maxH: number) {
  const scale = Math.min(maxW / img.width, maxH / img.height)
  const w = img.width * scale
  const h = img.height * scale
  ctx.drawImage(img, x + (maxW - w) / 2, y + (maxH - h) / 2, w, h)
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

export function WeeklyCard({ data, labels }: { data: WeekSummary; labels: WeeklyLabels }) {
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
      options: {
        size: number
        weight?: number
        color?: string
        family?: string
        align?: 'start' | 'end' | 'center'
        fill?: string | CanvasGradient
      },
    ) => {
      ctx.save()
      ctx.font = `${options.weight ?? 600} ${options.size}px ${options.family ?? BODY}`
      ctx.textBaseline = 'alphabetic'
      const align = options.align ?? 'start'
      ctx.direction = isRtl ? 'rtl' : 'ltr'
      if (align === 'center') ctx.textAlign = 'center'
      else if (align === 'start') ctx.textAlign = isRtl ? 'right' : 'left'
      else ctx.textAlign = isRtl ? 'left' : 'right'
      ctx.fillStyle = options.fill ?? options.color ?? C.ink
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

    const wrap = (value: string, maxWidth: number, size: number, weight: number) => {
      ctx.save()
      ctx.font = `${weight} ${size}px ${BODY}`
      const words = value.split(' ')
      const lines: string[] = []
      let line = ''
      for (const word of words) {
        const next = line ? `${line} ${word}` : word
        if (ctx.measureText(next).width <= maxWidth || !line) line = next
        else {
          lines.push(line)
          line = word
        }
      }
      if (line) lines.push(line)
      ctx.restore()
      return lines
    }

    const draw = (images: { techzone: HTMLImageElement | null; datacamp: HTMLImageElement | null; zono: HTMLImageElement | null }) => {
      ctx.clearRect(0, 0, W, H)

      // ---- background -----------------------------------------------------
      const base = ctx.createLinearGradient(0, 0, W, H)
      base.addColorStop(0, '#081120')
      base.addColorStop(0.52, '#0D1B2A')
      base.addColorStop(1, '#060C18')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, W, H)

      const blueGlow = ctx.createRadialGradient(W * 0.94, 90, 20, W * 0.94, 90, 780)
      blueGlow.addColorStop(0, 'rgba(37,99,235,0.42)')
      blueGlow.addColorStop(1, 'rgba(37,99,235,0)')
      ctx.fillStyle = blueGlow
      ctx.fillRect(0, 0, W, 1000)

      const emberGlow = ctx.createRadialGradient(40, H * 0.92, 20, 40, H * 0.92, 700)
      emberGlow.addColorStop(0, 'rgba(255,122,0,0.20)')
      emberGlow.addColorStop(1, 'rgba(255,122,0,0)')
      ctx.fillStyle = emberGlow
      ctx.fillRect(0, H - 1000, W, 1000)

      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      for (let y = 120; y < 700; y += 56) {
        for (let x = 44; x < W - 20; x += 56) {
          ctx.beginPath()
          ctx.arc(x, y, 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ---- header: logos --------------------------------------------------
      if (images.techzone) {
        const h = 46
        const w = (images.techzone.width / images.techzone.height) * h
        ctx.drawImage(images.techzone, startX - w, 92, w, h)
      }
      const chipW = 208
      const chipH = 66
      const chipX = isRtl ? endX : endX - chipW
      roundRect(ctx, chipX, 82, chipW, chipH, 16)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      if (images.datacamp) fitImage(ctx, images.datacamp, chipX + 18, 82 + 13, chipW - 36, chipH - 26)

      // ---- week chip + range ---------------------------------------------
      const pillW = measure(labels.chip, 30, 700, DISPLAY) + 56
      const pillX = startX - pillW
      roundRect(ctx, pillX, 214, pillW, 62, 31)
      ctx.fillStyle = 'rgba(255,122,0,0.16)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,122,0,0.45)'
      ctx.lineWidth = 2
      ctx.stroke()
      text(labels.chip, pillX + pillW / 2, 256, {
        size: 30,
        weight: 700,
        color: C.emberLight,
        family: DISPLAY,
        align: 'center',
      })
      text(data.rangeLabel, pillX - 26, 256, { size: 28, weight: 500, color: C.muted, align: 'start' })

      // ---- name + avatar --------------------------------------------------
      const avatarR = 44
      const avatarCx = startX - avatarR
      const avatarCy = 360
      ctx.beginPath()
      ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2)
      const avatarFill = ctx.createLinearGradient(avatarCx - avatarR, avatarCy - avatarR, avatarCx + avatarR, avatarCy + avatarR)
      avatarFill.addColorStop(0, 'rgba(37,99,235,0.55)')
      avatarFill.addColorStop(1, 'rgba(255,122,0,0.35)')
      ctx.fillStyle = avatarFill
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 2
      ctx.stroke()
      text(data.initial, avatarCx, avatarCy + 19, { size: 44, weight: 700, color: C.ink, family: DISPLAY, align: 'center' })

      const nameX = avatarCx - avatarR - 26
      const nameMax = nameX - endX - 40
      text(truncate(data.name, nameMax, 56, 800), nameX, avatarCy - 4, {
        size: 56,
        weight: 800,
        color: C.ink,
        family: DISPLAY,
      })
      text(`${data.weekCertificateCount} ${labels.certWord} · ${data.weekHelpCount} ${labels.helpWord}`, nameX, avatarCy + 40, {
        size: 26,
        weight: 500,
        color: C.dim,
      })

      // ---- hero: points this week ----------------------------------------
      const heroY = 448
      const heroH = 320
      panel(ctx, PAD, heroY, INNER, heroH, 40)

      text(labels.heroLabel, startX, heroY + 60, { size: 30, weight: 600, color: C.muted })

      const pointsLabel = String(data.weekPoints)
      let numberSize = 168
      while (numberSize > 96 && measure(pointsLabel, numberSize, 800, DISPLAY) > INNER - 300) numberSize -= 8
      const numberWidth = measure(pointsLabel, numberSize, 800, DISPLAY)
      const unitWidth = measure(labels.unit, 36, 600, BODY)
      const numberX = startX
      const numberFill = ctx.createLinearGradient(numberX - numberWidth, heroY + 110, numberX, heroY + 250)
      numberFill.addColorStop(0, C.emberLight)
      numberFill.addColorStop(1, C.ember)
      text(pointsLabel, numberX, heroY + 226, { size: numberSize, weight: 800, family: DISPLAY, fill: numberFill })
      text(labels.unit, numberX - numberWidth - 46, heroY + 212, {
        size: 36,
        weight: 600,
        color: C.emberLight,
      })

      const parts: string[] = []
      if (data.weekFromCertificates > 0) parts.push(`${data.weekCertificateCount} ${labels.certWord}`)
      if (data.weekFromHelp > 0) parts.push(`${data.weekHelpCount} ${labels.helpWord}`)
      if (data.weekContributionCount > 0) parts.push(`${data.weekContributionCount} ${labels.contribWord}`)
      text(parts.join('  ·  '), startX, heroY + 282, { size: 27, weight: 500, color: C.muted })

      // ---- three tiles ----------------------------------------------------
      const tileY = 804
      const tileH = 186
      const gap = 24
      const tileW = (INNER - gap * 2) / 3
      const tiles = [
        { label: labels.tileCerts, value: String(data.weekCertificateCount), sub: '', tone: C.electricLight },
        { label: labels.tileTracks, value: `${data.completedTracks}/${data.trackCount}`, sub: '', tone: C.ink },
        { label: labels.tileRank, value: data.rank ? `#${data.rank}` : '—', sub: labels.of, tone: C.emberLight },
      ]
      tiles.forEach((tile, index) => {
        const order = isRtl ? tiles.length - 1 - index : index
        const x = PAD + order * (tileW + gap)
        panel(ctx, x, tileY, tileW, tileH, 28)
        const cx = x + tileW / 2
        text(tile.label, cx, tileY + 52, { size: 24, weight: 600, color: C.muted, align: 'center' })
        text(tile.value, cx, tileY + (tile.sub ? 126 : 134), {
          size: 60,
          weight: 800,
          color: tile.tone,
          family: DISPLAY,
          align: 'center',
        })
        if (tile.sub) text(tile.sub, cx, tileY + 162, { size: 20, weight: 500, color: C.dim, align: 'center' })
      })

      // ---- what you did this week ----------------------------------------
      const listTitleY = 1062
      text(labels.listTitle, startX, listTitleY, { size: 34, weight: 700, color: C.ink, family: DISPLAY })

      const listTop = listTitleY + 30
      const listBlockH = 300
      const rows = data.weekCertificates
      if (rows.length === 0) {
        panel(ctx, PAD, listTop, INNER, listBlockH, 30)
        const lines = wrap(labels.listEmpty, INNER - 140, 28, 500).slice(0, 2)
        lines.forEach((line, index) => {
          text(line, W / 2, listTop + listBlockH / 2 - (lines.length - 1) * 22 + index * 44, {
            size: 28,
            weight: 500,
            color: C.muted,
            align: 'center',
          })
        })
      } else {
        const rowH = 92
        const step = 104
        rows.forEach((row, index) => {
          const rowY = listTop + index * step
          roundRect(ctx, PAD, rowY, INNER, rowH, 24)
          ctx.fillStyle = C.panelSoft
          ctx.fill()
          ctx.strokeStyle = C.hairSoft
          ctx.lineWidth = 2
          ctx.stroke()

          const badgeSize = 56
          const badgeX = startX - badgeSize
          roundRect(ctx, badgeX, rowY + 18, badgeSize, badgeSize, 16)
          ctx.fillStyle = 'rgba(37,99,235,0.22)'
          ctx.fill()
          ctx.strokeStyle = C.electricLight
          ctx.lineWidth = 3
          roundRect(ctx, badgeX + 16, rowY + 30, 24, 30, 4)
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(badgeX + 28, rowY + 60, 5, 0, Math.PI * 2)
          ctx.fillStyle = C.ember
          ctx.fill()

          const textX = badgeX - 22
          text(truncate(row.title, INNER - 240, 31, 600), textX, rowY + 43, { size: 31, weight: 600, color: C.ink })
          text(row.track ? truncate(row.track, INNER - 260, 23, 500) : labels.tileCerts, textX, rowY + 74, {
            size: 23,
            weight: 500,
            color: C.dim,
          })
          text(`+${row.points}`, endX, rowY + 58, { size: 33, weight: 700, color: C.ember, align: 'end' })
        })
      }

      // ---- track progress -------------------------------------------------
      const tracksTitleY = listTop + listBlockH + 62
      text(labels.tracksTitle, startX, tracksTitleY, { size: 34, weight: 700, color: C.ink, family: DISPLAY })

      const tracksTop = tracksTitleY + 34
      if (data.tracks.length === 0) {
        text(labels.tracksEmpty, startX, tracksTop + 30, { size: 27, weight: 500, color: C.muted })
      } else {
        data.tracks.forEach((track, index) => {
          const rowY = tracksTop + index * 82
          text(truncate(track.name, INNER - 260, 27, 600), startX, rowY + 26, { size: 27, weight: 600, color: C.ink })
          text(`${track.certified}/${track.total}`, endX, rowY + 26, {
            size: 27,
            weight: 700,
            color: track.percent >= 100 ? C.emberLight : C.electricLight,
            align: 'end',
          })
          const barY = rowY + 42
          roundRect(ctx, PAD, barY, INNER, 12, 6)
          ctx.fillStyle = 'rgba(255,255,255,0.09)'
          ctx.fill()
          const filled = Math.max(10, Math.round((INNER * Math.min(100, track.percent)) / 100))
          roundRect(ctx, PAD, barY, filled, 12, 6)
          const barFill = ctx.createLinearGradient(PAD, barY, PAD + filled, barY)
          barFill.addColorStop(0, track.percent >= 100 ? C.ember : C.electric)
          barFill.addColorStop(1, track.percent >= 100 ? C.emberLight : C.electricLight)
          ctx.fillStyle = barFill
          ctx.fill()
        })
      }

      // ---- Zono strip -----------------------------------------------------
      const stripY = 1650
      const stripH = 168
      panel(ctx, PAD, stripY, INNER, stripH, 32)
      if (images.zono) {
        const zonoH = stripH
        const zonoW = (images.zono.width / images.zono.height) * zonoH
        ctx.drawImage(images.zono, startX - zonoW, stripY, zonoW, zonoH)
      }
      const lineStart = startX - 250
      const zonoLines = wrap(data.zonoLine, lineStart - endX - 30, 27, 600).slice(0, 3)
      zonoLines.forEach((line, index) => {
        text(line, lineStart, stripY + 66 + index * 38, { size: 27, weight: 600, color: C.ink })
      })

      // ---- footer ---------------------------------------------------------
      ctx.fillStyle = C.hairSoft
      ctx.fillRect(PAD, H - 78, INNER, 2)
      text(labels.footer, W / 2, H - 36, { size: 24, weight: 500, color: C.dim, align: 'center' })
    }

    const run = async () => {
      const sample = 'ملخص الأسبوع نقاط شهادات 0123456789'
      await Promise.all([
        document.fonts.load(`800 100px ${DISPLAY}`, sample),
        document.fonts.load(`700 100px ${DISPLAY}`, sample),
        document.fonts.load(`600 100px ${BODY}`, sample),
        document.fonts.load(`500 100px ${BODY}`, sample),
      ]).catch(() => undefined)
      const [techzone, datacamp, zono] = await Promise.all([
        loadImage(LOGOS.techzone),
        loadImage(LOGOS.datacamp),
        loadImage(data.weekPoints > 0 ? POSES.winner : POSES.mapAhead),
      ])
      if (cancelled) return
      draw({ techzone, datacamp, zono })
      setReady(true)
    }

    run().catch(() => setError(labels.error))
    return () => {
      cancelled = true
    }
  }, [data, labels])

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
      link.download = `techzone-weekly-${data.name.replace(/\s+/g, '-') || 'card'}.png`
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
      <div className="overflow-hidden rounded-2xl border border-line bg-night shadow-lift">
        <canvas ref={canvasRef} width={W} height={H} className="block h-auto w-full" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={download} disabled={!ready} className="btn-ember">
          {labels.download}
        </button>
        <span className="text-xs text-ink-dim">{labels.hint}</span>
      </div>
      {error ? <p className="mt-2 text-xs font-semibold text-rose-300">{error}</p> : null}
    </div>
  )
}
