// ---------------------------------------------------------------------------
// Bilingual UI: Arabic (default, RTL) and English (LTR).
//
// Every visible string lives in src/lib/i18n/messages/*.ts as an [ar, en] pair,
// so a key can never be added in one language only. The choice is stored in a
// cookie and read on the server, so the first paint is already in the right
// language and direction.
// ---------------------------------------------------------------------------

import { common } from './messages/common'
import { participant } from './messages/participant'
import { auth } from './messages/auth'
import { admin } from './messages/admin'

export type Locale = 'ar' | 'en'
export type Pair = readonly [string, string]

export const LOCALE_COOKIE = 'dc_locale'
export const DEFAULT_LOCALE: Locale = 'ar'

export const DICT: Record<string, Pair> = {
  ...common,
  ...participant,
  ...auth,
  ...admin,
}

export type Translate = (key: string, vars?: Record<string, string | number>) => string

export function translator(locale: Locale): Translate {
  const index = locale === 'en' ? 1 : 0
  return (key, vars) => {
    const pair = DICT[key]
    const raw = pair ? pair[index] : key
    if (!vars) return raw
    return raw.replace(/\{(\w+)\}/g, (_, name: string) => (name in vars ? String(vars[name]) : `{${name}}`))
  }
}

export function isLocale(value: unknown): value is Locale {
  return value === 'ar' || value === 'en'
}

export function dirOf(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr'
}

export function htmlLang(locale: Locale): string {
  return locale === 'ar' ? 'ar-EG' : 'en'
}
