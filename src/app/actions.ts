'use server'

import crypto from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { ROLE_ADMIN, ROLE_MODERATOR, ROLE_PARTICIPANT } from '@/lib/roles'
import { ensureBootstrapAdmin } from '@/lib/bootstrap'
import { LOCALE_COOKIE, translator, type Locale } from '@/lib/i18n'
import { checkDataCampCertificate } from '@/lib/datacamp'
import { awardTrackCompletion, generateWeeklyRecognition } from '@/lib/recognition'
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  requireAdmin,
  requireModerator,
  requireApprovedUser,
  verifyPassword,
} from '@/lib/auth'
import { getSettings, saveSettings } from '@/lib/progress'
import { compareSlugs, normalizePostUrl, normalizeProfileUrl } from '@/lib/linkedin'
import { saveCertificateFile } from '@/lib/storage'
import { EGYPTIAN_UNIVERSITIES, OTHER_UNIVERSITY } from '@/lib/universities'
import { isLatinName, NAME_LATIN_AR } from '@/lib/names'
import { attributeSignup, awardReferralForFirstCourse, communityReferralCode, resolveCode, userReferralCode } from '@/lib/referrals'
import { REQUEST_COOKIE, type FormState } from '@/lib/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim()
}

function int(formData: FormData, key: string): number {
  const value = Number(str(formData, key))
  return Number.isFinite(value) ? Math.round(value) : 0
}

/* ----------------------------- auth ----------------------------- */

export async function joinRequestAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = str(formData, 'name')
  const email = str(formData, 'email').toLowerCase()
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  const linkedinRaw = str(formData, 'linkedin')
  const trackId = str(formData, 'trackId')
  const note = str(formData, 'note')
  const university = str(formData, 'university')
  const universityOther = str(formData, 'universityOther')
  const major = str(formData, 'major')
  const level = str(formData, 'level')
  const gender = str(formData, 'gender') === 'F' ? 'F' : 'M'
  const goal = str(formData, 'goal')
  const skills = formData
    .getAll('skills')
    .map((value) => String(value).trim())
    .filter(Boolean)

  if (name.length < 3) return { error: 'اكتب اسمك بالكامل.' }
  if (!isLatinName(name)) return { error: NAME_LATIN_AR }
  if (!EMAIL_RE.test(email)) return { error: 'الإيميل ده مش مظبوط.' }
  if (password.length < 8) return { error: 'الباسورد لازم يكون 8 حروف أو أرقام على الأقل.' }
  if (password !== confirm) return { error: 'الباسوردين مش زي بعض.' }

  if (!['JUNIOR', 'MID', 'SENIOR'].includes(level)) return { error: 'اختار مستواك.' }
  if (!['INTERNSHIP', 'FULL_TIME', 'PART_TIME'].includes(goal)) {
    return { error: 'اختار انت بتدوّر على إيه.' }
  }
  if (skills.length === 0) return { error: 'اختار مهارة واحدة على الأقل.' }

  // University and major: the list is fixed, and "أخرى" carries what they typed.
  if (!EGYPTIAN_UNIVERSITIES.includes(university)) return { error: 'اختار جامعتك من اللستة.' }
  if (university === OTHER_UNIVERSITY && universityOther.length < 3) {
    return { error: 'اكتب اسم جامعتك.' }
  }
  if (major.length < 2) return { error: 'اكتب تخصصك.' }

  const linkedin = normalizeProfileUrl(linkedinRaw)
  if (!linkedin.ok) return { error: linkedin.error }

  let trackName: string | null = null
  if (trackId) {
    const track = await prisma.track.findUnique({ where: { id: trackId } })
    if (!track) return { error: 'اختار مسار من اللستة.' }
    trackName = track.name
  }

  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) return { error: 'الإيميل ده عنده حساب بالفعل. جرّب تدخل بيه.' }

  const existingRequest = await prisma.joinRequest.findUnique({ where: { email } })
  if (existingRequest?.status === 'APPROVED') {
    return { error: 'طلبك اتقبل قبل كده. جرّب تدخل بحسابك.' }
  }

  // The referral code rides in the form, or in the cookie the /r/<code> link set.
  const referralCode = str(formData, 'ref') || (await cookies()).get('tz_ref')?.value || null

  const passwordHash = await hashPassword(password)
  const payload = {
    name,
    email,
    passwordHash,
    linkedinUrl: linkedin.value.url,
    linkedinSlug: linkedin.value.slug,
    trackId: trackId || null,
    trackName,
    level,
    gender,
    goal,
    skills: JSON.stringify(skills),
    note: note || null,
    university,
    universityOther: university === OTHER_UNIVERSITY ? universityOther : null,
    major,
    status: 'PENDING',
    adminNote: null,
    reviewedAt: null,
    referralCode,
  }

  const request = existingRequest
    ? await prisma.joinRequest.update({ where: { email }, data: payload })
    : await prisma.joinRequest.create({ data: payload })

  const jar = await cookies()
  if (referralCode) {
    jar.set('tz_ref', referralCode, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      secure: process.env.COOKIE_SECURE === '1' || (process.env.NODE_ENV === 'production' && !!process.env.VERCEL),
    })
  }
  jar.set(REQUEST_COOKIE, request.id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.COOKIE_SECURE === '1' || (process.env.NODE_ENV === 'production' && !!process.env.VERCEL),
    expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
  })

  revalidatePath('/admin/requests')
  revalidatePath('/admin')
  redirect('/request-status')
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // Same guard as the sign-in page, for a host that never ran instrumentation.
  await ensureBootstrapAdmin()
  const email = str(formData, 'email').toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) return { error: 'اكتب الإيميل والباسورد.' }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    const request = await prisma.joinRequest.findUnique({ where: { email } })
    if (request && (await verifyPassword(password, request.passwordHash))) {
      if (request.status === 'PENDING') {
        return { error: 'طلبك لسه تحت المراجعة. هنبلغك أول ما يتقبل.' }
      }
      if (request.status === 'REJECTED') {
        return { error: 'طلب الانضمام بتاعك ماتقبلش. كلّم الأدمن لو في حاجة.' }
      }
    }
    return { error: 'الإيميل أو الباسورد غلط.' }
  }

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) return { error: 'الإيميل أو الباسورد غلط.' }

  if (user.status === 'BLOCKED') {
    return { error: 'حسابك موقوف دلوقتي. كلّم الأدمن.' }
  }

  await createSession(user.id)

  if (user.role === 'ADMIN') redirect('/admin')
  if (user.status === 'APPROVED') redirect('/dashboard')
  redirect('/pending')
}

export async function logoutAction(): Promise<void> {
  await destroySession()
  redirect('/login')
}

/* -------------------------- participant -------------------------- */

export async function uploadCertificateAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireApprovedUser()
  if (user.role === 'ADMIN') return { error: 'الأدمن ميرفعش شهادات.' }

  const title = str(formData, 'title')
  const code = str(formData, 'code')
  const issuedAtRaw = str(formData, 'issuedAt')
  const trackId = str(formData, 'trackId')
  const courseId = str(formData, 'courseId')

  if (title.length < 3) return { error: 'اكتب عنوان الشهادة.' }
  if (code.length < 4) return { error: 'اكتب كود الشهادة اللي مطبوع عليها.' }

  const issuedAt = new Date(issuedAtRaw)
  if (!issuedAtRaw || Number.isNaN(issuedAt.getTime())) return { error: 'اختار تاريخ الشهادة.' }
  if (issuedAt.getTime() > Date.now()) return { error: 'التاريخ مش ممكن يكون في المستقبل.' }

  if (trackId) {
    const track = await prisma.track.findUnique({ where: { id: trackId } })
    if (!track || !track.isActive) return { error: 'المسار اللي اخترته مش موجود.' }
  }

  if (courseId) {
    const course = await prisma.course.findUnique({ where: { id: courseId } })
    if (!course || course.trackId !== trackId) return { error: 'الكورس ده مش تابع للمسار اللي اخترته.' }
  }

  const file = formData.get('file')
  if (!(file instanceof File)) return { error: 'اختار ملف الشهادة الأول.' }

  const saved = await saveCertificateFile(file)
  if (!saved.ok) return { error: saved.error }

  const settings = await getSettings()

  const [trackRecord, courseRecord] = await Promise.all([
    trackId ? prisma.track.findUnique({ where: { id: trackId }, select: { name: true } }) : null,
    courseId ? prisma.course.findUnique({ where: { id: courseId }, select: { name: true } }) : null,
  ])

  // Server-side check. Today it reports "unsupported" and the certificate waits
  // in the admin queue with its code; the student is never blocked.
  const check = await checkDataCampCertificate({
    code,
    studentName: user.name,
    courseName: courseRecord?.name ?? title,
    trackName: trackRecord?.name ?? null,
  })

  const certificate = await prisma.certificate.create({
    data: {
      userId: user.id,
      trackId: trackId || null,
      courseId: courseId || null,
      title,
      issuedAt,
      fileName: saved.value.fileName,
      storedName: saved.value.storedName,
      mimeType: saved.value.mimeType,
      sizeBytes: saved.value.sizeBytes,
      points: settings.certificatePoints,
      source: 'DATACAMP',
      kind: 'COURSE',
      code,
      verification: check.state === 'verified' ? 'VERIFIED' : 'PENDING',
      verifiedAt: check.state === 'verified' ? new Date() : null,
      reviewNote: check.state === 'verified' ? null : check.reason ?? null,
    },
  })

  if (certificate.verification === 'VERIFIED') {
    await awardReferralForFirstCourse(user.id, certificate.id)
  }

  revalidatePath('/dashboard')
  revalidatePath('/certificates')
  revalidatePath('/leaderboard')
  redirect(`/dashboard?new=${certificate.id}`)
}

export async function createPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireApprovedUser()
  const raw = str(formData, 'url')

  if (!raw) return { error: 'الصق لينك البوست.' }

  const normalized = normalizePostUrl(raw)
  if (!normalized.ok) return { error: normalized.error }

  const duplicate = await prisma.post.findFirst({
    where: { userId: user.id, url: normalized.value.url },
  })
  if (duplicate) return { error: 'البوست ده متسجل عندك قبل كده.' }

  const comparison = compareSlugs(user.linkedinSlug, normalized.value.slug)
  const reviewReason =
    comparison === 'mismatch' ? 'SLUG_MISMATCH' : comparison === 'unknown' ? 'SLUG_UNVERIFIABLE' : null

  await prisma.post.create({
    data: {
      userId: user.id,
      url: normalized.value.url,
      slug: normalized.value.slug,
      needsReview: reviewReason !== null,
      reviewReason,
    },
  })

  revalidatePath('/posts')
  revalidatePath('/dashboard')
  revalidatePath('/admin/posts')

  return {
    success:
      reviewReason === null
        ? 'البوست اتسجل ✅'
        : 'البوست اتسجل، بس محتاج مراجعة من الأدمن عشان اللينك مش متأكدين إنه من حسابك.',
  }
}

export async function addHelpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireApprovedUser()
  const helpedName = str(formData, 'helpedName')
  const description = str(formData, 'description')

  if (description.length < 10) return { error: 'اكتب ساعدته في إيه بالتفصيل (10 حروف على الأقل).' }

  const settings = await getSettings()

  await prisma.helpEntry.create({
    data: {
      userId: user.id,
      helpedName: helpedName || null,
      description,
      points: settings.helpPoints,
    },
  })

  revalidatePath('/help')
  revalidatePath('/dashboard')
  revalidatePath('/leaderboard')

  return { success: `المساعدة اتسجلت، خدت ${settings.helpPoints} نقطة 👏` }
}

/* ---------------------- ساعد غيرك (contributions) ---------------------- */

export async function addContributionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireApprovedUser()
  const rawKind = str(formData, 'kind')
  const kind = rawKind === 'VIDEO' || rawKind === 'LINK' ? rawKind : 'TEXT'
  const title = str(formData, 'title')
  const description = str(formData, 'description')
  const content = str(formData, 'content')
  const displayName = str(formData, 'displayName')

  if (title.length < 3) return { error: 'اكتب عنوان قصير للمساهمة.' }
  if (description.length < 10) return { error: 'قولنا في سطرين المساهمة بتفيد في إيه (10 حروف على الأقل).' }
  if (content.length < 3) return { error: kind === 'TEXT' ? 'اكتب المحتوى اللي عايز تشاركه.' : 'حط اللينك.' }
  if (kind !== 'TEXT' && !/^https?:\/\//i.test(content)) return { error: 'اللينك لازم يبدأ بـ https://' }

  await prisma.contribution.create({
    data: {
      userId: user.id,
      kind,
      title,
      description,
      content,
      displayName: displayName || null,
      status: 'PENDING',
    },
  })

  revalidatePath('/dashboard')
  return { success: 'وصلت، والأدمن هيراجعها قبل ما تظهر للدفعة كلها.' }
}

/**
 * Approve or reject one contribution. Points are written only when a row moves
 * out of PENDING, and the update is keyed on that status, so approving the same
 * row twice (a double click, or a re-approval after a rejection) can never pay
 * twice.
 */
export async function reviewContributionAction(formData: FormData): Promise<void> {
  // Moderation: an admin or a moderator may decide a contribution.
  await requireModerator()
  const id = str(formData, 'id')
  const decision = str(formData, 'decision')
  const note = str(formData, 'note')
  if (!id) return

  if (decision === 'reject') {
    await prisma.contribution.updateMany({
      where: { id, status: 'PENDING' },
      data: {
        status: 'REJECTED',
        points: 0,
        reviewNote: note || 'مش واضحة إنها هتفيد الدفعة.',
        reviewedAt: new Date(),
      },
    })
  } else {
    const settings = await getSettings()
    await prisma.contribution.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'APPROVED', points: settings.helpPoints, reviewNote: null, reviewedAt: new Date() },
    })
  }

  revalidatePath('/admin/contributions')
  revalidatePath('/dashboard')
  revalidatePath('/leaderboard')
  revalidatePath('/profile')
}

/* ------------------------- join requests (admin) ------------------------- */

export async function approveRequestAction(formData: FormData): Promise<void> {
  const actor = await requireAdmin()

  const id = str(formData, 'id')
  const adminNote = str(formData, 'adminNote')
  const request = await prisma.joinRequest.findUnique({ where: { id } })
  if (!request || request.status !== 'PENDING') return

  // Nobody approves a request that carries their own referral code: that would
  // let a reviewer pay themselves. The check is here, on the server, so a
  // hidden button is not the protection. Another admin has to handle it.
  if (request.referralCode) {
    const code = await resolveCode(request.referralCode)
    if (code?.userId && code.userId === actor.id) {
      // Nothing happens to the request. The row already says why, and the
      // approve button is not rendered for this reviewer.
      revalidatePath('/admin/requests')
      return
    }
  }

  const existing = await prisma.user.findUnique({ where: { email: request.email } })

  let userId: string
  if (existing) {
    // Approving unlocks an account that already exists with this email.
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        status: 'APPROVED',
        name: request.name,
        linkedinUrl: request.linkedinUrl,
        linkedinSlug: request.linkedinSlug,
        university: request.university,
        universityOther: request.universityOther,
        major: request.major,
      },
    })
    userId = existing.id
  } else {
    // Approving creates the account from the request details.
    const user = await prisma.user.create({
      data: {
        name: request.name,
        email: request.email,
        passwordHash: request.passwordHash,
        role: 'PARTICIPANT',
        status: 'APPROVED',
        linkedinUrl: request.linkedinUrl,
        linkedinSlug: request.linkedinSlug,
        university: request.university,
        universityOther: request.universityOther,
        major: request.major,
      },
    })
    userId = user.id
  }

  // Every account gets its personal referral code the moment it exists, so
  // nothing depends on the student opening the profile first.
  if (userId) await userReferralCode(userId)

  // The account exists now: this is the one place the attribution is written.
  if (request.referralCode) {
    await attributeSignup({ code: request.referralCode, referredUserId: userId, email: request.email })
  }

  await prisma.joinRequest.update({
    where: { id },
    data: { status: 'APPROVED', adminNote: adminNote || null, userId, reviewedAt: new Date() },
  })

  revalidatePath('/admin/requests')
  revalidatePath('/admin')
  revalidatePath('/admin/users')
}

export async function rejectRequestAction(formData: FormData): Promise<void> {
  await requireAdmin()

  const id = str(formData, 'id')
  const adminNote = str(formData, 'adminNote')
  const request = await prisma.joinRequest.findUnique({ where: { id } })
  if (!request || request.status !== 'PENDING') return

  await prisma.joinRequest.update({
    where: { id },
    data: { status: 'REJECTED', adminNote: adminNote || null, reviewedAt: new Date() },
  })

  revalidatePath('/admin/requests')
  revalidatePath('/admin')
}

/* ----------------------------- admin ----------------------------- */

/**
 * Fills in a person's university and major from the people table.
 *
 * Accounts that came in before the join form asked have neither, and nothing
 * is invented for them: they stay "غير محدد" until an admin picks one here.
 */
export async function setUserUniversityAction(formData: FormData): Promise<void> {
  await requireAdmin()

  const userId = str(formData, 'userId')
  const university = str(formData, 'university')
  const universityOther = str(formData, 'universityOther')
  const major = str(formData, 'major')

  if (!userId) return
  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target) return

  // An empty pick clears both, back to "غير محدد".
  if (!university) {
    await prisma.user.update({
      where: { id: userId },
      data: { university: null, universityOther: null, major: major || null },
    })
    revalidatePath('/admin/users')
    revalidatePath('/admin')
    return
  }

  if (!EGYPTIAN_UNIVERSITIES.includes(university)) return
  if (university === OTHER_UNIVERSITY && universityOther.length < 3) return

  await prisma.user.update({
    where: { id: userId },
    data: {
      university,
      universityOther: university === OTHER_UNIVERSITY ? universityOther : null,
      major: major || null,
    },
  })
  revalidatePath('/admin/users')
  revalidatePath('/admin')
}

export async function setUserStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin()
  const userId = str(formData, 'userId')
  const status = str(formData, 'status')

  if (!['PENDING', 'APPROVED', 'BLOCKED'].includes(status)) return
  if (userId === admin.id) return

  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target || target.role === 'ADMIN') return

  await prisma.user.update({ where: { id: userId }, data: { status } })

  if (status === 'BLOCKED') {
    await prisma.session.deleteMany({ where: { userId } })
  }

  revalidatePath('/admin')
  revalidatePath('/leaderboard')
}

/**
 * Moves an account between participant, moderator and admin.
 *
 * Any admin can do this: there is no single "the admin" anywhere in the app,
 * so a second admin is made here, by an existing admin, from the people table.
 * The person keeps their own account, points and certificates; only what they
 * are allowed to open changes.
 *
 * Two hard stops: nobody can change their own role (so an admin cannot demote
 * themselves by accident), and the last admin cannot be demoted at all.
 */
export async function setUserRoleAction(formData: FormData): Promise<void> {
  const actor = await requireAdmin()
  const userId = str(formData, 'userId')
  const role = str(formData, 'role')

  if (![ROLE_PARTICIPANT, ROLE_MODERATOR, ROLE_ADMIN].includes(role)) return
  if (!userId || userId === actor.id) return

  const target = await prisma.user.findUnique({ where: { id: userId }, select: { role: true, status: true } })
  if (!target) return
  // A reviewer or an admin has to be a real, approved member first.
  if (role !== ROLE_PARTICIPANT && target.status !== 'APPROVED') return

  if (target.role === ROLE_ADMIN && role !== ROLE_ADMIN) {
    const admins = await prisma.user.count({ where: { role: ROLE_ADMIN } })
    if (admins <= 1) return
  }

  await prisma.user.update({ where: { id: userId }, data: { role } })

  revalidatePath('/admin/users')
  revalidatePath('/admin')
  revalidatePath('/leaderboard')
}

export async function resolvePostAction(formData: FormData): Promise<void> {
  // Moderation: an admin or a moderator may clear a flagged post.
  await requireModerator()
  const postId = str(formData, 'postId')
  if (!postId) return

  await prisma.post.update({
    where: { id: postId },
    data: { needsReview: false, reviewReason: null },
  })

  revalidatePath('/admin/posts')
}

export async function saveSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()

  const certificatePoints = int(formData, 'certificatePoints')
  const helpPoints = int(formData, 'helpPoints')
  const certificatesGoal = int(formData, 'certificatesGoal')

  if (certificatePoints < 0 || helpPoints < 0 || certificatesGoal < 1) {
    return { error: 'الأرقام لازم تكون أكبر من صفر.' }
  }

  await saveSettings({ certificatePoints, helpPoints, certificatesGoal })
  revalidatePath('/admin/settings')
  revalidatePath('/dashboard')

  return { success: 'الإعدادات اتحفظت.' }
}

/** Adds a community or an ambassador and gives it its own referral code. */
export async function createCommunityAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()

  const name = str(formData, 'name')
  const contact = str(formData, 'contact')
  const kind = str(formData, 'kind') === 'AMBASSADOR' ? 'AMBASSADOR' : 'COMMUNITY'

  if (name.length < 2) return { error: 'اكتب اسم المجتمع أو السفير.' }

  const exists = await prisma.community.findFirst({ where: { name } })
  if (exists) return { error: 'في مجتمع أو سفير بنفس الاسم.' }

  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `community-${Date.now()}`
  const taken = await prisma.community.findUnique({ where: { slug: baseSlug } })
  const community = await prisma.community.create({
    data: {
      name,
      slug: taken ? `${baseSlug}-${Date.now()}` : baseSlug,
      kind,
      contact: contact || null,
    },
  })
  await communityReferralCode(community.id, kind)

  revalidatePath('/admin/communities')
  return { success: `اتضاف ${name}. لينك الإحالة بتاعه ظاهر في الجدول.` }
}

export async function createTrackAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()

  const name = str(formData, 'name')
  const description = str(formData, 'description')

  if (name.length < 2) return { error: 'اكتب اسم المسار.' }

  const exists = await prisma.track.findFirst({ where: { name } })
  if (exists) return { error: 'في مسار بنفس الاسم.' }

  const count = await prisma.track.count()
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'track'
  const taken = await prisma.track.findUnique({ where: { slug: baseSlug } })

  await prisma.track.create({
    data: {
      name,
      slug: taken ? `${baseSlug}-${Date.now()}` : baseSlug,
      descriptionAr: description || null,
      sortOrder: count,
    },
  })

  revalidatePath('/admin/tracks')
  revalidatePath('/tracks')
  revalidatePath('/dashboard')

  return { success: 'المسار اتضاف.' }
}

export async function updateTrackAction(formData: FormData): Promise<void> {
  await requireAdmin()

  const id = str(formData, 'id')
  const name = str(formData, 'name')
  const description = str(formData, 'description')
  const isActive = str(formData, 'isActive') === '1'

  if (!id || name.length < 2) return

  await prisma.track.update({
    where: { id },
    data: { name, descriptionAr: description || null, isActive },
  })

  revalidatePath('/admin/tracks')
  revalidatePath('/tracks')
  revalidatePath('/dashboard')
}

export async function deleteTrackAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = str(formData, 'id')
  if (!id) return

  await prisma.track.delete({ where: { id } })

  revalidatePath('/admin/tracks')
  revalidatePath('/dashboard')
}

export async function currentUserForPage() {
  return getCurrentUser()
}

export async function updateCertificatePointsAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = str(formData, 'id')
  const points = int(formData, 'points')
  if (!id) return

  await prisma.certificate.update({ where: { id }, data: { points: Math.max(0, points) } })
  revalidatePath('/admin/certificates')
  revalidatePath('/dashboard')
  revalidatePath('/leaderboard')
}

export async function updateHelpPointsAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = str(formData, 'id')
  const points = int(formData, 'points')
  if (!id) return

  await prisma.helpEntry.update({ where: { id }, data: { points: Math.max(0, points) } })
  revalidatePath('/admin/help')
  revalidatePath('/dashboard')
  revalidatePath('/leaderboard')
}

export async function addCourseAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()

  const trackId = str(formData, 'trackId')
  const name = str(formData, 'name')
  const descriptionAr = str(formData, 'descriptionAr')
  const url = str(formData, 'url')

  if (!trackId) return { error: 'اختار المسار.' }
  if (name.length < 2) return { error: 'اكتب اسم الكورس.' }

  const track = await prisma.track.findUnique({ where: { id: trackId } })
  if (!track) return { error: 'المسار مش موجود.' }

  const existing = await prisma.course.findFirst({ where: { trackId, name } })
  if (existing) return { error: 'الكورس ده موجود في المسار.' }

  const count = await prisma.course.count({ where: { trackId } })

  await prisma.course.create({
    data: { trackId, name, descriptionAr: descriptionAr || null, url: url || null, sortOrder: count },
  })

  revalidatePath('/admin/tracks')
  revalidatePath(`/tracks/${track.slug}`)

  return { success: 'الكورس اتضاف.' }
}

export async function setLocaleAction(locale: Locale): Promise<void> {
  const jar = await cookies()
  jar.set(LOCALE_COOKIE, locale === 'en' ? 'en' : 'ar', { path: '/', maxAge: 60 * 60 * 24 * 365 })
  revalidatePath('/', 'layout')
}

/**
 * Saves the light/dark choice. Visitors get the cookie; a signed-in person also
 * gets it stored on their record, so the choice follows them to any device.
 */
export async function setThemeAction(theme: 'dark' | 'light'): Promise<void> {
  const next = theme === 'light' ? 'light' : 'dark'
  const jar = await cookies()
  jar.set('tz_theme', next, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const user = await getCurrentUser()
  if (user && user.theme !== next) {
    await prisma.user.update({ where: { id: user.id }, data: { theme: next } })
  }
}

export async function reviewCertificateAction(formData: FormData): Promise<void> {
  // Moderation: an admin or a moderator may confirm a certificate.
  await requireModerator()
  const id = str(formData, 'id')
  const decision = str(formData, 'decision')
  const note = str(formData, 'reviewNote')
  if (!id) return

  if (decision === 'verify') {
    const updated = await prisma.certificate.update({
      where: { id },
      data: { verification: 'VERIFIED', verifiedAt: new Date(), reviewNote: note || null },
      select: { userId: true, trackId: true, source: true },
    })
    if (updated.source === 'DATACAMP') {
      await awardTrackCompletion(updated.userId, updated.trackId)
      // First verified course pays the referral points, once.
      await awardReferralForFirstCourse(updated.userId, id)
    }
  } else {
    await prisma.certificate.update({
      where: { id },
      data: { verification: 'REJECTED', reviewNote: note || 'rejected-by-admin' },
    })
  }

  revalidatePath('/admin/verification')
  revalidatePath('/admin/certificates')
  revalidatePath('/dashboard')
  revalidatePath('/certificates')
  revalidatePath('/leaderboard')
}

export async function generateWeeklyRecognitionAction(): Promise<void> {
  await requireAdmin()
  await generateWeeklyRecognition()
  revalidatePath('/admin/recognition')
  revalidatePath('/admin/verification')
}

export async function approveRecognitionAction(formData: FormData): Promise<void> {
  await requireModerator()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  await prisma.certificate.update({
    where: { id },
    data: { verification: 'VERIFIED', verifiedAt: new Date(), reviewNote: 'recognition approved' },
  })
  revalidatePath('/admin/recognition')
}

export async function releaseRecognitionAction(formData: FormData): Promise<void> {
  await requireModerator()
  const id = String(formData.get('id') ?? '')
  if (!id) return
  await prisma.certificate.update({
    where: { id },
    data: { verification: 'VERIFIED', verifiedAt: new Date(), releasedAt: new Date() },
  })
  revalidatePath('/admin/recognition')
  revalidatePath('/certificates')
  revalidatePath('/dashboard')
  revalidatePath('/leaderboard')
}

export async function requestPasswordResetAction(formData: FormData): Promise<void> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null
  let link: string | null = null

  if (user) {
    const token = crypto.randomBytes(24).toString('base64url')
    await prisma.passwordReset.create({
      data: { userId: user.id, token, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    })
    link = `/reset/${token}`
  }

  // Email delivery is one function to switch on. Until it is configured the
  // local build shows the link instead of sending it, and the page says the
  // same thing whether or not the address exists.
  const showLink = process.env.RESET_LINK_MODE !== 'hidden'
  redirect(`/forgot?sent=1${showLink && link ? `&link=${encodeURIComponent(link)}` : ''}`)
}

export async function setNewPasswordAction(formData: FormData): Promise<void> {
  const token = String(formData.get('token') ?? '')
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  if (password.length < 8 || password !== confirm) redirect(`/reset/${token}?error=1`)

  const row = await prisma.passwordReset.findUnique({ where: { token } })
  if (!row || row.usedAt || row.expiresAt < new Date()) redirect('/forgot')

  await prisma.user.update({ where: { id: row.userId }, data: { passwordHash: await hashPassword(password) } })
  await prisma.passwordReset.update({ where: { id: row.id }, data: { usedAt: new Date() } })
  await prisma.session.deleteMany({ where: { userId: row.userId } })
  redirect('/login?reset=1')
}

/* --------------------------- feedback --------------------------- */

const FEEDBACK_WHERE = ['ADMIN_ONLY', 'LANDING', 'SOCIAL']

async function uiLocale(): Promise<Locale> {
  const jar = await cookies()
  return jar.get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'ar'
}

/**
 * A participant's own words about the cohort, plus the three answers that
 * decide what may happen to it. Consent is decided here, not in the form: a
 * submission without consent is stored as admin-only whatever the browser
 * sent, so nothing can be published by tampering with the radios.
 */
export async function submitFeedbackAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireApprovedUser()
  const t = translator(await uiLocale())
  const body = str(formData, 'body')
  const consentUse = str(formData, 'consentUse') === 'yes'
  const attribution = str(formData, 'attribution') === 'NAME' ? 'NAME' : 'ANONYMOUS'
  const rawWhere = str(formData, 'useWhere')
  const useWhere = consentUse && FEEDBACK_WHERE.includes(rawWhere) ? rawWhere : 'ADMIN_ONLY'

  if (body.length < 10) return { error: t('fb.errShort') }
  if (body.length > 4000) return { error: t('fb.errLong') }

  await prisma.feedback.create({ data: { userId: user.id, body, consentUse, attribution, useWhere } })

  revalidatePath('/feedback')
  revalidatePath('/admin/feedback')

  if (!consentUse) return { success: t('fb.thanksNoConsent') }
  if (useWhere === 'ADMIN_ONLY') return { success: t('fb.thanksAdminOnly') }
  return {
    success: t('fb.thanksUse', {
      where: t(useWhere === 'LANDING' ? 'fb.whereLanding' : 'fb.whereSocial'),
      who: t(attribution === 'NAME' ? 'fb.whoName' : 'fb.whoAnon'),
    }),
  }
}

/**
 * Records the publishing decision. The guard is the point: a submission that
 * was not consented to, or that is allowed for the admin only, is never
 * marked published, even if the request asks for it.
 */
export async function setFeedbackPublishedAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = str(formData, 'id')
  const next = str(formData, 'next') === '1'
  const row = await prisma.feedback.findUnique({ where: { id } })
  if (!row) return
  if (next && (!row.consentUse || row.useWhere === 'ADMIN_ONLY')) return
  await prisma.feedback.update({ where: { id }, data: { publishedAt: next ? new Date() : null } })
  revalidatePath('/admin/feedback')
}
