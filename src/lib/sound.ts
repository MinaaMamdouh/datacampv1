// ---------------------------------------------------------------------------
// Zono's voice.
//
// The lines are recorded in two Arabic voices (masculine, feminine) and one
// English voice. The join form asks for the student's gender, and the player
// picks the matching Arabic recording; the English line is the same either way.
//
// Files live in /public/audio, converted from the original WAV recordings to
// 96 kbps mono mp3.
// ---------------------------------------------------------------------------

export type ZonoMoment =
  | 'welcome-new'
  | 'welcome-back'
  | 'certificate'
  | 'track-complete'
  | 'help'
  | 'weekly-top'

export const SOUND_STORAGE_KEY = 'dc_sound'
export const SOUND_SEEN_KEY = 'dc_zono_seen'
export const SOUND_EVENT = 'zono:sound'

export function zonoFile(moment: ZonoMoment, locale: string, gender?: string | null): string {
  if (locale === 'en') return `/audio/zono-${moment}-en.mp3`
  const voice = gender === 'F' ? 'f' : 'm'
  return `/audio/zono-${moment}-${voice}.mp3`
}

export function momentLabel(moment: ZonoMoment, locale: string): string {
  const ar: Record<ZonoMoment, string> = {
    'welcome-new': 'أهلاً بيك',
    'welcome-back': 'نورت تاني',
    certificate: 'شهادة جديدة',
    'track-complete': 'مسار خلص',
    help: 'مساعدة',
    'weekly-top': 'الأول في الأسبوع',
  }
  const en: Record<ZonoMoment, string> = {
    'welcome-new': 'Welcome',
    'welcome-back': 'Welcome back',
    certificate: 'New certificate',
    'track-complete': 'Track completed',
    help: 'Help logged',
    'weekly-top': 'Top of the week',
  }
  return locale === 'en' ? en[moment] : ar[moment]
}
