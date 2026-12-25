export type FormState = {
  error?: string
  success?: string
}

export const EMPTY_FORM_STATE: FormState = {}

export const STATUS_LABELS: Record<string, string> = {
  PENDING: 'مستني موافقة',
  APPROVED: 'مقبول',
  BLOCKED: 'موقوف',
}

export const REVIEW_REASON_LABELS: Record<string, string> = {
  SLUG_MISMATCH: 'سلاج البوست مش زي سلاج بروفايله',
  SLUG_UNVERIFIABLE: 'مش قادرين نتأكد إن البوست من حسابه',
}

export const REQUEST_COOKIE = 'tz_request'

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  PENDING: 'تحت المراجعة',
  APPROVED: 'اتقبل',
  REJECTED: 'ماتقبلش',
}

export const LEVELS = [
  { value: 'JUNIOR', label: 'Junior', labelAr: 'مبتدئ' },
  { value: 'MID', label: 'Mid-level', labelAr: 'متوسط' },
  { value: 'SENIOR', label: 'Senior', labelAr: 'متقدم' },
] as const

export const GOALS = [
  { value: 'INTERNSHIP', label: 'Internship', labelAr: 'تدريب' },
  { value: 'FULL_TIME', label: 'Full-time', labelAr: 'شغل فُل تايم' },
  { value: 'PART_TIME', label: 'Part-time', labelAr: 'شغل بارت تايم' },
] as const

export const LEVEL_LABELS: Record<string, string> = {
  JUNIOR: 'Junior · مبتدئ',
  MID: 'Mid-level · متوسط',
  SENIOR: 'Senior · متقدم',
}

/**
 * LEVEL_LABELS and GOAL_LABELS carry both languages ("Junior · مبتدئ"), so a
 * screen shows one side of the pair instead of both.
 */
export function labelIn(label: string, locale: 'ar' | 'en'): string {
  const [en, ar] = label.split(' · ')
  return locale === 'en' ? en : (ar ?? en)
}

export const GOAL_LABELS: Record<string, string> = {
  INTERNSHIP: 'Internship · تدريب',
  FULL_TIME: 'Full-time · فُل تايم',
  PART_TIME: 'Part-time · بارت تايم',
}

// Data & AI skills the applicant can pick from.
export const SKILLS = [
  'SQL',
  'Python',
  'R',
  'Excel',
  'Power BI',
  'Tableau',
  'Statistics',
  'Data Cleaning',
  'Data Visualization',
  'pandas',
  'NumPy',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'Computer Vision',
  'Time Series',
  'Generative AI',
  'Prompt Engineering',
  'MLOps',
  'Data Engineering',
  'Spark',
  'Airflow',
  'A/B Testing',
  'Git',
  'Cloud (AWS / Azure / GCP)',
  'Data Storytelling',
] as const
