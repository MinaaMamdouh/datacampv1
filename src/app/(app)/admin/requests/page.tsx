import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { approveRequestAction, rejectRequestAction } from '@/app/actions'
import { formatDate, timeAgo } from '@/lib/format'
import { Badge, Card, EmptyState, PageTitle, SectionHeading } from '@/components/ui'
import { Zono } from '@/components/Zono'
import { GOAL_LABELS, LEVEL_LABELS, REQUEST_STATUS_LABELS } from '@/lib/types'
import { universityLabel } from '@/lib/universities'

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ blocked?: string }>
}) {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  const me = await requireAdmin()
  const params = await searchParams

  const requests = await prisma.joinRequest.findMany({ orderBy: [{ createdAt: 'desc' }] })

  const pending = requests.filter((request) => request.status === 'PENDING')
  const reviewed = requests.filter((request) => request.status !== 'PENDING')

  // Which code each pending request came in on, and whose code it is. A request
  // that carries the signed-in admin's own code cannot be approved by them:
  // another admin has to do it, and the row says so instead of failing quietly.
  const codes = await prisma.referralCode.findMany({
    where: { code: { in: pending.map((request) => request.referralCode).filter((code): code is string => !!code) } },
    select: { code: true, userId: true, user: { select: { id: true, name: true, role: true } } },
  })
  const codeOwners = new Map(codes.map((row) => [row.code, row.user]))

  return (
    <div>
      <PageTitle
        title="طلبات الانضمام"
        subtitle="كل طلب ببياناته ولينك LinkedIn بتاعه، عشان تتأكد إن الشخص ده جاله access منك قبل ما تقبله."
      />

      {params.blocked === 'self-referral' ? (
        <p className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-sm font-semibold text-amber-200">
          الطلب ده جاي بكود الريفيرال بتاعك انت، فمش هتقدر تقبله. لازم أدمن تاني يراجعه ويقبله.
        </p>
      ) : null}

      {pending.length === 0 ? (
        <EmptyState
          pose={<Zono pose="laughing" className="h-32" />}
          title="مفيش طلبات مستنية"
          body="كل الطلبات اتراجعت. أول ما حد يبعت طلب جديد هتلاقيه هنا."
        />
      ) : (
        <div className="space-y-3">
          {pending.map((request) => (
            <Card key={request.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-ink">{request.name}</h2>
                    <Badge tone="warning">تحت المراجعة</Badge>
                  </div>
                  <p dir="ltr" className="mt-1 text-start text-sm text-ink-muted">
                    {request.email}
                  </p>
                  <a
                    href={request.linkedinUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    dir="ltr"
                    className="mt-1 block text-start text-sm font-semibold text-electric hover:underline"
                  >
                    {request.linkedinUrl} ↗
                  </a>
                  <p className="mt-1.5 text-xs text-ink-dim">
                    المسار: <span className="track-name text-ink-muted">{request.trackName ?? 'لسه مش محدد'}</span> · الطلب{' '}
                    {timeAgo(request.createdAt)} ({formatDate(request.createdAt)})
                  </p>
                  <p className="mt-1 text-xs text-ink-dim">
                    الجامعة:{' '}
                    <span className="text-ink-muted">
                      {universityLabel(request.university, request.universityOther) || 'غير محدد'}
                    </span>{' '}
                    · التخصص: <span className="text-ink-muted">{request.major || 'غير محدد'}</span>
                  </p>
                  {request.referralCode ? (
                    codeOwners.get(request.referralCode)?.id === me.id ? (
                      <p className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200">
                        جاي بكودك انت ({request.referralCode}). مش هتقدر تقبله، محتاج أدمن تاني.
                      </p>
                    ) : codeOwners.get(request.referralCode)?.role === 'MODERATOR' ? (
                      <p className="mt-2 rounded-lg border border-line bg-night/40 px-2.5 py-1.5 text-xs font-semibold text-ink-muted">
                        جاي بكود موديريتور ({codeOwners.get(request.referralCode)?.name}) — الموديريتور مش هو اللي يقبله.
                      </p>
                    ) : null
                  ) : null}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {request.level ? <Badge tone="electric">{LEVEL_LABELS[request.level]}</Badge> : null}
                {request.goal ? <Badge tone="ember">{GOAL_LABELS[request.goal]}</Badge> : null}
                {request.skills
                  ? (JSON.parse(request.skills) as string[]).map((skill) => (
                      <span key={skill} className="rounded-full border border-line bg-night/50 px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                        {skill}
                      </span>
                    ))
                  : null}
              </div>

              {request.note ? (
                <blockquote className="mt-3 rounded-xl border-s-2 border-ember/60 bg-night/40 px-4 py-3 text-sm leading-relaxed text-ink-muted">
                  {request.note}
                </blockquote>
              ) : null}

              <form action={approveRequestAction} className="mt-4 space-y-2">
                <input type="hidden" name="id" value={request.id} />
                <input name="adminNote" className="input" placeholder="ملاحظة للأدمن (بتظهر للمتقدم) — اختياري" />
                <div className="flex flex-wrap gap-2">
                  {request.referralCode && codeOwners.get(request.referralCode)?.id === me.id ? (
                    <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm font-bold text-amber-200">
                      محتاج أدمن تاني
                    </span>
                  ) : (
                    <button type="submit" className="btn-primary">
                      قبول وفتح الحساب
                    </button>
                  )}
                  <button type="submit" formAction={rejectRequestAction} className="btn-ghost border-rose-500/40 text-rose-300 hover:bg-rose-500/10">
                    رفض
                  </button>
                </div>
              </form>
            </Card>
          ))}
        </div>
      )}

      {reviewed.length > 0 ? (
        <div className="mt-8">
          <SectionHeading title="طلبات اتراجعت" subtitle="اللي اتقبلت أو اترفضت قبل كده" />
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-start text-sm">
              <thead className="bg-panel-soft text-xs text-ink-muted">
                <tr>
                  <th className="px-3 py-3 text-start font-semibold">الاسم</th>
                  <th className="px-3 py-3 text-start font-semibold">الإيميل</th>
                  <th className="px-3 py-3 text-start font-semibold">المسار</th>
                  <th className="px-3 py-3 text-start font-semibold">الحالة</th>
                  <th className="px-3 py-3 text-start font-semibold">ملاحظة</th>
                  <th className="px-3 py-3 text-start font-semibold">تاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {reviewed.map((request) => (
                  <tr key={request.id}>
                    <td className="px-3 py-2.5 font-semibold text-ink">{request.name}</td>
                    <td dir="ltr" className="px-3 py-2.5 text-start text-xs text-ink-muted">
                      {request.email}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-ink-muted">{request.trackName ?? '—'}</td>
                    <td className="px-3 py-2.5">
                      <Badge tone={request.status === 'APPROVED' ? 'success' : 'danger'}>
                        {REQUEST_STATUS_LABELS[request.status] ?? request.status}
                      </Badge>
                    </td>
                    <td className="max-w-[16rem] px-3 py-2.5 text-xs text-ink-dim">{request.adminNote ?? '—'}</td>
                    <td className="px-3 py-2.5 text-xs text-ink-dim">
                      {request.reviewedAt ? formatDate(request.reviewedAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
