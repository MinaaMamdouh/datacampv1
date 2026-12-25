// Writes src/content/tips-audio.json: the list of recorded tip readings that
// exist in public/audio/tips. The app reads this list instead of touching the
// filesystem, so it behaves the same on a serverless host.
//
// Run after adding or removing recordings:  node scripts/tips-audio-manifest.mjs
// It also runs automatically as part of `npm run build`.
import fs from 'node:fs'
import path from 'node:path'

const dir = path.join(process.cwd(), 'public', 'audio', 'tips')
const out = path.join(process.cwd(), 'src', 'content', 'tips-audio.json')

const files = fs.existsSync(dir)
  ? fs
      .readdirSync(dir)
      .filter((name) => name.endsWith('.mp3'))
      .filter((name) => fs.statSync(path.join(dir, name)).size >= 1024)
      .sort()
  : []

fs.writeFileSync(out, `${JSON.stringify(files, null, 2)}\n`)

const bytes = files.reduce((sum, name) => sum + fs.statSync(path.join(dir, name)).size, 0)
console.log(`tips audio: ${files.length} recordings, ${(bytes / 1024 / 1024).toFixed(2)} MB -> ${path.relative(process.cwd(), out)}`)
