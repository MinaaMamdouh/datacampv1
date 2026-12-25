import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { deleteTrackAction, updateTrackAction } from '@/app/actions'
import { Badge, Card, PageTitle, SectionHeading } from '@/components/ui'
import { TrackForm } from '@/components/forms/TrackForm'
import { CourseForm } from '@/components/forms/CourseForm'

export default async function AdminTracksPage() {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  await requireAdmin()

  const tracks = await prisma.track.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      courses: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] },
      _count: { select: { certificates: true } },
    },
  })

  return (
    <div>
      <PageTitle
        title="المسارات والكورسات"
        subtitle="المسارات دي هي milestones التقدم: كل كورس بيتعلّم عليه شهادة، والتقدم في المسار بيتحسب من الكورسات اللي خلصتها."
        action={
          <a href={`/api/admin/export?table=track-progress`} className="btn-ghost text-xs">
            نزّل تقدم المسارات CSV
          </a>
        }
      />

      <Card className="card-pad mb-4">
        <SectionHeading title="ضيف مسار جديد" subtitle="لو حبيت تضيف مسار مش موجود في لستة DataCamp" />
        <TrackForm />
      </Card>

      <div className="space-y-3">
        {tracks.map((track) => (
          <Card key={track.id} className="card-pad">
            <form action={updateTrackAction} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={track.id} />
              <div className="min-w-[14rem] flex-1">
                <label className="label" htmlFor={`name-${track.id}`}>
                  اسم المسار
                </label>
                <input
                  id={`name-${track.id}`}
                  name="name"
                  defaultValue={track.name}
                  dir="ltr"
                  className="input text-start"
                />
              </div>
              <div className="min-w-[12rem] flex-1">
                <label className="label" htmlFor={`desc-${track.id}`}>
                  وصف بالعربي
                </label>
                <input
                  id={`desc-${track.id}`}
                  name="description"
                  defaultValue={track.descriptionAr ?? ''}
                  className="input"
                />
              </div>
              <label className="flex items-center gap-2 pb-2.5 text-sm text-ink-muted">
                <input type="checkbox" name="isActive" value="1" defaultChecked={track.isActive} className="h-4 w-4 rounded border-line bg-night" />
                ظاهر للمشاركين
              </label>
              <button type="submit" className="btn-primary mb-0.5">
                حفظ
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-dim">
              <Badge tone={track.isActive ? 'success' : 'muted'}>{track.isActive ? 'شغال' : 'مخفي'}</Badge>
              <span>{track.courses.length} كورس</span>
              <span>·</span>
              <span>{track._count.certificates} شهادة مسجلة</span>
              <span>·</span>
              <span className="track-name">{track.slug}</span>
              <form action={deleteTrackAction} className="ms-auto">
                <input type="hidden" name="id" value={track.id} />
                <button type="submit" className="rounded-lg border border-rose-500/40 px-2 py-1 text-[11px] font-bold text-rose-300 transition hover:bg-rose-500/10">
                  امسح المسار
                </button>
              </form>
            </div>

            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-semibold text-electric">
                كورسات المسار ({track.courses.length})
              </summary>
              <ul className="mt-2 space-y-1">
                {track.courses.map((course) => (
                  <li key={course.id} className="flex flex-wrap items-baseline gap-2 rounded-lg bg-night/40 px-3 py-2">
                    <span className="track-name text-xs font-semibold text-ink">{course.name}</span>
                    {course.descriptionAr ? (
                      <span className="text-[11px] text-ink-dim">{course.descriptionAr}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
              <CourseForm trackId={track.id} />
            </details>
          </Card>
        ))}
      </div>
    </div>
  )
}
