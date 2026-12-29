// Tries a land without a browser: node .claude/skills/check-my-land/check.mjs harrison
// A neighborhood goes by its land and folder: brooke/stars-hollow
// It reads every script, runs build() with the game's own helpers, plays ten seconds, walks around and presses
// every button. Problems come out as plain lines. Add --json for a program. --blocks lists every ready-made block,
// and --recipes tries all the code in the skills, which is worth doing after the game's helpers change.
//
// The land's code runs in a second Node with nothing to break: it can read the game's files, and cannot write,
// start programs or use the network.
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = import.meta.dirname
export const home = join(here, '../../..')

function run(args, seconds, signal) {
  return new Promise(done => {
    let out = '', err = ''
    // Nothing from this computer's settings is passed on.
    const child = spawn(process.execPath, args, { env: { NO_COLOR: '1' }, stdio: ['ignore', 'pipe', 'pipe'], timeout: seconds * 1000, killSignal: 'SIGKILL', signal })
    child.stdout.on('data', d => { if (out.length < 2e6) out += d })
    child.stderr.on('data', d => { err = (err + d).slice(0, 20_000) })
    child.on('error', e => done({ code: 1, out, err: e.message }))
    child.on('close', (code, killed) => done({ code, killed, out, err }))
  })
}
function scripts(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(f => {
    const path = join(folder, f.name)
    if (f.name.startsWith('.') || f.name === 'node_modules') return []
    return f.isDirectory() ? scripts(path) : f.isFile() && ['.js', '.mjs'].includes(extname(f.name)) ? [path] : []
  })
}
const locked = root => ['--permission', '--allow-fs-read=' + join(root, 'shared') + '/*', '--allow-fs-read=' + join(root, 'worlds') + '/*',
  '--allow-fs-read=' + join(here, '..') + '/*', '--allow-fs-read=' + join(root, 'package.json'), '--no-warnings', '--max-old-space-size=1500', join(here, 'inside.mjs')]

// { ok, problems: [text], notes: [text], pieces }
export async function check(id, { root = home, signal } = {}) {
  root = realpathSync(root)
  if (!/^[a-z][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)?$/.test(id) || !existsSync(join(root, 'worlds', id))) throw new Error('There is no land or neighborhood called ' + id)
  const folder = join(root, 'worlds', id), problems = [], notes = []
  if (!existsSync(join(folder, 'build.js'))) return { ok: false, problems: ['build.js is missing'], notes }
  // Chris Land holds the whole game, so only its own land files are read there.
  const list = id === 'chris' ? ['build.js', 'mini.js'].map(f => join(folder, f)).filter(existsSync).concat(existsSync(join(folder, 'city')) ? scripts(join(folder, 'city')) : []) : scripts(folder)
  for (const file of list) {
    if (statSync(file).size > 3e6) continue
    const { code, err } = await run(['--check', file], 20, signal)
    if (code) problems.push(relative(folder, file) + ' is not finished code: ' + err.replaceAll(folder + '/', '').replaceAll('file://', '').split('\n').filter(l => l.trim() && !/^\s+at |^Node\.js/.test(l)).slice(0, 5).join(' | '))
  }
  if (id.includes('/')) problems.push(...card(folder))
  if (problems.length) return { ok: false, problems, notes }
  const { out, err, killed } = await run([...locked(root), root, id], 25, signal)
  const line = out.split('\n').findLast(l => l.startsWith('RESULT '))
  if (!line) problems.push(killed ? 'build() never finished. Look for a loop that does not end.' : 'The land stopped the checker: ' + err.slice(0, 600))
  else {
    const got = JSON.parse(line.slice(7))
    problems.push(...got.problems); notes.push(...got.notes)
    return { ok: !problems.length, problems, notes, pieces: got.pieces }
  }
  return { ok: false, problems, notes }
}
// What place.json says about a neighborhood.
function card(folder) {
  let c
  try { c = JSON.parse(readFileSync(join(folder, 'place.json'), 'utf8')) } catch (e) { return ['place.json is missing or not finished: ' + e.message] }
  const wrong = []
  if (typeof c?.name !== 'string' || !c.name.trim()) wrong.push('place.json needs a "name"')
  if (!Array.isArray(c?.at) || c.at.length !== 2 || !c.at.every(n => Number.isFinite(n) && Math.abs(n) <= 1)) wrong.push('place.json needs "at": [x, z], each from -1 to 1')
  const roads = c?.roads ?? {}, real = to => typeof to === 'string' && /^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(to) && existsSync(join(folder, '../..', to))
  if (typeof roads !== 'object' || Array.isArray(roads)) wrong.push('"roads" in place.json looks like { "west": "harrison" }')
  else for (const [way, to] of Object.entries(roads)) {
    if (!['west', 'east', 'north'].includes(way)) wrong.push(`A road in place.json can go west, east or north, not "${way}"`)
    else if (!real(to)) wrong.push(`The road ${way} in place.json goes to "${to}", which does not exist`)
  }
  return wrong
}
// The neighborhoods inside a land, by folder name.
export function places(id, root = home) {
  const folder = join(root, 'worlds', id)
  return readdirSync(folder, { withFileTypes: true }).filter(f => f.isDirectory() && existsSync(join(folder, f.name, 'place.json'))).map(f => f.name)
}
// Every block there is right now: [{ name, group, about, options, size }]
export async function blocks({ root = home } = {}) {
  root = realpathSync(root)
  const { out } = await run([...locked(root), root, '--blocks'], 60)
  const line = out.split('\n').findLast(l => l.startsWith('RESULT '))
  return line ? JSON.parse(line.slice(7)).blocks : []
}

// Every ```js piece in the skills, run in a land of its own.
export async function recipes() {
  const skills = join(here, '..'), all = []
  for (const name of readdirSync(skills)) {
    const file = join(skills, name, 'SKILL.md')
    if (!existsSync(file)) continue
    const count = readFileSync(file, 'utf8').split('\n```js\n').length - 1
    for (let n = 0; n < count; n++) {
      const { out, err } = await run([...locked(home), home, 'cole', file, String(n)], 25)
      const line = out.split('\n').findLast(l => l.startsWith('RESULT ')), got = line ? JSON.parse(line.slice(7)) : { problems: [err.slice(0, 300) || 'never finished'], notes: [] }
      all.push({ name: `${name} ${n + 1}`, ...got })
    }
  }
  return all
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const words = process.argv.slice(2), json = words.includes('--json')
  if (words.includes('--blocks')) {
    const list = await blocks()
    if (json) console.log(JSON.stringify(list))
    else for (const group of new Set(list.map(b => b.group))) {
      console.log('\n' + group.toUpperCase())
      for (const b of list.filter(b => b.group === group)) console.log(`  ${b.name}  (${b.size.join(' x ')} m)  ${b.about}${Object.keys(b.options).length ? '  ' + JSON.stringify(b.options) : ''}`)
    }
  } else if (words.includes('--recipes')) {
    for (const r of await recipes()) {
      console.log(`${r.problems.length ? 'BROKEN' : 'works '}  ${r.name}  ${[...r.problems, ...r.notes, r.pieces ?? ''].join(' | ')}`)
      if (r.problems.length) process.exitCode = 1
    }
  } else {
    const id = words.find(w => !w.startsWith('-'))
    if (!id) { console.error('Which land? For example: node .claude/skills/check-my-land/check.mjs harrison'); process.exit(2) }
    const r = await check(id)
    if (json) console.log(JSON.stringify(r))
    else {
      for (const p of r.problems) console.log('BROKEN  ' + p)
      for (const n of r.notes) console.log('note    ' + n)
      console.log(r.ok ? 'It loads and runs.' + (r.pieces ? ' ' + r.pieces : '') : 'Fix these first.')
    }
    process.exitCode = r.ok ? 0 : 1
  }
}
