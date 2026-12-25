import { LOGOS, BRAND } from '@/lib/brand'

/**
 * The TechZone mark.
 *
 * DataCamp is not drawn here any more: a partner is credited as text in the
 * "Learning Partner" block (src/components/LearningPartner.tsx), not carried as
 * a second logo in the lockup.
 */
export function BrandLogos({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const techzoneHeight = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-12' : 'h-9'

  return (
    <span className="flex items-center gap-3">
      {/* Two versions of the same mark: white for the dark theme, navy for the
          light one. CSS shows the one that belongs to the current theme, so the
          mark never sits white-on-white. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGOS.techzone} alt={BRAND.name} className={`${techzoneHeight} w-auto logo-for-dark`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/techzone-logo-navy.png" alt={BRAND.name} className={`${techzoneHeight} w-auto logo-for-light`} />
    </span>
  )
}
