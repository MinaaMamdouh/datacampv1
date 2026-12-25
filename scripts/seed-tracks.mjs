// Seeds the ten DataCamp tracks and their courses, and nothing else.
//
// The full seed (prisma/seed.mjs) cannot run against a deployed database: it
// creates demo members, certificates and posts, and the certificate rows point
// at files that only exist on the machine that ran it. This script adds only
// the roadmap - the tracks and their courses - so a fresh deployment has the
// track list without any fake people.
//
//   node scripts/seed-tracks.mjs
//
// Safe to run twice: a track is matched on its slug and a course on its name
// inside that track, so a second run updates what is there and creates nothing.
// It reads DATABASE_URL from the environment or from .env, the same value the
// app uses, and it works with either database: a postgres:// URL selects the
// Postgres schema, a file: URL the SQLite one.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

/** Reads .env the way Next does, without adding a dependency. */
function loadEnv() {
  const file = path.join(root, '.env')
  if (!fs.existsSync(file)) return
  for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let value = line.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!(key in process.env)) process.env[key] = value
  }
}

function fail(message) {
  console.error(`\nseed-tracks: ${message}\n`)
  process.exit(1)
}

loadEnv()

const url = process.env.DATABASE_URL
if (!url) {
  fail('DATABASE_URL is not set. Put it in .env (or export it) and run again.')
}

const isPostgres = /^postgres(ql)?:\/\//i.test(url)
const isSqlite = /^file:/i.test(url)
if (!isPostgres && !isSqlite) {
  fail(`DATABASE_URL should start with postgresql:// or file:. It starts with "${url.slice(0, 12)}...".`)
}

// The Prisma client is generated for one provider at a time, so generate the
// one that matches this URL before connecting. A mismatch here is the most
// common way this script would otherwise fail with a confusing error.
const schema = isPostgres ? 'prisma/schema.postgres.prisma' : 'prisma/schema.prisma'
console.log(`Database: ${isPostgres ? 'Postgres' : 'SQLite'} (${schema})`)
const generate = spawnSync('npx', ['prisma', 'generate', '--schema', schema], {
  cwd: root,
  encoding: 'utf8',
  env: process.env,
})
if (generate.status !== 0) {
  const detail = (generate.stderr || generate.stdout || '').trim().split('\n').slice(-4).join('\n')
  fail(`prisma generate failed for ${schema}. Run "npm install" first, then try again.\n${detail}`)
}

const { PrismaClient } = await import('@prisma/client')
const prisma = new PrismaClient()

const roadmapFile = path.join(root, 'prisma', 'seed-data', 'courses.json')
if (!fs.existsSync(roadmapFile)) {
  fail(`the roadmap file is missing: ${roadmapFile}`)
}
const roadmap = JSON.parse(fs.readFileSync(roadmapFile, 'utf8'))

async function main() {
  try {
    await prisma.$queryRaw`SELECT 1`
  } catch (error) {
    const code = error?.code ? ` (${error.code})` : ''
    fail(
      `could not reach the database${code}. Check that the database is running and that DATABASE_URL is right.\n` +
        `  ${error instanceof Error ? error.message.split('\n')[0] : error}`,
    )
  }

  let tracksCreated = 0
  let tracksUpdated = 0
  let coursesCreated = 0
  let coursesUpdated = 0

  for (const [index, item] of roadmap.entries()) {
    if (!item?.slug) continue

    const fields = {
      name: item.name,
      field: item.field ?? null,
      kind: item.kind ?? null,
      hours: item.hours != null ? String(item.hours) : null,
      descriptionAr: item.ar ?? null,
      descriptionEn: item.en ?? null,
      url: item.url ?? null,
      tags: Array.isArray(item.tags) ? JSON.stringify(item.tags) : null,
      sortOrder: index,
      isActive: true,
    }

    const existing = await prisma.track.findUnique({ where: { slug: item.slug } })
    let track
    if (existing) {
      // code is unique on its own, so it is only written on create: another
      // track may already hold it, and a rename is not this script's job.
      track = await prisma.track.update({ where: { slug: item.slug }, data: fields })
      tracksUpdated += 1
    } else {
      track = await prisma.track.create({
        data: { ...fields, slug: item.slug, code: item.id ?? null },
      })
      tracksCreated += 1
    }

    for (const [courseIndex, course] of (item.courses ?? []).entries()) {
      const courseFields = {
        descriptionAr: course.ar ?? null,
        descriptionEn: course.en ?? null,
        url: course.url ?? null,
        sortOrder: courseIndex,
      }
      const found = await prisma.course.findUnique({
        where: { trackId_name: { trackId: track.id, name: course.n } },
      })
      if (found) {
        await prisma.course.update({ where: { id: found.id }, data: courseFields })
        coursesUpdated += 1
      } else {
        await prisma.course.create({
          data: { ...courseFields, trackId: track.id, name: course.n },
        })
        coursesCreated += 1
      }
    }
  }

  console.log('\nDone.')
  console.log(`  tracks:  ${tracksCreated} created, ${tracksUpdated} already there`)
  console.log(`  courses: ${coursesCreated} created, ${coursesUpdated} already there`)
  if (tracksCreated === 0 && coursesCreated === 0) {
    console.log('  nothing new: the roadmap is already in this database.')
  }
}

main()
  .catch((error) => {
    console.error('\nseed-tracks failed:', error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
