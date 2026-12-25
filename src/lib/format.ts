import type { Locale } from './i18n'
import { translator } from './i18n'

const longDate = {
  ar: new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo', numberingSystem: 'latn' }),
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Cairo' }),
}

const shortDate = {
  ar: new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', numberingSystem: 'latn' }),
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }),
}

export function formatDate(date: Date | string, locale: Locale = 'ar'): string {
  const value = typeof date === 'string' ? new Date(date) : date
  return longDate[locale].format(value)
}

export function formatShortDate(date: Date | string, locale: Locale = 'ar'): string {
  const value = typeof date === 'string' ? new Date(date) : date
  return shortDate[locale].format(value)
}

/** Relative time for activity lists, in the reader's language. */
export function timeAgo(date: Date | string, locale: Locale = 'ar'): string {
  const t = translator(locale)
  const value = typeof date === 'string' ? new Date(date) : date
  const diffMs = Date.now() - value.getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return t('common.now')
  if (minutes < 60) return t('common.minutesAgo', { n: minutes })
  const hours = Math.round(minutes / 60)
  if (hours < 24) return t('common.hoursAgo', { n: hours })
  const days = Math.round(hours / 24)
  if (days === 1) return t('common.yesterday')
  if (days < 30) return t('common.daysAgo', { n: days })
  return formatDate(value, locale)
}

export function formatBytes(bytes: number, locale: Locale = 'ar'): string {
  const t = translator(locale)
  if (bytes < 1024) return t('common.bytes', { n: bytes })
  if (bytes < 1024 * 1024) return t('common.kb', { n: Math.round(bytes / 1024) })
  return t('common.mb', { n: (bytes / (1024 * 1024)).toFixed(1) })
}
