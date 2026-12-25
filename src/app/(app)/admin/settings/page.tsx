import { requireAdmin } from '@/lib/auth'
import { getSettings } from '@/lib/progress'
import { certificateStorageSummary } from '@/lib/storage'
import { Card, PageTitle, SectionHeading } from '@/components/ui'
import { SettingsForm } from '@/components/forms/SettingsForm'

export default async function AdminSettingsPage() {
  // Admin only: this screen reads emails, join requests, settings or the CSV exports.
  await requireAdmin()

  const settings = await getSettings()
  const storage = await certificateStorageSummary()
  const sizeLabel =
    storage.bytes < 1024 * 1024
      ? `${Math.round(storage.bytes / 1024)} كيلو`
      : `${(storage.bytes / 1024 / 1024).toFixed(1)} ميجا`

  return (
    <div>
      <PageTitle title="الإعدادات" subtitle="قيم النقاط اللي بيتحسب منها ترتيب الدفعة." />

      <Card className="card-pad max-w-2xl">
        <SectionHeading title="النقاط والهدف" />
        <SettingsForm
          certificatePoints={settings.certificatePoints}
          helpPoints={settings.helpPoints}
          certificatesGoal={settings.certificatesGoal}
        />
      </Card>

      <Card className="card-pad mt-4 max-w-2xl">
        <SectionHeading title="البيانات بتتخزن فين" />
        <ul className="space-y-2 text-sm leading-relaxed text-ink-muted">
          <li>
            قاعدة البيانات: SQLite في الملف{' '}
            <code dir="ltr" className="rounded bg-night px-1.5 py-0.5 text-xs text-ice">prisma/dev.db</code> محليًا، وPostgres لما ننشر.
          </li>
          {storage.kind === 'blob' ? (
            <li>
              ملفات الشهادات في مخزن{' '}
              <code dir="ltr" className="rounded bg-night px-1.5 py-0.5 text-xs text-ice">{storage.dir}</code>{' '}
              خاص، ومفيش أي لينك عام لأي ملف. القراءة بتمر من راوت محمي بس.
            </li>
          ) : (
            <li>
              ملفات الشهادات على السيرفر في مجلد{' '}
              <code dir="ltr" className="rounded bg-night px-1.5 py-0.5 text-xs text-ice">{storage.dir}</code>{' '}
              برّه مجلد الكود، فإعادة النشر مش بتلمسها. عدد الملفات اللي فيه: {storage.files} ({sizeLabel}).
            </li>
          )}
          <li>الملف مش بيتفتح غير لصاحبه أو للأدمن، ومفيش أي لينك عام ليه.</li>
          <li>
            نسخة احتياطية بأمر واحد:{' '}
            <code dir="ltr" className="rounded bg-night px-1.5 py-0.5 text-xs text-ice">npm run certificates:backup</code>
          </li>
          <li>
            تشوف كل الجداول بالأمر <code dir="ltr" className="rounded bg-night px-1.5 py-0.5 text-xs text-ice">npx prisma studio</code>.
          </li>
        </ul>
      </Card>
    </div>
  )
}
