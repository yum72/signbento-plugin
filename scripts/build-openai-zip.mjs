// Validates the OpenAI/Codex portable plugin package against OpenAI submission limits and builds a ZIP atomically.
// Usage: node scripts/build-openai-zip.mjs [out.zip]
// Credentials never belong in the ZIP; reviewer credentials are entered only in platform.openai.com/plugins.
import { execFileSync } from 'node:child_process'
import { lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..')
const root = join(repoRoot, 'plugins', 'signbento-openai')
const out = resolve(process.argv[2] ?? join(repoRoot, 'dist', 'signbento-openai-plugin.zip'))

const MAX_ZIP_COMPRESSED_BYTES = 100 * 1024 * 1024
const MAX_ZIP_EXTRACTED_BYTES = 512 * 1024 * 1024
const MAX_ENTRY_BYTES = 100 * 1024 * 1024
const MAX_ENTRIES = 5000
const MAX_PATH_SEGMENTS = 20
const ALLOWED_EXT = new Set(['.json', '.md', '.txt', '.png', '.jpg', '.jpeg', '.webp', '.svg', ''])

const problems = []
const warnings = []
const check = (ok, message) => {
  if (!ok) problems.push(message)
}

// Guard destination path: must end with .zip and sit outside the plugin source tree
check(out.toLowerCase().endsWith('.zip'), `output path must end in .zip: ${out}`)
const relToSource = relative(root, out)
check(relToSource.startsWith('..') && !relToSource.startsWith('../signbento-openai/'), `output path must be outside ${root}: ${out}`)
if (out === root || (!relToSource.startsWith('..') && relToSource !== '')) {
  problems.push(`refusing to write ZIP inside plugin source tree: ${out}`)
}

function assertContained(baseDir, relPath, label) {
  check(typeof relPath === 'string' && relPath.startsWith('./') && !relPath.includes('..'), `${label} must be ./-prefixed relative path without ..`)
  if (typeof relPath !== 'string') return null
  const resolved = resolve(baseDir, relPath)
  const rel = relative(baseDir, resolved)
  check(!rel.startsWith('..') && rel !== '', `${label} escapes plugin root: ${relPath}`)
  return resolved
}

function listFiles(dir, prefix = '') {
  const result = []
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry)
    const rel = prefix ? `${prefix}/${entry}` : entry
    const st = lstatSync(abs)
    if (st.isSymbolicLink()) {
      problems.push(`symlink not allowed: ${rel}`)
      continue
    }
    if (st.isDirectory()) {
      check(!/^(\.git|node_modules|__MACOSX)$/i.test(entry), `forbidden directory in package: ${rel}`)
      result.push(...listFiles(abs, rel))
    } else if (st.isFile()) {
      result.push({ rel, abs, size: st.size })
    }
  }
  return result.sort((a, b) => a.rel.localeCompare(b.rel))
}

function parseFrontmatter(content, label) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content)
  check(Boolean(match), `${label}: missing YAML frontmatter`)
  if (!match) return null
  const fields = {}
  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const sep = line.indexOf(':')
    check(sep > 0, `${label}: malformed YAML frontmatter line "${line}"`)
    if (sep <= 0) continue
    const key = line.slice(0, sep).trim()
    const val = line.slice(sep + 1).trim().replace(/^["']|["']$/g, '')
    check(!(key in fields), `${label}: duplicate YAML frontmatter key "${key}"`)
    fields[key] = val
  }
  return fields
}

const files = listFiles(root)
const fileNames = files.map((f) => f.rel)

// Archive limits & collision checks
check(files.length <= MAX_ENTRIES, `package exceeds ${MAX_ENTRIES} entries (${files.length})`)
let totalExtractedBytes = 0
const seenLower = new Map()
for (const f of files) {
  totalExtractedBytes += f.size
  check(f.size <= MAX_ENTRY_BYTES, `entry exceeds 100 MiB: ${f.rel}`)
  const segments = f.rel.split('/')
  check(segments.length <= MAX_PATH_SEGMENTS, `path exceeds ${MAX_PATH_SEGMENTS} segments: ${f.rel}`)
  const ext = extname(f.rel).toLowerCase()
  check(ALLOWED_EXT.has(ext), `unexpected file type in OpenAI plugin package: ${f.rel}`)
  const lower = f.rel.toLowerCase()
  if (seenLower.has(lower)) {
    problems.push(`case-insensitive filename collision: ${seenLower.get(lower)} vs ${f.rel}`)
  } else {
    seenLower.set(lower, f.rel)
  }
}
check(totalExtractedBytes <= MAX_ZIP_EXTRACTED_BYTES, `extracted size exceeds 512 MiB (${totalExtractedBytes} bytes)`)

const plugin = JSON.parse(readFileSync(join(root, 'plugin.json'), 'utf8'))
const mcp = JSON.parse(readFileSync(join(root, 'mcp.json'), 'utf8'))
const openai = plugin.extensions?.['com.openai']
const ui = openai?.interface
const tests = openai?.review?.test_cases

check(typeof plugin.name === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(plugin.name) && plugin.name.length <= 64, 'invalid plugin name')
check(Boolean(ui), 'missing extensions["com.openai"].interface')
if (ui) {
  check(typeof ui.displayName === 'string' && ui.displayName.length > 0 && ui.displayName.length <= 30, 'displayName must be 1..30 chars')
  check(typeof ui.shortDescription === 'string' && ui.shortDescription.length > 0 && ui.shortDescription.length <= 30, 'shortDescription must be 1..30 chars')
  check(typeof ui.longDescription === 'string' && ui.longDescription.length > 0 && ui.longDescription.length <= 4000, 'longDescription must be 1..4000 chars')
  check(typeof ui.developerName === 'string' && ui.developerName.length > 0 && ui.developerName.length <= 80, 'developerName must be 1..80 chars')
  check(Array.isArray(ui.defaultPrompt) && ui.defaultPrompt.length <= 3, 'at most 3 starter prompts')
  if (Array.isArray(ui.defaultPrompt)) {
    check(ui.defaultPrompt.every((p) => typeof p === 'string' && p.length > 0 && p.length <= 128), 'starter prompt must be 1..128 chars')
  }
  for (const key of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
    check(typeof ui[key] === 'string' && /^https:\/\//.test(ui[key]), `${key} must be HTTPS`)
  }
  for (const iconKey of ['logo', 'composerIcon']) {
    const iconPath = assertContained(root, ui[iconKey], iconKey)
    if (iconPath) {
      const bytes = readFileSync(iconPath)
      const isPng = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      check(isPng, `${ui[iconKey]} must be a valid PNG`)
      if (isPng) {
        const width = bytes.readUInt32BE(16)
        const height = bytes.readUInt32BE(20)
        check(width === height && width >= 48, `${ui[iconKey]} must be square and >= 48px (got ${width}x${height})`)
      }
      check(bytes.length <= 5 * 1024 * 1024, `${ui[iconKey]} over 5 MiB`)
    }
  }
}

check(Boolean(tests), 'missing extensions["com.openai"].review.test_cases')
if (tests) {
  check(Array.isArray(tests.positive) && tests.positive.length === 5, 'must have exactly 5 positive test cases')
  check(Array.isArray(tests.negative) && tests.negative.length === 3, 'must have exactly 3 negative test cases')
  if (Array.isArray(tests.positive)) {
    check(
      tests.positive.every((t) => t.description && t.prompt && t.tools_triggered && t.expected_behavior),
      'every positive test case must have description, prompt, tools_triggered, expected_behavior',
    )
  }
  if (Array.isArray(tests.negative)) {
    check(
      tests.negative.every((t) => t.description && t.prompt),
      'every negative test case must have description and prompt',
    )
  }
}

if (!openai?.review?.demo_recording_url) {
  warnings.push('review.demo_recording_url is not set yet (required before final OpenAI portal submission; add after recording walkthrough)')
}

const servers = Object.values(mcp.mcpServers ?? {})
check(servers.length === 1, 'must declare exactly one MCP server')
if (servers.length === 1) {
  const srv = servers[0]
  check(typeof srv.url === 'string' && srv.url.startsWith('https://'), 'MCP URL must be HTTPS')
  check(srv.type === 'streamable-http', 'MCP transport type must be streamable-http')
  check(srv.headers === undefined, 'public OpenAI submission refuses static server headers')
  const auth = srv.extensions?.['com.openai']?.auth
  check(Boolean(auth && ['none', 'oauth', 'mixed'].includes(auth.type)), 'mcp.json missing valid extensions["com.openai"].auth.type')
  if (auth && (auth.type === 'oauth' || auth.type === 'mixed')) {
    check(typeof auth.authorizationUrl === 'string' && auth.authorizationUrl.startsWith('https://'), 'OpenAI OAuth/mixed auth requires HTTPS authorizationUrl')
    check(typeof auth.tokenUrl === 'string' && auth.tokenUrl.startsWith('https://'), 'OpenAI OAuth/mixed auth requires HTTPS tokenUrl')
    check(Boolean(auth.client && ['cimd', 'dcr', 'predefined'].includes(auth.client.mode)), 'OpenAI OAuth/mixed auth requires client.mode (cimd|dcr|predefined)')
    if (auth.client?.mode === 'dcr') {
      check(typeof auth.registrationUrl === 'string' && auth.registrationUrl.startsWith('https://'), 'OpenAI DCR auth requires HTTPS registrationUrl')
    }
  }
}

check(
  !fileNames.some((name) => /(^|\/)(\.app\.json|hooks?(\.json)?|\.env.*|\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(name)),
  'forbidden file (.app.json, hooks, .env, or OS metadata) inside plugin folder',
)
check(plugin.apps === undefined && plugin.hooks === undefined && openai?.apps === undefined && openai?.hooks === undefined, 'apps or hooks not allowed in public submission ZIP')

const skillFiles = fileNames.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f))
check(skillFiles.length >= 1, 'expected at least one skill under skills/<name>/SKILL.md')
for (const sf of skillFiles) {
  const folderName = sf.split('/')[1]
  const fm = parseFrontmatter(readFileSync(join(root, sf), 'utf8'), sf)
  if (fm) {
    check(fm.name === folderName, `${sf}: frontmatter name "${fm.name}" must match folder "${folderName}"`)
    check(typeof fm.description === 'string' && fm.description.length >= 20, `${sf}: frontmatter description too short`)
  }
}

const allText = files
  .filter((f) => !['.png', '.jpg', '.jpeg', '.webp'].includes(extname(f.rel).toLowerCase()))
  .map((f) => readFileSync(f.abs, 'utf8'))
  .join('\n')
check(
  !/(client_?secret\s*[:=]|password\s*[:=]|REVIEW_SIGNIN|Bearer\s+[A-Za-z0-9._-]{16,}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY)/i.test(allText),
  'credential-like string found in package',
)

if (problems.length > 0) {
  for (const p of problems) process.stderr.write(`FAIL: ${p}\n`)
  process.exit(1)
}

mkdirSync(dirname(out), { recursive: true })
const tmpOut = `${out}.tmp-${process.pid}.zip`
try {
  rmSync(tmpOut, { force: true })
  execFileSync('zip', ['-X', '-q', '-r', tmpOut, ...fileNames], { cwd: root })
  const zipSize = statSync(tmpOut).size
  if (zipSize > MAX_ZIP_COMPRESSED_BYTES) {
    rmSync(tmpOut, { force: true })
    process.stderr.write(`FAIL: ZIP exceeds 100 MB compressed limit (${zipSize} bytes)\n`)
    process.exit(1)
  }
  renameSync(tmpOut, out)
  process.stdout.write(`PASS: ${out} (${files.length} files, ${zipSize} bytes compressed, ${totalExtractedBytes} bytes extracted)\n`)
} catch (err) {
  rmSync(tmpOut, { force: true })
  throw err
}

for (const w of warnings) process.stderr.write(`WARN: ${w}\n`)
