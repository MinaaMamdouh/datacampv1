// ---------------------------------------------------------------------------
// Brand slots.
//
// TechZone: from the TechZone brand sheet. Midnight Blue #0D1B2A, Electric
// Blue #2563EB, Tech Orange #FF7A00, White #FFFFFF, Light Gray #E6EEF5.
// Arabic type: IBM Plex Sans Arabic (headings) + Cairo (body). Latin: Poppins.
//
// Assets live in public/brand/:
//   techzone-logo-white.png  the TechZone logo (white, for dark surfaces)
//   datacamp-logo.jpg        the DataCamp logo (sits on a white chip)
//   poses/*.webp             Zono poses
//
// To change any of them, drop the new file in public/brand/ and update the
// path below. Nothing else in the app hard-codes a logo.
// ---------------------------------------------------------------------------

export const COLORS = {
  midnight: '#0D1B2A',
  electric: '#2563EB',
  orange: '#FF7A00',
  white: '#FFFFFF',
  lightGray: '#E6EEF5',
} as const

export const LOGOS = {
  techzone: '/brand/techzone-logo-white.png',
  datacamp: '/brand/datacamp-logo.jpg',
} as const

export const POSES = {
  waving: '/brand/poses/zono-waving.webp',
  thumbsUp: '/brand/poses/zono-thumbsup.webp',
  lightbulb: '/brand/poses/zono-lightbulb.webp',
  mapAhead: '/brand/poses/zono-map-ahead.webp',
  hammer: '/brand/poses/zono-hammer.webp',
  laughing: '/brand/poses/zono-laughing.webp',
  winner: '/brand/poses/zono-winner.webp',
} as const

export type PoseName = keyof typeof POSES

export const BRAND = {
  name: 'TechZone',
  product: 'داشبورد دفعة DataCamp',
  companion: 'زونو',
} as const
