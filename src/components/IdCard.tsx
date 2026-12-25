'use client'

// ---------------------------------------------------------------------------
// The TechZone ID card, drawn once and reused for every tier.
//
// The layout is identical for all five tiers; only the palette, the finish and
// the accents change, so a card reads as a different class at a glance without
// five separate designs. Drawn at 1080x680 so the downloaded PNG is the same
// pixels as the preview.
// ---------------------------------------------------------------------------

import { useEffect, useRef, useState } from 'react'
import { LOGOS } from '@/lib/brand'
import { TIER_STYLE } from '@/lib/tiers'
import type { CardData } from '@/lib/idcard'

export type CardLabels = {
  dir: 'rtl' | 'ltr'
  cohort: string
  member: string
  points: string
  totalPoints: string
  tier: string
  qrCaption: string
  certWord: string
  trackWord: string
  contribWord: string
  download: string
  hint: string
  error: string
  tierName: string
}

const W = 1080
const H = 680
const PAD = 56
const INNER = W - PAD * 2
const DISPLAY = '"IBM Plex Sans Arabic", "Cairo", sans-serif'
const BODY = '"Cairo", "IBM Plex Sans Arabic", sans-serif'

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

export function IdCard({ data, qr, labels }: { data: CardData; qr: string; labels: CardLabels }) {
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
    const style = TIER_STYLE[data.tier]
    const isBlack = data.tier === 'black'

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
      ctx.fillStyle = options.color ?? style.ink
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

    const draw = (images: { techzone: HTMLImageElement | null; qr: HTMLImageElement | null }) => {
      ctx.clearRect(0, 0, W, H)

      // ---- the card body --------------------------------------------------
      ctx.save()
      roundRect(ctx, 0, 0, W, H, 46)
      ctx.clip()

      const body = ctx.createLinearGradient(0, 0, W, H)
      body.addColorStop(0, style.from)
      body.addColorStop(0.58, style.to)
      body.addColorStop(1, style.from)
      ctx.fillStyle = body
      ctx.fillRect(0, 0, W, H)

      // a soft light from the top corner: the "material" of the card
      const glow = ctx.createRadialGradient(W * 0.82, -80, 40, W * 0.82, -80, 720)
      glow.addColorStop(0, style.glow)
      glow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, W, H)

      // diagonal sheen
      const sheen = ctx.createLinearGradient(0, H, W, 0)
      sheen.addColorStop(0, 'rgba(255,255,255,0)')
      sheen.addColorStop(0.46, `rgba(255,255,255,${style.sheen})`)
      sheen.addColorStop(0.54, `rgba(255,255,255,${style.sheen * 0.5})`)
      sheen.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = sheen
      ctx.fillRect(0, 0, W, H)

      // the black card gets a thin holographic band, the thing that makes it
      // look like the one you keep
      if (isBlack) {
        ctx.save()
        ctx.translate(W * 0.42, H * 0.74)
        ctx.rotate(-0.26)
        const holo = ctx.createLinearGradient(-300, 0, 300, 0)
        holo.addColorStop(0, 'rgba(255,122,0,0)')
        holo.addColorStop(0.34, 'rgba(255,122,0,0.09)')
        holo.addColorStop(0.55, 'rgba(255,255,255,0.05)')
        holo.addColorStop(0.78, 'rgba(37,99,235,0.10)')
        holo.addColorStop(1, 'rgba(37,99,235,0)')
        ctx.fillStyle = holo
        ctx.fillRect(-560, -46, 1120, 92)
        ctx.restore()
      }

      // fine grain
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      for (let y = 26; y < H; y += 46) {
        for (let x = 26; x < W; x += 46) {
          ctx.beginPath()
          ctx.arc(x, y, 1.1, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()

      // hairline border, gold on the black card
      roundRect(ctx, 1.5, 1.5, W - 3, H - 3, 45)
      ctx.strokeStyle = isBlack ? 'rgba(255,194,133,0.75)' : style.border
      ctx.lineWidth = isBlack ? 3 : 2
      ctx.stroke()

      // ---- top row: logo + tier chip --------------------------------------
      if (images.techzone) {
        const h = 40
        const w = (images.techzone.width / images.techzone.height) * h
        ctx.drawImage(images.techzone, startX - w, 54, w, h)
      }

      const chipText = labels.tierName
      const chipW = measure(chipText, 26, 700, DISPLAY) + 52
      const chipH = 50
      const chipX = isRtl ? PAD : endX - chipW
      roundRect(ctx, chipX, 50, chipW, chipH, 25)
      ctx.fillStyle = isBlack ? 'rgba(255,194,133,0.14)' : 'rgba(255,255,255,0.12)'
      ctx.fill()
      ctx.strokeStyle = isBlack ? 'rgba(255,194,133,0.7)' : style.border
      ctx.lineWidth = 2
      ctx.stroke()
      text(chipText, chipX + chipW / 2, 84, { size: 26, weight: 700, color: style.accent, family: DISPLAY, align: 'center' })

      // ---- name, cohort, member number ------------------------------------
      text(truncate(data.name, INNER - 300, 58, 800), startX, 262, { size: 58, weight: 800, color: style.ink, family: DISPLAY })
      text(`${labels.cohort}  ·  ${data.memberNo}`, startX, 312, { size: 26, weight: 500, color: style.muted })

      // ---- points ---------------------------------------------------------
      text(labels.totalPoints, startX, 430, { size: 24, weight: 600, color: style.muted })
      const pointsLabel = String(data.points)
      const numberWidth = measure(pointsLabel, 78, 800, DISPLAY)
      text(pointsLabel, startX, 522, { size: 78, weight: 800, color: style.accent, family: DISPLAY })
      text(labels.points, startX - numberWidth - 18, 518, { size: 30, weight: 600, color: style.accent })

      // ---- achievements row ----------------------------------------------
      const stats = [
        `${data.certificateCount} ${labels.certWord}`,
        `${data.completedTracks} ${labels.trackWord}`,
        `${data.contributionCount} ${labels.contribWord}`,
      ].join('   ·   ')
      text(truncate(stats, INNER - 300, 24, 500), startX, 588, { size: 24, weight: 500, color: style.muted })

      // ---- QR -------------------------------------------------------------
      const qrSize = 196
      const qrX = isRtl ? PAD : endX - qrSize
      const qrY = 356
      roundRect(ctx, qrX - 12, qrY - 12, qrSize + 24, qrSize + 24, 26)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      if (images.qr) ctx.drawImage(images.qr, qrX, qrY, qrSize, qrSize)
      text(labels.qrCaption, qrX + qrSize / 2, qrY + qrSize + 58, {
        size: 21,
        weight: 600,
        color: style.muted,
        align: 'center',
      })
    }

    const run = async () => {
      const sample = 'كارت العضوية نقاط 0123456789'
      await Promise.all([
        document.fonts.load(`800 100px ${DISPLAY}`, sample),
        document.fonts.load(`700 100px ${DISPLAY}`, sample),
        document.fonts.load(`600 100px ${BODY}`, sample),
        document.fonts.load(`500 100px ${BODY}`, sample),
      ]).catch(() => undefined)
      const [techzone, qrImage] = await Promise.all([loadImage(LOGOS.techzone), loadImage(qr)])
      if (cancelled) return
      draw({ techzone, qr: qrImage })
      setReady(true)
    }

    run().catch(() => setError(labels.error))
    return () => {
      cancelled = true
    }
  }, [data, qr, labels])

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
      link.download = `techzone-id-${data.memberNo}.png`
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
