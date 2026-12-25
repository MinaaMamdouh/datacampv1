// Writes prisma/schema.postgres.prisma from prisma/schema.prisma.
//
// The two schemas must never drift: the only difference is the datasource
// provider. Run this after any model change, and on Vercel before generating
// the client, so the deployed app talks to Postgres with the same models the
// local SQLite build uses.
//
//   node scripts/postgres-schema.mjs
import fs from 'node:fs'
import path from 'node:path'

const src = path.join(process.cwd(), 'prisma', 'schema.prisma')
const out = path.join(process.cwd(), 'prisma', 'schema.postgres.prisma')

const text = fs.readFileSync(src, 'utf8')
const swapped = text.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"')

if (swapped === text) {
  console.error('schema.prisma does not contain provider = "sqlite"; nothing written.')
  process.exit(1)
}

const banner = `// GENERATED from prisma/schema.prisma by scripts/postgres-schema.mjs.
// Do not edit by hand: the only difference is the datasource provider.
`
fs.writeFileSync(out, banner + swapped)
console.log('wrote prisma/schema.postgres.prisma (postgresql provider, same models)')
