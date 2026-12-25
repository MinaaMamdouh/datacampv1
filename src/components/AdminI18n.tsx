'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Swaps the Arabic strings of the admin screens for their English versions
 * when the interface language is English. The admin screens are written in
 * Arabic; this maps each rendered string through a shared dictionary.
 */
export function AdminI18n({ dict }: { dict: Record<string, string> }) {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.getElementById('admin-i18n-root')
    if (!root) return

    const months: Record<string, string> = {
      'يناير': 'January', 'فبراير': 'February', 'مارس': 'March', 'أبريل': 'April',
      'مايو': 'May', 'يونيو': 'June', 'يوليو': 'July', 'أغسطس': 'August',
      'سبتمبر': 'September', 'أكتوبر': 'October', 'نوفمبر': 'November', 'ديسمبر': 'December',
    }
    const units: Record<string, string> = {
      'دقيقة': 'minute', 'دقايق': 'minutes', 'ساعة': 'hour', 'ساعات': 'hours',
      'يوم': 'day', 'أيام': 'days', 'شهر': 'month', 'شهور': 'months', 'سنة': 'year', 'سنين': 'years',
    }
    const pattern = (key: string): string | null => {
      const accounts = key.match(/^(\d+)\s*حساب على المنصة$/)
      if (accounts) return `${accounts[1]} ${Number(accounts[1]) === 1 ? 'account' : 'accounts'} on the platform`
      const date = key.match(/^(\d{1,2})\s+(\S+)\s+(\d{4})$/)
      if (date && months[date[2]]) return `${months[date[2]]} ${Number(date[1])}, ${date[3]}`
      const counted = key.match(/^(\d+)\s*(مساهمة|شهادة|نقطة|ملف)$/)
      if (counted) {
        const n = Number(counted[1])
        const words: Record<string, [string, string]> = {
          'مساهمة': ['contribution', 'contributions'],
          'شهادة': ['certificate', 'certificates'],
          'نقطة': ['point', 'points'],
          'ملف': ['file', 'files'],
        }
        const [one, many] = words[counted[2]]
        return `${n} ${n === 1 ? one : many}`
      }
      const sized = key.match(/^(\d+(?:\.\d+)?)\s*كيلو$/)
      if (sized) return `${sized[1]} KB`
      const community = key.match(/^مجتمع\s+(.+)$/)
      if (community) return `${community[1]} community`
      const ago = key.match(/^من\s+(\d+)\s+(\S+)$/)
      if (ago && units[ago[2]]) {
        const n = Number(ago[1])
        const unit = units[ago[2]]
        const singular = unit.replace(/s$/, '')
        return `${n} ${n === 1 ? singular : `${singular}s`} ago`
      }
      return null
    }

    const apply = () => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      const nodes: Text[] = []
      while (walker.nextNode()) nodes.push(walker.currentNode as Text)
      for (const node of nodes) {
        const key = (node.nodeValue ?? '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim()
        if (!key) continue
        const hit = dict[key] ?? pattern(key)
        if (hit) {
          node.nodeValue = (node.nodeValue ?? '').replace(key, hit)
          continue
        }
        // A line may mix a person's name with a label, e.g. "سلمى محمود · تدريبي".
        // Translate the label and leave the name alone.
        if (key.includes('·')) {
          const parts = key.split('·').map((part) => {
            const piece = part.trim()
            return dict[piece] ?? pattern(piece) ?? piece
          })
          const merged = parts.join(' · ')
          if (merged !== key) node.nodeValue = merged
        }
      }
      root.querySelectorAll<HTMLElement>('input,textarea,option,button,a').forEach((el) => {
        for (const attr of ['placeholder', 'title', 'aria-label']) {
          const value = el.getAttribute(attr)
          if (!value) continue
          const hit = dict[value.trim()]
          if (hit) el.setAttribute(attr, hit)
        }
        if (el.tagName === 'OPTION') {
          const hit = dict[(el.textContent ?? '').trim()]
          if (hit) el.textContent = hit
        }
      })
    }

    apply()
    const observer = new MutationObserver(() => apply())
    observer.observe(root, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [dict, pathname])

  return null
}
