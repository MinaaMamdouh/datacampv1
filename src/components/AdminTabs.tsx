'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { isAdmin } from '@/lib/roles'

// adminOnly tabs are the ones a moderator never sees: join requests, people,
// the full certificate table, help points, tracks, communities and settings.
// Hiding them here is only the surface; each of those pages checks the role
// again on the server before it reads anything.
const TABS = [
  { href: '/admin', label: 'نظرة عامة' },
  { href: '/admin/requests', label: 'طلبات الانضمام', adminOnly: true },
  { href: '/admin/users', label: 'المستخدمين', adminOnly: true },
  { href: '/admin/verification', label: 'التحقق من الشهادات' },
  { href: '/admin/recognition', label: 'شهادات التقدير' },
  { href: '/admin/certificates', label: 'الشهادات', adminOnly: true },
  { href: '/admin/posts', label: 'البوستات' },
  { href: '/admin/help', label: 'المساعدات', adminOnly: true },
  { href: '/admin/contributions', label: 'ساعد غيرك' },
  { href: '/admin/feedback', label: 'الآراء', adminOnly: true },
  { href: '/admin/tracks', label: 'المسارات', adminOnly: true },
  { href: '/admin/communities', label: 'المجتمعات', adminOnly: true },
  { href: '/admin/settings', label: 'الإعدادات', adminOnly: true },
]

export function AdminTabs({ role }: { role: string }) {
  const pathname = usePathname()
  const tabs = TABS.filter((tab) => !tab.adminOnly || isAdmin(role))
  return (
    <div className="mb-6 flex flex-wrap gap-1 rounded-xl border border-line bg-panel/60 p-1">
      {tabs.map((tab) => {
        const active = tab.href === '/admin' ? pathname === '/admin' : pathname.startsWith(tab.href)
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              active ? 'bg-electric text-white shadow-lg shadow-electric/25' : 'text-ink-muted hover:bg-panel-soft hover:text-ink'
            }`}
          >
            {tab.label}
          </Link>
        )
      })}
    </div>
  )
}
