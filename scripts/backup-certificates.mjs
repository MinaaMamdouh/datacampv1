// Backs up the certificate folder to one timestamped archive.
//
//   npm run certificates:backup
//
// Writes backups/certificates-<date>_<time>.tar.gz inside the project and
// prints how many files and how many megabytes went in. It reads the same
// CERTIFICATE_DIR the app uses (from .env, or the environment; then UPLOAD_DIR;
// then ../datacamp-certificates beside the project). Copy the archive somewhere
// else afterwards: a backup on the same disk is not a backup.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

// `npm run` does not load .env, so read the two keys we care about here.
function fromDotEnv(key) {
  if (process.env[key]) return process.env[key]
  try {
    const text = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8')
    for (const line of text.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (match && match[1] === key) return match[2].replace(/^["']|["']$/g, '')
    }
  } catch {
    // No .env is fine: the default below applies.
  }
  return undefined
}

const configured = fromDotEnv('CERTIFICATE_DIR') || fromDotEnv('UPLOAD_DIR')
const dir = configured ? path.resolve(configured) : path.resolve(process.cwd(), '..', 'datacamp-certificates')

if (!fs.existsSync(dir)) {
  console.error(`No certificate folder at ${dir}`)
  console.error('Set CERTIFICATE_DIR in .env if the app writes somewhere else.')
  process.exit(1)
}

const files = fs.readdirSync(dir).filter((name) => !name.startsWith('.'))
const bytes = files.reduce((sum, name) => {
  const full = path.join(dir, name)
  return sum + (fs.statSync(full).isFile() ? fs.statSync(full).size : 0)
}, 0)

const now = new Date()
const pad = (n) => String(n).padStart(2, '0')
// Local time, so the file name matches the clock the person is reading.
const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`
const outDir = path.join(process.cwd(), 'backups')
fs.mkdirSync(outDir, { recursive: true })
const archive = path.join(outDir, `certificates-${stamp}.tar.gz`)

try {
  execFileSync('tar', ['-czf', archive, '-C', dir, '.'], { stdio: 'inherit' })
} catch {
  console.error('tar failed. On Windows: tar -czf backup.tar.gz -C "<certificate folder>" .')
  process.exit(1)
}

const size = fs.statSync(archive).size
console.log(`Backed up ${files.length} files (${(bytes / 1024 / 1024).toFixed(2)} MB) from ${dir}`)
console.log(`Archive: ${archive} (${(size / 1024 / 1024).toFixed(2)} MB)`)
