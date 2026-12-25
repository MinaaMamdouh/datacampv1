// The words that go with the card: one for LinkedIn, one for WhatsApp.
//
// English, plain, and true to the record: it says what happened, names the
// program, and stops. No invented claims about outcomes, jobs or rankings.

import { cardDate, type CardVariant } from './share-card'

export type CertKind = 'COURSE' | 'WEEKLY_TOP' | 'TRACK_COMPLETE'

export type ShareWords = { linkedin: string; whatsapp: string }

export function shareWords(input: {
  variant: CardVariant
  name: string
  program: string
  date: Date
  subject?: string | null
  certKind?: CertKind
  points?: number
  rank?: number
  cohortSize?: number
  url: string
}): ShareWords {
  const { variant, program, url } = input
  const date = cardDate(input.date)

  if (variant === 'certificate') {
    const subject = input.subject ?? 'a DataCamp course'

    if (input.certKind === 'WEEKLY_TOP') {
      return {
        linkedin: `Top of the week at DataCamp.

I finished the week on top of the ${program} leaderboard on points. Small thing, but it means the study routine is holding.

${url}
#DataCamp #TechZone #DataSkills`,
        whatsapp: `Top of the week at DataCamp 🏆
Week of ${date}, ${program}.
${url}`,
      }
    }

    if (input.certKind === 'TRACK_COMPLETE') {
      return {
        linkedin: `Track complete: ${subject}.

Finished every course in the ${subject} track inside ${program}, and the certificate is verified.

${url}
#DataCamp #TechZone #DataSkills`,
        whatsapp: `Track complete: ${subject} ✅
Inside ${program}. Certificate verified.
${url}`,
      }
    }

    return {
      linkedin: `Finished ${subject} on DataCamp.

One more step inside ${program}, and the certificate is verified. On to the next one.

${url}
#DataCamp #TechZone #DataSkills`,
      whatsapp: `Done with ${subject} on DataCamp ✅
Verified certificate, ${date}.
${url}`,
    }
  }

  if (variant === 'weekly') {
    const points = input.points ?? 0
    const rank = input.rank && input.cohortSize ? `, ranked #${input.rank} of ${input.cohortSize}` : ''
    return {
      linkedin: `My week in DataCamp.

${points} points this week inside ${program}${rank}. The dashboard counts every certificate, every bit of help I gave and every contribution.

${url}
#DataCamp #TechZone #DataSkills`,
      whatsapp: `My week in DataCamp: ${points} points${rank} 📈
${url}`,
    }
  }

  if (variant === 'scholarship') {
    return {
      linkedin: `I got a DataCamp scholarship.

${program} gave me a scholarship to study on DataCamp. I'm starting the track now and I'll share what I build as I go.

${url}
#DataCamp #TechZone #DataSkills`,
      whatsapp: `I got a DataCamp scholarship 🎉
Through ${program}. Starting now.
${url}`,
    }
  }

  return {
    linkedin: `I got into DataCamp.

I've been accepted into ${program}. I'm starting the track now and I'll share what I learn along the way.

If you're in the cohort too, say hi.

${url}
#DataCamp #TechZone #DataSkills`,
    whatsapp: `I got into DataCamp 🎉
Accepted into ${program}, starting soon.
${url}`,
  }
}
