// Validates all plugin bundles, marketplaces, OpenAI submission fields, skills parity, and Official MCP Registry metadata.
// Usage: node scripts/validate-all.mjs
import { existsSync, lstatSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..')

const errors = []
const notes = []
const check = (ok, message) => {
  if (!ok) errors.push(message)
}

function readJson(rel) {
  const abs = join(repoRoot, rel)
  check(existsSync(abs), `missing file: ${rel}`)
  if (!existsSync(abs)) return null
  try {
    return JSON.parse(readFileSync(abs, 'utf8'))
  } catch (err) {
    errors.push(`invalid JSON in ${rel}: ${err.message}`)
    return null
  }
}

function assertContained(baseDir, relPath, label) {
  check(typeof relPath === 'string' && relPath.startsWith('./') && !relPath.includes('..'), `${label}: must be ./-prefixed relative path without ..`)
  if (typeof relPath !== 'string') return null
  const abs = resolve(baseDir, relPath)
  const rel = relative(baseDir, abs)
  check(!rel.startsWith('..') && rel !== '', `${label}: path escapes root (${relPath})`)
  check(existsSync(abs), `${label}: target does not exist (${relPath})`)
  return abs
}

function walk(dir, prefix = '') {
  const out = []
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry)
    const rel = prefix ? `${prefix}/${entry}` : entry
    if (rel === '.git' || rel === 'dist' || rel === 'node_modules') continue
    const st = lstatSync(abs)
    if (st.isSymbolicLink()) {
      errors.push(`symlink not allowed (Anthropic validator blocks symlinks): ${rel}`)
      continue
    }
    if (st.isDirectory()) {
      out.push(...walk(abs, rel))
    } else if (st.isFile()) {
      out.push({ rel, abs, size: st.size })
    }
  }
  return out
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
    check(!(key in fields), `${label}: duplicate YAML key "${key}"`)
    fields[key] = val
  }
  return fields
}

function nonCodeWordCount(markdown) {
  const stripped = markdown.replace(/```[\s\S]*?```/g, ' ')
  return stripped.trim().split(/\s+/).filter(Boolean).length
}

// 1. Repository-wide hygiene & case-collision checks
const allFiles = walk(repoRoot)
const seenLower = new Map()
for (const f of allFiles) {
  check(!/(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini|__MACOSX)$/i.test(f.rel), `OS metadata file found: ${f.rel}`)
  check(!f.rel.endsWith('.zip') && !f.rel.endsWith('.pdf') && !f.rel.endsWith('.ico'), `binary file disallowed in plugin repo: ${f.rel}`)
  check(f.rel.split('/').length <= 20, `path exceeds 20 segments: ${f.rel}`)
  const lower = f.rel.toLowerCase()
  if (seenLower.has(lower)) {
    errors.push(`case-insensitive filename collision: ${seenLower.get(lower)} vs ${f.rel}`)
  } else {
    seenLower.set(lower, f.rel)
  }
}

// 2. Claude Plugin Bundle (plugins/signbento)
const claudeRoot = join(repoRoot, 'plugins/signbento')
const claudePlugin = readJson('plugins/signbento/.claude-plugin/plugin.json')
const claudeMcp = readJson('plugins/signbento/.mcp.json')
if (claudePlugin) {
  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(claudePlugin.name) && claudePlugin.name.length <= 64, 'Claude plugin.json name invalid')
  check(Boolean(claudePlugin.displayName && claudePlugin.version && claudePlugin.description && claudePlugin.author?.name), 'Claude plugin.json missing recommended fields')
  check(Boolean(claudePlugin.license) || existsSync(join(claudeRoot, 'LICENSE')), 'Claude plugin missing license')
  if (claudePlugin.icon) {
    assertContained(claudeRoot, claudePlugin.icon, 'Claude plugin.json icon')
  } else {
    errors.push('Claude plugin.json missing icon field (required to avoid ICON_MISSING)')
  }
  for (const urlField of ['homepage', 'documentationUrl', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl']) {
    check(typeof claudePlugin[urlField] === 'string' && claudePlugin[urlField].startsWith('https://'), `Claude plugin.json ${urlField} must be HTTPS`)
  }
}
if (claudeMcp) {
  const s = claudeMcp.mcpServers?.signbento
  check(s && s.type === 'http' && s.url === 'https://mcp.signbento.com/mcp', 'Claude .mcp.json must declare http https://mcp.signbento.com/mcp')
}
const claudeReadmePath = join(claudeRoot, 'README.md')
check(existsSync(claudeReadmePath), 'plugins/signbento/README.md missing')
if (existsSync(claudeReadmePath)) {
  const words = nonCodeWordCount(readFileSync(claudeReadmePath, 'utf8'))
  check(words >= 40, `plugins/signbento/README.md has ${words} non-code words (Anthropic requires >= 40)`)
  notes.push(`Claude plugin README: ${words} non-code words`)
}

const claudePluginFiles = walk(claudeRoot, 'plugins/signbento')
check(claudePluginFiles.length <= 512, 'Claude plugin exceeds 512 files')
const ALLOWED_EXT = new Set(['.json', '.md', '.txt', '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp', ''])
for (const f of claudePluginFiles) {
  const ext = extname(f.rel).toLowerCase()
  check(ALLOWED_EXT.has(ext), `unexpected file type in Claude plugin: ${f.rel}`)
  if (!['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext)) {
    check(f.size <= 256 * 1024, `file exceeds 256 KiB Anthropic limit: ${f.rel}`)
  }
}

// 3. Claude Code Marketplace (.claude-plugin/marketplace.json)
const claudeMarket = readJson('.claude-plugin/marketplace.json')
if (claudeMarket) {
  check(Boolean(claudeMarket.name && claudeMarket.owner?.name && Array.isArray(claudeMarket.plugins) && claudeMarket.plugins.length >= 1), 'Claude marketplace.json missing required fields')
  for (const entry of claudeMarket.plugins ?? []) {
    assertContained(repoRoot, entry.source, `Claude marketplace source (${entry.name})`)
    const targetPluginJson = readJson(join(entry.source, '.claude-plugin/plugin.json'))
    if (targetPluginJson) {
      check(entry.name === targetPluginJson.name, `Claude marketplace name "${entry.name}" !== target plugin.json name "${targetPluginJson.name}"`)
    }
  }
}

// 4. Codex / ChatGPT Git Marketplace (.agents/plugins/marketplace.json)
const codexMarket = readJson('.agents/plugins/marketplace.json')
if (codexMarket) {
  check(Boolean(codexMarket.name && Array.isArray(codexMarket.plugins) && codexMarket.plugins.length >= 1), 'Codex marketplace.json missing required fields')
  for (const entry of codexMarket.plugins ?? []) {
    const srcPath = entry.source?.path
    check(entry.source?.source === 'local', `Codex marketplace source.source must be "local" (${entry.name})`)
    assertContained(repoRoot, srcPath, `Codex marketplace source.path (${entry.name})`)
    check(['AVAILABLE', 'REQUIRED', 'NOT_AVAILABLE'].includes(entry.policy?.installation), `Codex marketplace policy.installation invalid (${entry.name})`)
    check(['ON_INSTALL', 'ON_USE'].includes(entry.policy?.authentication), `Codex marketplace policy.authentication invalid (${entry.name})`)
    const targetPluginJson = readJson(join(srcPath, 'plugin.json'))
    if (targetPluginJson) {
      check(entry.name === targetPluginJson.name, `Codex marketplace name "${entry.name}" !== target plugin.json name "${targetPluginJson.name}"`)
    }
    const targetMcpJson = readJson(join(srcPath, 'mcp.json'))
    if (targetMcpJson) {
      check(typeof targetMcpJson.$schema === 'string' && targetMcpJson.$schema.includes('mcp.schema.json'), `Codex marketplace mcp.json must declare $schema (${entry.name})`)
      const codexSrv = targetMcpJson.mcpServers?.signbento
      check(codexSrv && codexSrv.type === 'streamable-http' && codexSrv.url === 'https://mcp.signbento.com/mcp/openai', `Codex marketplace mcp.json must target https://mcp.signbento.com/mcp/openai via streamable-http (${entry.name})`)
      check(!('extensions' in (codexSrv ?? {})), `Codex CLI plugin loader rejects unknown "extensions" key inside ${srcPath}/mcp.json`)
    }
  }
}

// 5. OpenAI Portable Plugin (plugins/signbento-openai) — full manifest & OAuth checks
const openaiRoot = join(repoRoot, 'plugins/signbento-openai')
const openaiPlugin = readJson('plugins/signbento-openai/plugin.json')
const openaiMcp = readJson('plugins/signbento-openai/mcp.json')
if (openaiPlugin) {
  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(openaiPlugin.name) && openaiPlugin.name.length <= 64, 'OpenAI plugin.json name invalid')
  const oai = openaiPlugin.extensions?.['com.openai']
  const ui = oai?.interface
  const tests = oai?.review?.test_cases
  check(Boolean(ui), 'OpenAI plugin.json missing extensions["com.openai"].interface')
  if (ui) {
    check(typeof ui.displayName === 'string' && ui.displayName.length > 0 && ui.displayName.length <= 30, 'OpenAI displayName must be 1..30 chars')
    check(typeof ui.shortDescription === 'string' && ui.shortDescription.length > 0 && ui.shortDescription.length <= 30, 'OpenAI shortDescription must be 1..30 chars')
    check(typeof ui.longDescription === 'string' && ui.longDescription.length > 0 && ui.longDescription.length <= 4000, 'OpenAI longDescription must be 1..4000 chars')
    check(typeof ui.developerName === 'string' && ui.developerName.length > 0 && ui.developerName.length <= 80, 'OpenAI developerName must be 1..80 chars')
    for (const k of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
      check(typeof ui[k] === 'string' && ui[k].startsWith('https://'), `OpenAI ${k} must be HTTPS`)
    }
    assertContained(openaiRoot, ui.logo, 'OpenAI logo')
    assertContained(openaiRoot, ui.composerIcon, 'OpenAI composerIcon')
  }
  check(Array.isArray(tests?.positive) && tests.positive.length === 5, 'OpenAI review must have 5 positive test cases')
  check(Array.isArray(tests?.negative) && tests.negative.length === 3, 'OpenAI review must have 3 negative test cases')
  check(oai?.review?.commerce === false, 'OpenAI review.commerce must be false')
}
if (openaiMcp) {
  const srv = openaiMcp.mcpServers?.signbento
  check(srv && srv.type === 'streamable-http' && srv.url === 'https://mcp.signbento.com/mcp/openai', 'OpenAI mcp.json must target https://mcp.signbento.com/mcp/openai via streamable-http')
  const auth = srv?.extensions?.['com.openai']?.auth
  check(Boolean(auth && ['none', 'oauth', 'mixed'].includes(auth.type)), 'OpenAI mcp.json missing extensions["com.openai"].auth.type')
  if (auth && (auth.type === 'oauth' || auth.type === 'mixed')) {
    check(typeof auth.authorizationUrl === 'string' && auth.authorizationUrl.startsWith('https://'), 'OpenAI mcp.json missing HTTPS authorizationUrl')
    check(typeof auth.tokenUrl === 'string' && auth.tokenUrl.startsWith('https://'), 'OpenAI mcp.json missing HTTPS tokenUrl')
    check(Boolean(auth.client && ['cimd', 'dcr', 'predefined'].includes(auth.client.mode)), 'OpenAI mcp.json missing client.mode')
    if (auth.client?.mode === 'dcr') {
      check(typeof auth.registrationUrl === 'string' && auth.registrationUrl.startsWith('https://'), 'OpenAI DCR requires HTTPS registrationUrl')
    }
  }
}

// 6. Skills validation + exact parity between Claude and OpenAI plugin folders
function listSkills(baseRel) {
  const skillsDir = join(repoRoot, baseRel, 'skills')
  check(existsSync(skillsDir), `missing skills dir: ${baseRel}/skills`)
  if (!existsSync(skillsDir)) return []
  return readdirSync(skillsDir)
    .filter((name) => statSync(join(skillsDir, name)).isDirectory())
    .sort()
}

const claudeSkills = listSkills('plugins/signbento')
const openaiSkills = listSkills('plugins/signbento-openai')
const codexSkills = listSkills('plugins/signbento-codex')
check(claudeSkills.length >= 1, 'no skills found in plugins/signbento/skills')
check(JSON.stringify(claudeSkills) === JSON.stringify(openaiSkills), `skills mismatch: claude=${claudeSkills.join(',')} vs openai=${openaiSkills.join(',')}`)
check(JSON.stringify(claudeSkills) === JSON.stringify(codexSkills), `skills mismatch: claude=${claudeSkills.join(',')} vs codex=${codexSkills.join(',')}`)
for (const skillName of claudeSkills) {
  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName), `skill folder not kebab-case: ${skillName}`)
  const aPath = join(repoRoot, 'plugins/signbento/skills', skillName, 'SKILL.md')
  const bPath = join(repoRoot, 'plugins/signbento-openai/skills', skillName, 'SKILL.md')
  const cPath = join(repoRoot, 'plugins/signbento-codex/skills', skillName, 'SKILL.md')
  check(existsSync(aPath) && existsSync(bPath) && existsSync(cPath), `missing SKILL.md for ${skillName}`)
  if (existsSync(aPath) && existsSync(bPath) && existsSync(cPath)) {
    const a = readFileSync(aPath, 'utf8')
    const b = readFileSync(bPath, 'utf8')
    const c = readFileSync(cPath, 'utf8')
    check(a === b && a === c, `skill content drifted across Claude/OpenAI/Codex copies: ${skillName}`)
    const fm = parseFrontmatter(a, `${skillName}/SKILL.md`)
    if (fm) {
      check(fm.name === skillName, `${skillName}/SKILL.md frontmatter name mismatch`)
      check(typeof fm.description === 'string' && fm.description.length >= 20, `${skillName}/SKILL.md description too short`)
    }
  }
}
notes.push(`Skills validated and synced (${claudeSkills.length}): ${claudeSkills.join(', ')}`)

// 7. Official MCP Registry (registry/server.json — 2025-12-11 schema)
const registryServer = readJson('registry/server.json')
if (registryServer) {
  check(typeof registryServer.name === 'string' && /^[a-z0-9.-]+\/[a-z0-9-]+$/.test(registryServer.name), 'registry/server.json name must be reverse-dns/slug')
  check(typeof registryServer.description === 'string' && registryServer.description.length > 0 && registryServer.description.length <= 100, `registry/server.json description must be 1..100 chars per 2025-12-11 schema (got ${registryServer.description?.length})`)
  check(typeof registryServer.version === 'string' && /^\d+\.\d+\.\d+/.test(registryServer.version), 'registry/server.json version must be semver')
  check(Array.isArray(registryServer.remotes) && registryServer.remotes.length === 1, 'registry/server.json must have 1 remote transport')
  if (Array.isArray(registryServer.remotes) && registryServer.remotes[0]) {
    check(registryServer.remotes[0].type === 'streamable-http', 'registry remote type must be streamable-http')
    check(registryServer.remotes[0].url === 'https://mcp.signbento.com/mcp', 'registry remote URL must be https://mcp.signbento.com/mcp')
  }
  notes.push(`Registry server.json description: ${registryServer.description?.length}/100 chars`)
}

// 8. Secret scan across all text files
for (const f of allFiles) {
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(extname(f.rel).toLowerCase())) continue
  const text = readFileSync(f.abs, 'utf8')
  check(
    !/(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|xox[baprs]-[A-Za-z0-9-]{10,})/i.test(text),
    `secret-like token found in ${f.rel}`,
  )
}

if (errors.length > 0) {
  for (const e of errors) process.stderr.write(`FAIL: ${e}\n`)
  process.exit(1)
}

process.stdout.write(`PASS: all validation checks succeeded (${allFiles.length} files checked)\n`)
for (const n of notes) process.stdout.write(`  - ${n}\n`)
