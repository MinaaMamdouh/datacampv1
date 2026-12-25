// Page titles follow the same cookie as the rest of the UI, so a tab is never
// in the other language. Server-only: generateMetadata reads the request's
// cookies.
import { cookies } from 'next/headers'
import { LOCALE_COOKIE } from './index'

const PRODUCT = { ar: 'داشبورد دفعة DataCamp', en: 'DataCamp cohort dashboard' }

export async function pageMeta(
  ar: string,
  en: string,
  brand: { ar: string; en: string } = PRODUCT,
): Promise<{ title: string }> {
  const jar = await cookies()
  const locale = jar.get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'ar'
  return { title: `${locale === 'en' ? en : ar} | ${brand[locale]}` }
}
