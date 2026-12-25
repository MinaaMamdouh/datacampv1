import { requireAdmin } from '@/lib/auth'
import Link from 'next/link'
import { getAdminUserRows } from '@/lib/progress'
import { setUserRoleAction, setUserStatusAction, setUserUniversityAction } from '@/app/actions'
import { ROLE_ADMIN, ROLE_LABELS, ROLE_MODERATOR, ROLE_PARTICIPANT, isAdmin } from '@/lib/roles'
import { formatDate } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { STATUS_LABELS } from '@/lib/types'
import { EGYPTIAN_UNIVERSITIES, universityLabel } from '@/lib/universities'

const STATUS_FILTERS = [
  { key: 'ALL', label: 'الكل' },
  { key: 'PENDING', label: 'مستني موافقة' },
  { key: 'APPROVED', label: 'مقبول' },
  { key: 'BLOCKED', label: 'موقوف' },
]

function statusTone(status: string): 'success' | 'warning' | 'danger' {
  if (status === 'APPROVED') return 'success'
  if (status === 'PENDING') return 'warning'
  return 'danger'
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  await requireAdmin()

  const params = await searchParams
  const q = params.q ?? ''
  const status = params.status ?? 'ALL'
  const me = await requireAdmin()
  const rows = await getAdminUserRows({ q, status })
  const adminCount = rows.filter((row) => isAdmin(row.role)).length

  // The registration picture is of the whole cohort, not of the current filter.
  const everyone = q || status !== 'ALL' ? await getAdminUserRows() : rows
  const students = everyone.filter((row) => row.role === ROLE_PARTICIPANT && row.status === 'APPROVED')
  const countBy = (label: (row: (typeof students)[number]) => string) => {
    const counts = new Map<string, number>()
    for (const row of students) {
      const key = label(row)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ar'))
  }
  const universityCounts = countBy((row) => universityLabel(row.university, row.universityOther) || 'غير محدد')
  const majorCounts = countBy((row) => row.major?.trim() || 'غير محدد')
  const namedUniversityCounts = universityCounts.filter(([name]) => name !== 'غير محدد')
  const namedMajorCounts = majorCounts.filter(([name]) => name !== 'غير محدد')

  return (
    <div>
      <PageTitle
        title="المستخدمين"
        subtitle="كل مشارك وشهاداته وبوستاته ونقاطه في جدول واحد، وتقدر تنزّل نفس البيانات CSV."
        action={
          <a
            href={`/api/admin/export?table=participants&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`}
            className="btn-ghost"
          >
            نزّل المشاركين CSV
          </a>
        }
      />

      <Card className="card-pad mb-4">
        <h2 className="font-display text-base font-bold text-ink">نظرة على التسجيل</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-line-soft bg-night/40 px-3 py-2.5">
            <p className="text-[11px] font-semibold text-ink-dim">مشاركين مقبولين</p>
            <p className="mt-0.5 font-display text-xl font-extrabold text-ink">{students.length}</p>
          </div>
          <div className="rounded-xl border border-line-soft bg-night/40 px-3 py-2.5">
            <p className="text-[11px] font-semibold text-ink-dim">جامعات مختلفة</p>
            <p className="mt-0.5 font-display text-xl font-extrabold text-ink">{namedUniversityCounts.length}</p>
          </div>
          <div className="rounded-xl border border-line-soft bg-night/40 px-3 py-2.5">
            <p className="text-[11px] font-semibold text-ink-dim">تخصصات مختلفة</p>
            <p className="mt-0.5 font-display text-xl font-extrabold text-ink">{namedMajorCounts.length}</p>
          </div>
          <div className="rounded-xl border border-line-soft bg-night/40 px-3 py-2.5">
            <p className="text-[11px] font-semibold text-ink-dim">من غير جامعة</p>
            <p className="mt-0.5 font-display text-xl font-extrabold text-ink">
              {universityCounts.find(([name]) => name === 'غير محدد')?.[1] ?? 0}
            </p>
          </div>
        </div>
        {students.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold text-ink-muted">أكبر الجامعات</p>
              <ul className="mt-1.5 max-w-xs space-y-1">
                {namedUniversityCounts.slice(0, 5).map(([name, count]) => (
                  <li key={name} className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate text-ink-muted">{name}</span>
                    <span className="font-bold text-ink">{count}</span>
                  </li>
                ))}
                {namedUniversityCounts.length === 0 ? (
                  <li className="text-xs text-ink-dim">لسه محدش كتب جامعته</li>
                ) : null}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-ink-muted">أكبر التخصصات</p>
              <ul className="mt-1.5 max-w-xs space-y-1">
                {namedMajorCounts.slice(0, 5).map(([name, count]) => (
                  <li key={name} className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate text-ink-muted">{name}</span>
                    <span className="font-bold text-ink">{count}</span>
                  </li>
                ))}
                {namedMajorCounts.length === 0 ? (
                  <li className="text-xs text-ink-dim">لسه محدش كتب تخصصه</li>
                ) : null}
              </ul>
            </div>
          </div>
        ) : null}
      </Card>

      <Card className="card-pad mb-4">
        <form action="/admin/users" className="flex flex-wrap items-end gap-2">
          <div className="min-w-[12rem] flex-1">
            <label className="label" htmlFor="q">
              دوّر
            </label>
            <input id="q" name="q" defaultValue={q} className="input" placeholder="اسم أو إيميل أو سلاج LinkedIn" />
          </div>
          <div>
            <label className="label" htmlFor="status">
              الحالة
            </label>
            <select id="status" name="status" defaultValue={status} className="input">
              {STATUS_FILTERS.map((filter) => (
                <option key={filter.key} value={filter.key}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">
            فلتر
          </button>
          {q || status !== 'ALL' ? (
            <Link href="/admin/users" className="btn-ghost">
              صفّي الفلتر
            </Link>
          ) : null}
        </form>
      </Card>

      {rows.length === 0 ? (
        <EmptyState
          pose={<Zono pose="mapAhead" className="h-32" />}
          title="مفيش نتايج"
          body="جرّب تدوّر باسم تاني أو تشيل الفلتر."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-start text-sm">
            <thead className="bg-panel-soft text-xs text-ink-muted">
              <tr>
                <th className="px-3 py-3 text-start font-semibold">المشارك</th>
                <th className="px-3 py-3 text-start font-semibold">LinkedIn</th>
                <th className="px-3 py-3 text-start font-semibold">الجامعة</th>
                <th className="px-3 py-3 text-start font-semibold">الحالة</th>
                <th className="px-3 py-3 text-start font-semibold">الدور</th>
                <th className="px-3 py-3 text-start font-semibold">شهادات</th>
                <th className="px-3 py-3 text-start font-semibold">بوستات</th>
                <th className="px-3 py-3 text-start font-semibold">مساعدات</th>
                <th className="px-3 py-3 text-start font-semibold">نقاط</th>
                <th className="px-3 py-3 text-start font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="px-3 py-3">
                    <p className="font-bold text-ink">{row.name}</p>
                    <p dir="ltr" className="text-start text-xs text-ink-dim">
                      {row.email}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-dim">اتسجل {formatDate(row.createdAt)}</p>
                  </td>
                  <td className="px-3 py-3">
                    {row.linkedinUrl ? (
                      <a href={row.linkedinUrl} target="_blank" rel="noreferrer noopener" dir="ltr" className="text-xs font-semibold text-electric hover:underline">
                        {row.linkedinUrl.replace('https://www.linkedin.com/in/', '/in/')}
                      </a>
                    ) : (
                      <span className="text-xs text-ink-dim">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-xs font-semibold text-ink">
                      {universityLabel(row.university, row.universityOther) || 'غير محدد'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-dim">{row.major || 'التخصص غير محدد'}</p>
                    <details className="mt-1">
                      <summary className="cursor-pointer text-[11px] font-bold text-electric">تعديل</summary>
                      <form action={setUserUniversityAction} className="mt-2 w-60 space-y-1.5">
                        <input type="hidden" name="userId" value={row.id} />
                        <select name="university" defaultValue={row.university ?? ''} className="input text-xs">
                          <option value="">غير محدد</option>
                          {EGYPTIAN_UNIVERSITIES.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                        <input
                          name="universityOther"
                          defaultValue={row.universityOther ?? ''}
                          className="input text-xs"
                          placeholder="اسم الجامعة لو أخرى"
                        />
                        <input name="major" defaultValue={row.major ?? ''} className="input text-xs" placeholder="التخصص" />
                        <button type="submit" className="btn-ghost w-full text-xs">
                          احفظ
                        </button>
                      </form>
                    </details>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={statusTone(row.status)}>{STATUS_LABELS[row.status] ?? row.status}</Badge>
                    {row.flaggedPosts > 0 ? (
                      <div className="mt-1">
                        <Badge tone="warning">{row.flaggedPosts} بوست للمراجعة</Badge>
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">
                    {isAdmin(row.role) ? (
                      <div className="flex flex-wrap items-center gap-1">
                        <Badge tone="electric">{ROLE_LABELS.ADMIN}</Badge>
                        {row.id === me.id ? (
                          <span className="text-[11px] text-ink-dim">حسابك</span>
                        ) : adminCount > 1 ? (
                          <form action={setUserRoleAction}>
                            <input type="hidden" name="userId" value={row.id} />
                            <input type="hidden" name="role" value={ROLE_PARTICIPANT} />
                            <button
                              type="submit"
                              className="rounded-lg border border-line px-2 py-1 text-[11px] font-bold text-ink-muted transition hover:bg-panel-hover"
                            >
                              إزالة الدور
                            </button>
                          </form>
                        ) : (
                          <span className="text-[11px] text-ink-dim">الأدمن الأخير</span>
                        )}
                      </div>
                    ) : row.role === ROLE_MODERATOR ? (
                      <div className="flex flex-wrap items-center gap-1">
                        <Badge tone="warning">{ROLE_LABELS.MODERATOR}</Badge>
                        <form action={setUserRoleAction}>
                          <input type="hidden" name="userId" value={row.id} />
                          <input type="hidden" name="role" value={ROLE_PARTICIPANT} />
                          <button
                            type="submit"
                            className="rounded-lg border border-line px-2 py-1 text-[11px] font-bold text-ink-muted transition hover:bg-panel-hover"
                          >
                            إزالة الدور
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        <form action={setUserRoleAction}>
                          <input type="hidden" name="userId" value={row.id} />
                          <input type="hidden" name="role" value={ROLE_MODERATOR} />
                          <button
                            type="submit"
                            disabled={row.status !== 'APPROVED'}
                            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-bold text-amber-300 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            ترقية لموديريتور
                          </button>
                        </form>
                        <form action={setUserRoleAction}>
                          <input type="hidden" name="userId" value={row.id} />
                          <input type="hidden" name="role" value={ROLE_ADMIN} />
                          <button
                            type="submit"
                            disabled={row.status !== 'APPROVED'}
                            className="rounded-lg border border-electric/40 bg-electric/10 px-2 py-1 text-[11px] font-bold text-electric transition hover:bg-electric/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            ترقية لأدمن
                          </button>
                        </form>
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 text-ink-muted">{row.certificateCount}</td>
                  <td className="px-3 py-3 text-ink-muted">{row.postCount}</td>
                  <td className="px-3 py-3 text-ink-muted">{row.helpCount}</td>
                  <td className="px-3 py-3">
                    <p className="font-bold text-ember">{row.totalPoints}</p>
                    <p className="text-[11px] text-ink-dim">
                      {row.certificatePoints} + {row.helpPoints}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {row.status !== 'APPROVED' ? (
                        <form action={setUserStatusAction}>
                          <input type="hidden" name="userId" value={row.id} />
                          <input type="hidden" name="status" value="APPROVED" />
                          <button type="submit" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500/20">
                            موافقة
                          </button>
                        </form>
                      ) : null}
                      {row.status !== 'BLOCKED' ? (
                        <form action={setUserStatusAction}>
                          <input type="hidden" name="userId" value={row.id} />
                          <input type="hidden" name="status" value="BLOCKED" />
                          <button type="submit" className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[11px] font-bold text-rose-300 transition hover:bg-rose-500/20">
                            إيقاف
                          </button>
                        </form>
                      ) : null}
                      {row.status === 'BLOCKED' ? (
                        <form action={setUserStatusAction}>
                          <input type="hidden" name="userId" value={row.id} />
                          <input type="hidden" name="status" value="PENDING" />
                          <button type="submit" className="rounded-lg border border-line px-2 py-1 text-[11px] font-bold text-ink-muted transition hover:bg-panel-hover">
                            رجّعه للانتظار
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
