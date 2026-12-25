export type Tip = {
  group: 'cv' | 'linkedin' | 'interview' | 'progress' | string
  title_ar: string
  title_en: string
  body_ar: string
  body_en: string
  // Internal record only. Never rendered in the interface.
  source_name: string
  source_url: string
  source_credibility: string
}

export const GROUP_LABELS: Record<string, { ar: string; en: string }> = {
  cv: { ar: 'الـ CV', en: 'CV' },
  linkedin: { ar: 'LinkedIn', en: 'LinkedIn' },
  interview: { ar: 'الانترفيو', en: 'Interview' },
  progress: { ar: 'التقدم', en: 'Progress' },
}

export function slugFor(tip: Tip): string {
  return tip.title_en
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

const ORDER = ['cv', 'linkedin', 'interview', 'progress']

const LABELS: Record<string, { ar: string; en: string }> = {
  cv: { ar: 'الـ CV', en: 'CV' },
  linkedin: { ar: 'LinkedIn', en: 'LinkedIn' },
  interview: { ar: 'الانترفيو', en: 'Interview' },
  progress: { ar: 'التقدم والشهادات', en: 'Progress and certificates' },
}

function base(group: string): string {
  const lower = group.toLowerCase()
  return ORDER.find((name) => lower.startsWith(name)) ?? lower
}

export function groupLabel(group: string, locale: string): string {
  const label = LABELS[base(group)]
  if (!label) return group
  return locale === 'en' ? label.en : label.ar
}

export function orderGroups(tips: Tip[]): string[] {
  return [...new Set(tips.map((tip) => tip.group))].sort(
    (a, b) => ORDER.indexOf(base(a)) - ORDER.indexOf(base(b)),
  )
}
