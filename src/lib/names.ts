// A member's name goes on a certificate and on a card that gets posted in
// English, so registration accepts Latin script only. Rows created before this
// rule keep the name they were saved with; the card still draws them because
// the Arabic font stays loaded.

const LATIN_NAME = /^[A-Za-z][A-Za-z .'-]*$/

export function isLatinName(value: string): boolean {
  const name = value.trim()
  if (name.length < 3) return false
  if (!LATIN_NAME.test(name)) return false
  // At least two letters, so "M." or "..." cannot pass.
  if ((name.match(/[A-Za-z]/g) ?? []).length < 2) return false
  return true
}

export const NAME_LATIN_AR =
  'اكتب اسمك بحروف إنجليزية زي اللي عايزه يطلع في الشهادة. مثال: Mina Mamdouh'
export const NAME_LATIN_EN =
  'Write your name in English letters, as you want it on the certificate. Example: Mina Mamdouh'
