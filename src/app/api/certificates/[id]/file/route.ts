import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { readStoredFile } from '@/lib/storage'
import { canModerate } from '@/lib/roles'

// The only way to read a certificate file.
//
// The session is resolved first, then the row, then the owner-or-admin check,
// so a stranger with the link gets nothing. The file folder is never served as
// a static path: there is no public URL for it anywhere in the app.
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const user = await getCurrentUser()
  if (!user) return new Response('لازم تدخل الأول', { status: 401 })

  const certificate = await prisma.certificate.findUnique({ where: { id } })
  if (!certificate) return new Response('الشهادة مش موجودة', { status: 404 })
  // The owner, or a reviewer: an admin or a moderator has to open the file to
  // decide on the certificate, and that is the only reason they get it.
  if (certificate.userId !== user.id && !canModerate(user.role)) {
    return new Response('مش مسموح', { status: 403 })
  }
  if (!certificate.storedName) return new Response('الشهادة دي من غير ملف', { status: 404 })

  try {
    const bytes = await readStoredFile(certificate.storedName)
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': certificate.mimeType,
        'Content-Length': String(bytes.length),
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(certificate.fileName)}`,
        'Cache-Control': 'private, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new Response('ملف الشهادة مش موجود على السيرفر', { status: 404 })
  }
}
