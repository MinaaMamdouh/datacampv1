import { POSES, type PoseName } from '@/lib/brand'
import type { Locale } from '@/lib/i18n'

/** Zono, the TechZone learning companion. */
const ZONO_ALT = {
  ar: 'زونو، رفيقك في التعلم من TechZone',
  en: 'Zono, your learning companion at TechZone',
}

/**
 * The mascot. Pass `locale` where the screen knows its language so the alt text
 * matches it; without a locale the image is treated as decorative (alt=""),
 * which is right when Zono is sitting next to a heading that already says the
 * same thing. Either way the alt is never in the wrong language.
 */
export function Zono({
  pose,
  className = 'h-40',
  alt,
  priority = false,
  locale,
}: {
  pose: PoseName
  className?: string
  alt?: string
  priority?: boolean
  locale?: Locale
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={POSES[pose]}
      alt={alt ?? (locale ? ZONO_ALT[locale] : '')}
      className={`select-none object-contain ${className}`}
      draggable={false}
      loading={priority ? 'eager' : 'lazy'}
    />
  )
}
