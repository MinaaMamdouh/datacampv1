'use client'

// Save the picture, copy the words. The picture is the route's own PNG, so
// nothing is drawn twice: the file a member saves is the file the server
// rendered, byte for byte.

import { useState } from 'react'

type Words = { linkedin: string; whatsapp: string }

export function ShareCardActions({
  words,
  downloadUrl,
  fileName,
}: {
  words: Words
  downloadUrl: string
  fileName: string
}) {
  const [tab, setTab] = useState<keyof Words>('linkedin')
  const [copied, setCopied] = useState(false)

  async function copy() {
    const text = words[tab]
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <a href={downloadUrl} download={fileName} className="btn-primary">
          Save the picture
        </a>
        <button type="button" onClick={copy} className="btn-ember">
          {copied ? 'Copied' : 'Copy the words'}
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="flex border-b border-line-soft">
          {(['linkedin', 'whatsapp'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex-1 px-4 py-2.5 text-sm font-semibold transition ${
                tab === key ? 'bg-panel-soft text-ink' : 'text-ink-dim hover:text-ink'
              }`}
            >
              {key === 'linkedin' ? 'LinkedIn' : 'WhatsApp'}
            </button>
          ))}
        </div>
        <pre className="whitespace-pre-wrap px-4 py-3.5 text-sm leading-relaxed text-ink-muted" dir="ltr">
          {words[tab]}
        </pre>
      </div>
    </div>
  )
}
