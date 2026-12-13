import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  readdirSync,
  existsSync,
  unlinkSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
mkdirSync('assets', { recursive: true })
const files = readdirSync('dist/assets')
for (const f of files) copyFileSync('dist/assets/' + f, 'assets/' + f)
for (const f of readdirSync('assets'))
  if (
    /^(?:index|Canvas|menu|studio|world|crew|stage)-[\w-]+\.(js|css|webp)$/.test(f) &&
    !files.includes(f)
  )
    unlinkSync('assets/' + f)
copyFileSync('dist/index.html', 'index.html')
const urls = [
  './',
  'index.html',
  'manifest.json',
  'icon.svg',
  'touch.png',
  ...files.map((f) => 'assets/' + f),
]
const template = readFileSync('src/worker.txt', 'utf8')
const hash = createHash('sha256').update(template)
for (const f of urls.slice(1)) hash.update(readFileSync(f))
writeFileSync(
  'sw.js',
  'const CACHE="academy-studio-' +
    hash.digest('hex').slice(0, 14) +
    '", URLS=' +
    JSON.stringify(urls) +
    ';\n' +
    template,
)
const licenses = []
for (const [dir, info] of Object.entries(JSON.parse(readFileSync('package-lock.json')).packages)) {
  if (!dir || info.dev || info.optional) continue
  const file = ['LICENSE', 'LICENSE.md', 'LICENSE.txt'].find((x) => existsSync(dir + '/' + x))
  if (file) licenses.push(dir + ' ' + info.version + '\n' + readFileSync(dir + '/' + file))
}
writeFileSync('NOTICE.txt', licenses.join('\n\n'))
