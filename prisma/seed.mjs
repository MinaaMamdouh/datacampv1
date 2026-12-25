// Seeds the demo cohort: the 10 DataCamp tracks from the roadmap plus one admin
// and two participants with certificates, help entries and posts.
// Run with: npm run db:seed   (or npm run db:reset to wipe first)

import { readFile, mkdir, copyFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const prisma = new PrismaClient()

const uploadDir = process.env.CERTIFICATE_DIR
  ? path.resolve(process.env.CERTIFICATE_DIR)
  : process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.resolve(process.cwd(), '..', 'datacamp-certificates')

const CERTIFICATE_POINTS = 50
const HELP_POINTS = 10
const CERTIFICATES_GOAL = 10

function leadingNumber(value) {
  const match = String(value ?? '').match(/\d+/)
  return match ? Number(match[0]) : 0
}

async function main() {
  // Safe to run twice: if the admin account is already there, stop.
  const existing = await prisma.user.findFirst({ where: { role: 'ADMIN' } })
  if (existing) {
    console.log('Seed skipped: the database already has data (already seeded).')
    return
  }

  console.log('Clearing old demo data...')
  await prisma.joinRequest.deleteMany()
  await prisma.certificate.deleteMany()
  await prisma.post.deleteMany()
  await prisma.helpEntry.deleteMany()
  await prisma.session.deleteMany()
  await prisma.course.deleteMany()
  await prisma.track.deleteMany()
  await prisma.user.deleteMany()
  await prisma.setting.deleteMany()

  const roadmap = JSON.parse(await readFile(path.join(here, 'seed-data', 'courses.json'), 'utf8'))

  console.log(`Seeding ${roadmap.length} tracks...`)
  let courseTotal = 0
  for (const [index, item] of roadmap.entries()) {
    const courses = (item.courses ?? []).map((course, courseIndex) => ({
      name: course.n,
      descriptionAr: course.ar ?? null,
      descriptionEn: course.en ?? null,
      url: course.url ?? null,
      sortOrder: courseIndex,
    }))
    courseTotal += courses.length

    await prisma.track.create({
      data: {
        code: item.id,
        slug: item.slug,
        name: item.name,
        field: item.field ?? null,
        kind: item.kind ?? null,
        hours: item.hours ? String(item.hours) : null,
        descriptionAr: item.ar ?? null,
        descriptionEn: item.en ?? null,
        url: item.url ?? null,
        tags: Array.isArray(item.tags) ? JSON.stringify(item.tags) : null,
        sortOrder: index,
        isActive: true,
        courses: { create: courses },
      },
    })
  }
  console.log(`  ${courseTotal} courses.`)

  await prisma.setting.createMany({
    data: [
      { key: 'certificatePoints', value: String(CERTIFICATE_POINTS) },
      { key: 'helpPoints', value: String(HELP_POINTS) },
      { key: 'certificatesGoal', value: String(CERTIFICATES_GOAL) },
    ],
  })

  const adminPassword = await bcrypt.hash('Admin@1234', 10)
  const participantPassword = await bcrypt.hash('Pass@1234', 10)

  const admin = await prisma.user.create({
    data: {
      name: 'TechZone Admin',
      email: 'admin@techzone.example',
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'APPROVED',
    },
  })

  const youssef = await prisma.user.create({
    data: {
      name: 'Youssef Abdelrahman',
      email: 'youssef@example.com',
      passwordHash: participantPassword,
      role: 'PARTICIPANT',
      status: 'APPROVED',
      linkedinUrl: 'https://www.linkedin.com/in/youssef-abdelrahman',
      linkedinSlug: 'youssef-abdelrahman',
    },
  })

  const salma = await prisma.user.create({
    data: {
      name: 'Salma Mahmoud',
      email: 'salma@example.com',
      passwordHash: participantPassword,
      role: 'PARTICIPANT',
      status: 'APPROVED',
      linkedinUrl: 'https://www.linkedin.com/in/salma-mahmoud',
      linkedinSlug: 'salma-mahmoud',
    },
  })

  const ads = await prisma.track.findUnique({ where: { slug: 'associate-data-scientist-in-python' }, include: { courses: true } })
  const ada = await prisma.track.findUnique({ where: { slug: 'associate-data-analyst-in-sql' }, include: { courses: true } })
  const xl = await prisma.track.findUnique({ where: { slug: 'excel-fundamentals' }, include: { courses: true } })

  function pickCourse(track, preferredName) {
    if (!track) return null
    return track.courses.find((course) => course.name === preferredName) ?? track.courses[0] ?? null
  }

  await mkdir(uploadDir, { recursive: true })

  const certificatePlan = [
    { user: youssef, track: ads, course: pickCourse(ads, 'Introduction to Python'), title: 'Introduction to Python', issuedAt: new Date('2026-10-12'), file: 'cert-1.pdf' },
    { user: youssef, track: ads, course: pickCourse(ads, 'Intermediate Python for Data Science'), title: 'Intermediate Python for Data Science', issuedAt: new Date('2026-11-02'), file: 'cert-2.pdf' },
    { user: youssef, track: ada, course: pickCourse(ada, 'Data Manipulation with pandas'), title: 'Data Manipulation with pandas', issuedAt: new Date('2026-11-18'), file: 'cert-3.pdf' },
    { user: salma, track: ada, course: pickCourse(ada, 'Understanding Data Engineering'), title: 'Understanding Data Engineering', issuedAt: new Date('2026-11-21'), file: 'cert-4.pdf' },
    { user: salma, track: xl, course: pickCourse(xl, 'Introduction to Excel'), title: 'Introduction to Excel', issuedAt: new Date('2026-11-25'), file: 'cert-1.pdf' },
  ]

  for (const item of certificatePlan) {
    const storedName = `seed-${item.file}`
    await copyFile(path.join(here, 'seed-assets', item.file), path.join(uploadDir, storedName))
    await prisma.certificate.create({
      data: {
        userId: item.user.id,
        trackId: item.track?.id ?? null,
        courseId: item.course?.id ?? null,
        title: item.title,
        issuedAt: item.issuedAt,
        fileName: `${item.title}.pdf`,
        storedName,
        mimeType: 'application/pdf',
        sizeBytes: 1400,
        points: CERTIFICATE_POINTS,
        source: 'DATACAMP',
        kind: 'COURSE',
        code: `DC-SEED-${item.title.replace(/[^A-Za-z]/g, '').slice(0, 6).toUpperCase()}`,
        verification: 'VERIFIED',
        verifiedAt: item.issuedAt,
        createdAt: item.issuedAt,
      },
    })
  }

  // One certificate waiting in the verification queue, so the admin screen is
  // not empty on a fresh database.
  const pendingCourse = await prisma.course.findFirst({ where: { name: 'Intermediate Python' } })
  const anyCert = await prisma.certificate.findFirst({
    select: { storedName: true, fileName: true, mimeType: true, sizeBytes: true },
  })
  if (pendingCourse && anyCert) {
    await prisma.certificate.create({
      data: {
        userId: salma.id,
        trackId: pendingCourse.trackId,
        courseId: pendingCourse.id,
        title: 'Intermediate Python',
        issuedAt: new Date('2026-11-28'),
        fileName: anyCert.fileName,
        storedName: anyCert.storedName,
        mimeType: anyCert.mimeType,
        sizeBytes: anyCert.sizeBytes,
        points: CERTIFICATE_POINTS,
        source: 'DATACAMP',
        kind: 'COURSE',
        code: 'DC-4F91-8820-QX',
        verification: 'PENDING',
        reviewNote: 'no-endpoint',
      },
    })
  }

  await prisma.helpEntry.createMany({
    data: [
      { userId: youssef.id, helpedName: 'Salma Mahmoud', description: 'قعدت معاها ساعة نشرح الـ JOINs في SQL بأمثلة من الداتا بتاعتها.', points: HELP_POINTS, createdAt: new Date('2026-11-05') },
      { userId: youssef.id, helpedName: 'Karim', description: 'راجعت معاه كود الـ pandas اللي كان بيدوّر عليه غلطة ساعتين.', points: HELP_POINTS, createdAt: new Date('2026-11-19') },
      { userId: salma.id, helpedName: 'Youssef Abdelrahman', description: 'عملتله شيت Excel فيه ملخص للـ dashboards اللي كنا بنعمله.', points: HELP_POINTS, createdAt: new Date('2026-11-22') },
    ],
  })

  await prisma.post.createMany({
    data: [
      {
        userId: youssef.id,
        url: 'https://www.linkedin.com/posts/youssef-abdelrahman_activity-7394826155012345678-QwEr',
        slug: 'youssef-abdelrahman',
        needsReview: false,
        reviewReason: null,
        createdAt: new Date('2026-11-03'),
      },
      {
        userId: salma.id,
        url: 'https://www.linkedin.com/posts/salma-m_activity-7394826155098765432-ZxYt',
        slug: 'salma-m',
        needsReview: true,
        reviewReason: 'SLUG_MISMATCH',
        createdAt: new Date('2026-11-24'),
      },
    ],
  })

  await prisma.joinRequest.create({
    data: {
      name: 'Karim Mansour',
      email: 'karim@example.com',
      passwordHash: participantPassword,
      linkedinUrl: 'https://www.linkedin.com/in/karim-mansour',
      linkedinSlug: 'karim-mansour',
      trackId: ada?.id ?? null,
      trackName: ada?.name ?? null,
      level: 'JUNIOR',
      goal: 'INTERNSHIP',
      skills: JSON.stringify(['SQL', 'Python', 'Excel', 'Data Visualization']),
      note: 'جالي كود الدخول من كابتن الفريق، وببدأ في مسار Associate Data Analyst in SQL الأسبوع الجاي.',
      status: 'PENDING',
      createdAt: new Date('2026-12-05'),
    },
  })

  await prisma.joinRequest.create({
    data: {
      name: salma.name,
      email: salma.email,
      passwordHash: participantPassword,
      linkedinUrl: salma.linkedinUrl,
      linkedinSlug: salma.linkedinSlug,
      trackId: ada?.id ?? null,
      trackName: ada?.name ?? null,
      status: 'APPROVED',
      adminNote: 'اتأكدت إنه جاله access من TechZone.',
      userId: salma.id,
      createdAt: new Date('2026-11-01'),
      reviewedAt: new Date('2026-11-02'),
    },
  })

  console.log('\nDone. Demo accounts:')
  console.log('  Admin        admin@techzone.example / Admin@1234')
  console.log('  Participant  youssef@example.com  / Pass@1234')
  console.log('  Participant  salma@example.com    / Pass@1234')
  console.log(`  Admin id: ${admin.id}`)
}

// Two TechZone recognition certificates so the approve/release screen is not empty
// on a fresh install. They are ours, not DataCamp uploads: the weekly one is
// waiting for approval, the track one is approved and waiting to be released.
async function seedRecognition() {
  const youssef = await prisma.user.findUnique({ where: { email: 'youssef@example.com' } })
  const salma = await prisma.user.findUnique({ where: { email: 'salma@example.com' } })
  const track = await prisma.track.findFirst({ orderBy: { name: 'asc' } })
  if (!youssef || !salma) return
  await prisma.certificate.create({
    data: {
      userId: youssef.id,
      title: 'TechZone top performer — week of 2026-11-30',
      issuedAt: new Date('2026-12-07'),
      fileName: 'TechZone recognition certificate',
      storedName: '',
      mimeType: 'application/pdf',
      sizeBytes: 0,
      points: 100,
      source: 'TECHZONE',
      kind: 'WEEKLY_TOP',
      code: 'TZ-WK202649-K7M2QX',
      verification: 'PENDING',
      weekStart: new Date('2026-11-30'),
      awardedFor: 'top points that week (340)',
    },
  })
  await prisma.certificate.create({
    data: {
      userId: salma.id,
      trackId: track ? track.id : null,
      title: `TechZone track completion — ${track ? track.name : 'Associate Data Analyst in SQL'}`,
      issuedAt: new Date('2026-12-05'),
      fileName: 'TechZone recognition certificate',
      storedName: '',
      mimeType: 'application/pdf',
      sizeBytes: 0,
      points: 150,
      source: 'TECHZONE',
      kind: 'TRACK_COMPLETE',
      code: 'TZ-TR-4WQ9PD',
      verification: 'VERIFIED',
      verifiedAt: new Date('2026-12-06'),
      awardedFor: track ? track.name : 'Associate Data Analyst in SQL',
    },
  })
}


// Two more participants so the leaderboard podium has a full top three.
async function seedExtraParticipants() {
  const base = await prisma.user.findUnique({ where: { email: 'salma@example.com' } })
  if (!base) return
  const people = [
    { name: 'Mariam Adel', email: 'mariam@example.com', slug: 'mariam-adel', certs: [{ points: 50, title: 'Intermediate SQL' }, { points: 30, title: 'Data Visualization in Power BI' }], help: [{ points: 20, helpedName: 'Karim' }] },
    { name: 'Omar Khaled', email: 'omar@example.com', slug: 'omar-khaled', certs: [{ points: 50, title: 'Introduction to Python' }], help: [{ points: 10, helpedName: 'Salma' }, { points: 10, helpedName: 'Youssef' }] },
  ]
  for (const person of people) {
    const exists = await prisma.user.findUnique({ where: { email: person.email } })
    if (exists) continue
    const { id, createdAt, ...rest } = base
    const created = await prisma.user.create({
      data: { ...rest, name: person.name, email: person.email, linkedinUrl: `https://www.linkedin.com/in/${person.slug}`, linkedinSlug: person.slug },
    })
    let n = 0
    for (const cert of person.certs) {
      n += 1
      await prisma.certificate.create({
        data: {
          userId: created.id,
          title: cert.title,
          issuedAt: new Date('2026-11-20'),
          fileName: 'certificate.pdf',
          storedName: '',
          mimeType: 'application/pdf',
          sizeBytes: 0,
          points: cert.points,
          source: 'DATACAMP',
          kind: 'COURSE',
          code: `DC-EXTRA-${created.id.slice(-4)}-${n}`,
          verification: 'VERIFIED',
          verifiedAt: new Date('2026-11-21'),
        },
      })
    }
    for (const help of person.help) {
      await prisma.helpEntry.create({
        data: { userId: created.id, helpedName: help.helpedName, description: 'ساعدت زميل في مراجعة الكود قبل التسليم.', points: help.points },
      })
    }
  }
}

main().then(seedExtraParticipants)
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
