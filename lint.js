// Checks that a land keeps to the island's rules, before it goes to everyone else.
//   npm run lint              the whole island
//   npm run lint harrison     one land, with its neighborhoods
// Errors stop a share. Warnings are only advice. The rules are in AGENTS.md.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const MB = 1024 * 1024
const gameKey = 'whats-to-come.sunrise.1'
const secrets = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /(?<![\w-])sk-[\w-]{24,}/, /\bAKIA[0-9A-Z]{16}\b/, /\bgh[pousr]_\w{36}/, /\bgithub_pat_\w{40}/, /\bAIza[\w-]{35}/, /\bxox[abprs]-[\w-]{20,}/]
const elsewhere = /^(?:file:\/\/)?(?:\/(?:Users|home|Volumes|private|tmp)\/[^/]|\/?[A-Za-z]:[\\/](?!\/))/

// lint({ land }) gives { errors, warnings, files }. Each problem is { file, line, text }.
export function lint({ root = import.meta.dirname, land } = {}) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] })
  const names = text => text.split('\0').filter(Boolean)
  const errors = [], warnings = []
  const tell = (list, file, line, text) => list.push({ file, line, text })

  const inside = file => /^worlds\/([^/]+)\//.exec(file)?.[1]
  // Files git ignores, such as .me and .env, are never shared, so they are left alone.
  const every = [...new Set(names(git('ls-files', '-z', '-c', '-o', '--exclude-standard')))].filter(f => statSync(join(root, f), { throwIfNoEntry: false })?.isFile())
  const lands = new Set(every.map(inside).filter(Boolean))
  if (land && !lands.has(land)) throw new Error(`There is no land called "${land}". The lands are ${[...lands].join(', ')}.`)
  const files = land ? every.filter(f => inside(f) === land) : every
  const places = files.filter(f => /^worlds\/[^/]+\/[^/]+\/place\.json$/.test(f)).map(f => dirname(f))
  const lights = {}, scripts = []
  const me = existsSync(join(root, '.me')) ? readFileSync(join(root, '.me'), 'utf8').trim() : ''

  for (const file of files) {
    const own = inside(file), size = statSync(join(root, file)).size, name = basename(file)
    if (size > 50 * MB) { tell(errors, file, 1, `This file is ${Math.round(size / MB)} MB, and GitHub takes up to 50. Make it smaller.`); continue }
    if (own && size > 5 * MB) tell(warnings, file, 1, `This file is ${Math.round(size / MB)} MB, so the land will load slowly. A smaller one would help.`)
    if (/^\.env($|\.(?!example$))/.test(name) || /\.(pem|key|p12)$/.test(name) || /^id_(rsa|ed25519|ecdsa)$/.test(name)) {
      tell(errors, file, 1, 'This file is for passwords or keys, and strangers can read what is shared. Move it out of this folder.')
      continue
    }
    if (!/\.(m?js|ts|json|html|css|md|txt|ya?ml|toml|gd|py|sh|example)$/.test(name)) continue
    const text = readFileSync(join(root, file), 'utf8')
    const lineAt = i => text.slice(0, i).split('\n').length
    for (const secret of secrets) {
      const at = text.search(secret)
      if (at >= 0) tell(errors, file, lineAt(at), 'This looks like a secret key, and strangers can read what is shared. Take it out, then make a new one where it came from.')
    }

    if (name.endsWith('.json')) {
      try {
        const data = JSON.parse(text)
        if (places.includes(dirname(file)) && name === 'place.json' && !(typeof data?.name === 'string' && data.name.trim())) tell(errors, file, 1, 'This neighborhood has no name. Add one, such as "name": "Snow Village".')
      } catch (e) { tell(errors, file, Number(/line (\d+)/.exec(e.message)?.[1] ?? 1), `This JSON is broken: ${e.message}. Look for a missing comma, quote or bracket.`) }
      continue
    }
    const js = /\.m?js$/.test(name)
    if (js) scripts.push(file)
    if (!own || !js && !/\.(html|css)$/.test(name)) continue

    const { code, strings } = js ? read(text) : page(text)
    // Chris Land holds the game itself, which has to visit every land and keep its own saves.
    const game = file.startsWith('worlds/chris/web/')
    for (const { value, at, kind } of strings) {
      const line = lineAt(at)
      if (kind === 'import' && /^(https?:)?\/\//.test(value)) tell(errors, file, line, `This loads code from the web (${value.slice(0, 80)}). Save a copy in this land and load that, so it always works.`)
      else if (kind === 'import' && js && !/^(\.{0,2}\/|node:|data:|blob:)/.test(value)) tell(errors, file, line, `"${value}" is a package that needs installing, and the island has none. Use the helpers build gets, or a file in this land.`)
      else if (elsewhere.test(value)) tell(errors, file, line, `"${value.slice(0, 80)}" is a place on one computer. Copy the file into this land and use a path that starts with ./`)
      else if (!game) {
        const other = reach(value, file, own, lands)
        if (other) tell(errors, file, line, `This uses a file from ${other}'s land, which its owner may change. Copy the file into worlds/${own}/ and use the copy.`)
      }
    }
    if (!game) for (const { key, at } of keys(code, strings)) {
      if (key === null) tell(errors, file, lineAt(at), `localStorage.clear() wipes everyone's saved games. Remove this land's own keys one at a time.`)
      else if (key !== gameKey && !key.startsWith(own)) tell(errors, file, lineAt(at), `The saved name "${key}" could clash with another land. Start it with "${own}.", such as "${own}.${key || 'coins'}".`)
    }

    if (!js) continue
    const home = places.find(p => file.startsWith(p + '/')) ?? 'worlds/' + own
    if (file === home + '/build.js' && !/\bexport\s+(async\s+)?(function|const|let)\s+build\b|\bexport\s*\{[^}]*\bbuild\b/.test(code)) tell(errors, file, 1, 'The game cannot find this place. It needs a line that starts with: export function build({ blocks, land }) {')
    // The game and its tests are big on purpose.
    if (game || /^worlds\/chris\/(test|src)\//.test(file)) continue
    const lines = text.split('\n').length
    if (lines > 600) tell(warnings, file, 1, `This file has ${lines} lines. Splitting it into a few files makes it easier to change.`)
    for (const m of code.matchAll(/\bconsole\.log\(/g)) tell(warnings, file, lineAt(m.index), 'A console.log is left over from testing. It can go.')
    for (const m of code.matchAll(/\bnew\s+(?:\w+\.)?(?:Point|Spot|Directional|RectArea|Hemisphere|Ambient)Light\(/g)) (lights[home] ??= []).push({ file, line: lineAt(m.index) })
    for (const { at, count } of loops(code)) tell(warnings, file, lineAt(at), `This makes about ${count} separate meshes. One InstancedMesh draws them all at once and keeps the island fast.`)
  }
  for (const list of Object.values(lights)) if (list.length > 2) tell(warnings, list[2].file, list[2].line, `This place has ${list.length} real lights, and each one slows it down. Keep two, and use real('lamp') for things that only need to glow.`)

  for (const { file, line, message } of broken(root, scripts)) tell(errors, file, line, `This file does not run: ${message}. Look for a missing bracket, comma or quote on this line or just above it.`)
  for (const file of strays()) tell(errors, file, 1, `This is outside worlds/${me}/, the land of whoever uses this computer. Put it back how it was, or move your part into worlds/${me}/. If the island needs it, ask Chris.`)

  // Everything here that GitHub does not have yet, except what is in this person's own land.
  function strays() {
    if (!me || me === 'chris') return []
    let base = 'HEAD'
    try { base = git('merge-base', 'HEAD', 'origin/main').trim() } catch { /* Nothing has been fetched yet. */ }
    return [...new Set([...names(git('diff', '--name-only', '--no-renames', '-z', base)), ...names(git('ls-files', '-z', '-o', '--exclude-standard'))])]
      .filter(f => !f.startsWith(`worlds/${me}/`) && f !== '.claude/settings.local.json')
  }
  const order = (a, b) => a.file.localeCompare(b.file) || a.line - b.line
  return { errors: errors.sort(order), warnings: warnings.sort(order), files: files.length }
}

// Splits JavaScript into its strings and the rest. In code, the insides of comments, strings and patterns become spaces, so places still line up.
function read(text) {
  const code = text.split(''), strings = [], open = []
  const blank = (from, to) => { for (let k = from; k < Math.min(to, text.length); k++) if (code[k] !== '\n') code[k] = ' ' }
  // The code just before a quote or a slash decides what it means.
  const before = at => { while (at && /\s/.test(code[at - 1])) at--; return code.slice(Math.max(0, at - 12), at).join('') }
  let i = 0
  const string = (quote, from) => {
    let k = from
    while (k < text.length && text[k] !== quote && !(quote === '`' ? text.startsWith('${', k) : text[k] === '\n')) k += text[k] === '\\' ? 2 : 1
    strings.push({ value: text.slice(from, k), at: from, kind: /(^|[^.\w])(from|import|import\s*\()$/.test(before(from - 1)) ? 'import' : 'text' })
    blank(from, k)
    if (text[k] === '$') { open.push(0); i = k + 2 } else i = k + 1
  }
  while (i < text.length) {
    const c = text[i], two = text.slice(i, i + 2)
    if (two === '//' || two === '/*') {
      const end = two === '//' ? text.indexOf('\n', i) : text.indexOf('*/', i + 2) + 2
      const to = end < i + 2 ? text.length : end
      blank(i, to); i = to
    } else if (/["'`]/.test(c)) string(c, i + 1)
    else if (c === '/' && /^$|[(,=:[!&|?{};+\-*%~^<>]$|\b(return|typeof|case|in|of|do|else|void|yield|await)$/.test(before(i))) {
      let k = i + 1, set = false
      while (k < text.length && text[k] !== '\n' && (set || text[k] !== '/')) { if (text[k] === '\\') k++; else if (text[k] === '[') set = true; else if (text[k] === ']') set = false; k++ }
      blank(i + 1, k); i = k + 1
    } else if (c === '}' && open.at(-1) === 0) { open.pop(); string('`', i + 1) }
    else {
      if (open.length) open[open.length - 1] += c === '{' ? 1 : c === '}' ? -1 : 0
      i++
    }
  }
  return { code: code.join(''), strings }
}

// The same for a web page or a style sheet: its scripts, and the files it points at.
function page(text) {
  const clean = text.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
  const strings = []
  let code = text.replace(/[^\n]/g, ' ')
  for (const m of clean.matchAll(/<(\w+)\b[^>]*?\b(src|href)\s*=\s*(["'])(.*?)\3/gi)) strings.push({ value: m[4], at: m.index, kind: m[1].toLowerCase() === 'script' ? 'import' : 'text' })
  for (const m of clean.matchAll(/url\(\s*["']?([^"')]+)/g)) strings.push({ value: m[1], at: m.index, kind: 'text' })
  for (const m of text.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)) {
    const at = m.index + m[1].length, part = read(m[2])
    code = code.slice(0, at) + part.code + code.slice(at + m[2].length)
    strings.push(...part.strings.map(s => ({ ...s, at: s.at + at })))
  }
  return { code, strings }
}

// Whose land a path goes to, if it is someone else's. A link back to the game is fine.
function reach(value, file, own, lands) {
  const path = value.replace(/[?#].*$/s, '').replace(/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//, '/')
  let to
  if (/^\.\.?\//.test(path)) {
    const full = posix.join(posix.dirname(file), path)
    if (full.startsWith(`worlds/${own}/`)) return
    // Some paths start from the page the game is on, not from the file.
    to = /^worlds\/(.+)/.exec(full)?.[1] ?? path.replace(/^(\.\.?\/)+(worlds\/)?/, '')
  } else to = /^\/?worlds\/(.+)/.exec(path)?.[1]
  const [, id, rest = ''] = /^([\w-]+)(?:@[^/]*)?(?:\/(.*))?$/s.exec(to ?? '') ?? []
  if (!lands.has(id) || id === own || id === 'chris' && /^web\/?(index\.html)?$/.test(rest)) return
  return id[0].toUpperCase() + id.slice(1)
}

// Every name a file saves under, when it is written plainly enough to know.
function keys(code, strings) {
  const found = [], textAt = at => strings.find(s => s.at === at + 1)?.value
  for (const m of code.matchAll(/\blocalStorage\s*(?:\.\s*(?:(clear)\s*\(|(?:getItem|setItem|removeItem)\s*\(\s*|(?!getItem|setItem|removeItem|key\b|length\b)(\w+))|\[\s*)/g)) {
    const at = m.index, end = at + m[0].length
    if (m[1]) found.push({ key: null, at })
    else if (m[2]) found.push({ key: m[2], at })
    else if (/["'`]/.test(code[end])) { const key = textAt(end); if (key || code[end] !== '`') found.push({ key: key ?? '', at }) }
    else {
      // A name such as KEY. It counts when the file sets it once, to plain text.
      const name = /^[\w$]+(?=\s*[,)\]])/.exec(code.slice(end))?.[0]
      const set = name ? [...code.matchAll(new RegExp(`(?<![\\w$.])${name.replaceAll('$', '\\$')}\\s*=(?![=>])\\s*`, 'g'))] : []
      const from = set.length === 1 ? set[0].index + set[0][0].length : -1
      const key = /["'`]/.test(code[from]) ? textAt(from) : ''
      if (key) found.push({ key, at })
    }
  }
  return found
}

// Loops with a plain number of turns that make a mesh on every one.
function loops(code) {
  const found = []
  for (const m of code.matchAll(/\bfor\s*\(\s*let\s+(\w+)\s*=\s*0\s*[;,][^;{}]*?\b\1\s*<\s*(\d+)\s*;\s*(?:\1\+\+|\+\+\1)\s*\)\s*/g)) {
    const from = m.index + m[0].length
    let end = from, deep = 0
    if (code[from] === '{') do { deep += code[end] === '{' ? 1 : code[end] === '}' ? -1 : 0; end++ } while (deep && end < code.length)
    else end = (code.slice(from).search(/[;\n]/) + 1 || Infinity) + from
    const body = code.slice(from, end)
    if (+m[2] > 30 && /\bnew\s+(?:\w+\.)?Mesh\(/.test(body) && !/\b(if|continue|break|merge\w*)\b|=>/.test(body)) found.push({ at: m.index, count: +m[2] })
  }
  return found
}

// Reads every script the way the browser does, without running it. Node needs a switch for that, so it happens in a second Node.
function broken(root, files) {
  if (!files.length) return []
  const out = execFileSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', fileURLToPath(import.meta.url), '--parse'], { cwd: root, input: JSON.stringify(files), encoding: 'utf8', maxBuffer: 1e8, env: { ...process.env, NODE_OPTIONS: '' } })
  // That says what is wrong but not where, so each broken file is asked about once more.
  return JSON.parse(out).map(({ file, message }) => {
    const { stderr } = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(join(root, file), 'utf8'), encoding: 'utf8' })
    return { file, message, line: Number(/^\[?\w+\]?:(\d+)$/m.exec(stderr)?.[1] ?? 1) }
  })
}
function parse(files) {
  const bad = []
  for (const file of files) {
    const text = readFileSync(file, 'utf8').replace(/^#!.*/, '')
    try { new vm.SourceTextModule(text, { identifier: file }) } catch (e) {
      // An older kind of script is fine too, if a page loads it.
      try { new vm.Script(text) } catch { bad.push({ file, message: e.message }) }
    }
  }
  return bad
}

export const show = ({ file, line, text }) => `${file}:${line}\n  ${text}`

if (import.meta.main) {
  const word = process.argv[2]
  if (word === '--parse') console.log(JSON.stringify(parse(JSON.parse(readFileSync(0, 'utf8')))))
  else try {
    const { errors, warnings, files } = lint({ land: word?.split('/')[0] })
    if (warnings.length) console.log(`Worth a look:\n\n${warnings.map(show).join('\n')}\n`)
    if (errors.length) {
      console.error(`Fix before sharing:\n\n${errors.map(show).join('\n')}\n`)
      process.exitCode = 1
    } else console.log(`All good. ${files} files keep to the island's rules.`)
  } catch (e) { console.error(e.message); process.exitCode = 1 }
}
