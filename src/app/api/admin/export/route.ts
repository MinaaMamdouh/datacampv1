import { getCurrentUser } from '@/lib/auth'
import { EXPORT_TABLES, buildExport, isExportTable } from '@/lib/admin-export'
import { csvResponse } from '@/lib/csv'

// Admin CSV export: /api/admin/export?table=participants&q=...&status=...
//
// The session is checked here, not just on the page that links to it, and the
// role has to be ADMIN. The filters in the query string are the same ones the
// admin page is showing, so the file matches the screen.
export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response('لازم تدخل الأول', { status: 401 })
  if (user.role !== 'ADMIN') return new Response('مش مسموح', { status: 403 })

  const url = new URL(request.url)
  const table = url.searchParams.get('table')
  if (!isExportTable(table)) {
    return new Response(`حدد الجدول: ${EXPORT_TABLES.join(', ')}`, { status: 400 })
  }

  const { filename, csv } = await buildExport(table, {
    q: url.searchParams.get('q') ?? undefined,
    status: url.searchParams.get('status') ?? undefined,
  })

  return csvResponse(csv, filename)
}
