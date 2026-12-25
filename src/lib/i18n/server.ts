import { cookies } from 'next/headers'
import { DEFAULT_LOCALE, LOCALE_COOKIE, dirOf, htmlLang, isLocale, translator, type Locale, type Translate } from './index'

export async function getLocale(): Promise<Locale> {
  const jar = await cookies()
  const value = jar.get(LOCALE_COOKIE)?.value
  return isLocale(value) ? value : DEFAULT_LOCALE
}

export type I18n = {
  locale: Locale
  t: Translate
  dir: 'rtl' | 'ltr'
  lang: string
  isArabic: boolean
}

export async function getI18n(): Promise<I18n> {
  const locale = await getLocale()
  return { locale, t: translator(locale), dir: dirOf(locale), lang: htmlLang(locale), isArabic: locale === 'ar' }
}
