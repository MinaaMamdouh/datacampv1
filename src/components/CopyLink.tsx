'use client'

import { useState } from 'react'

/** Copies a link to the clipboard, with a short confirmation. */
export function CopyLink({ url, ar }: { url: string; ar: boolean }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Older browsers: the link is on screen and can be selected by hand.
      setCopied(false)
    }
  }

  return (
    <button type="button" onClick={copy} className="btn-ghost px-3 py-1.5 text-xs">
      {copied ? (ar ? 'اتنسخ' : 'Copied') : ar ? 'انسخ اللينك' : 'Copy link'}
    </button>
  )
}
