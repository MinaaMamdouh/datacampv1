import recorded from '@/content/tips-audio.json'
import { slugFor, type Tip } from './tips'

// Recorded readings of the tips, generated with the same voice as Zono's other
// lines. Files live in public/audio/tips as <slug>-ar.mp3 and <slug>-en.mp3.
//
// The list of recordings is generated at build time by
// scripts/tips-audio-manifest.mjs, so this never reads the filesystem at
// request time and works the same on a serverless host.
//
// When a tip has no recording the reader falls back to the device's speech
// voice, so the control always works.
const available = new Set<string>(recorded as string[])

export function tipAudio(tip: Tip, locale: string): string | undefined {
  const lang = locale === 'en' ? 'en' : 'ar'
  const file = `${slugFor(tip)}-${lang}.mp3`
  return available.has(file) ? `/audio/tips/${file}` : undefined
}
