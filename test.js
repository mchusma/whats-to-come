import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, truncateSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { lint } from './lint.js'
import { repo } from './sync.js'
import { serve } from './server.js'

const sh = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' })
const put = (root, path, text) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text) }
const get = (root, path) => readFileSync(join(root, path), 'utf8')

// One "GitHub" and two computers.
function family(t) {
  const dir = mkdtempSync(join(tmpdir(), 'worlds-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  sh(dir, 'init', '-q', '--bare', '-b', 'main', 'hub')
  const clone = name => {
    sh(dir, 'clone', '-q', 'hub', name)
    const root = join(dir, name)
    sh(root, 'config', 'user.name', name); sh(root, 'config', 'user.email', name + '@example.test')
    sh(root, 'config', 'commit.gpgsign', 'false')
    sh(root, 'checkout', '-q', '-B', 'main')
    return root
  }
  const a = clone('a')
  put(a, '.gitignore', '.me\n')
  put(a, 'worlds/worlds.json', '["harrison","holden"]')
  for (const id of ['harrison', 'holden']) { put(a, `worlds/${id}/build.js`, 'empty'); put(a, `worlds/${id}/world.json`, `{"name":"${id} World"}`) }
  sh(a, 'add', '-A'); sh(a, 'commit', '-qm', 'start'); sh(a, 'push', '-q', 'origin', 'main')
  return { a, b: clone('b') }
}

test('two people build at once and both worlds reach both computers', async t => {
  const { a, b } = family(t)
  put(a, 'worlds/harrison/build.js', 'volcano'); put(b, 'worlds/holden/build.js', 'castle')
  put(b, 'shared/mine.js', 'not shared')
  await repo(a).share('harrison'); await repo(b).share('holden')
  put(a, 'worlds/harrison/build.js', 'bigger volcano') // unfinished work survives an update
  await repo(a).update()
  assert.equal(get(a, 'worlds/holden/build.js'), 'castle')
  assert.equal(get(a, 'worlds/harrison/build.js'), 'bigger volcano')
  assert.equal(get(b, 'worlds/harrison/build.js'), 'volcano')
  assert.ok(!existsSync(join(a, 'shared/mine.js')))
})

test('a clash on the same world keeps the local work', async t => {
  const { a, b } = family(t)
  put(a, 'worlds/harrison/build.js', 'one'); put(b, 'worlds/harrison/build.js', 'two')
  await repo(a).share('harrison')
  await assert.rejects(repo(b).share('harrison'), /safe here/)
  assert.equal(get(b, 'worlds/harrison/build.js'), 'two')
})

async function running(t, root) {
  const server = serve({ root })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  t.after(() => { server.close(); server.closeAllConnections() })
  const { port } = server.address()
  return { home: 'http://127.0.0.1:' + port, port }
}

test('other sites cannot ask, and private files stay private', async t => {
  const { a } = family(t)
  put(a, 'worlds/harrison/.env', 'KEY'); put(a, 'worlds/harrison/index.html', 'hi'); put(a, 'secret.json', '1')
  const { home, port } = await running(t, a)
  const raw = (path, host) => new Promise(done => request({ port, host: '127.0.0.1', path, headers: host ? { host } : {} }, r => { r.resume(); done(r.statusCode) }).end())
  put(a, '.me', 'harrison\n')
  assert.deepEqual(await (await fetch(home + '/api/me')).json(), { me: 'harrison' })
  assert.equal(await raw('/api/me', 'evil.test'), 403)
  assert.equal((await fetch(home + '/api/me', { method: 'POST', body: '{}' })).status, 404)
  for (const path of ['/worlds/harrison/.env', '/secret.json', '/.git/config', '/worlds/%2e%2e%2fsecret.json', '/worlds/..%2fsecret.json', '/worlds/%', '/worlds/harrison@1/.env', '/worlds/harrison@1/%2e%2e/%2e%2e/secret.json']) assert.ok(await raw(path) >= 400, path)
  assert.equal(await (await fetch(home + '/worlds/harrison')).text(), 'hi')
})

test('the map hears when any file of a land changes', async t => {
  const { a } = family(t)
  const { home } = await running(t, a)
  const lands = async () => (await (await fetch(home + '/api/lands')).json()).lands
  const before = await lands()
  assert.deepEqual(await lands(), before)
  assert.equal(before.harrison.mini, false)
  put(a, 'worlds/harrison/parts/tower.js', 'tall'); put(a, 'worlds/harrison/.hidden', 'x')
  const after = await lands()
  assert.equal(await (await fetch(`${home}/worlds/harrison@${after.harrison.hash}/parts/tower.js`)).text(), 'tall')
  assert.notEqual(after.harrison.hash, before.harrison.hash)
  assert.equal(after.holden.hash, before.holden.hash)
  put(a, 'worlds/harrison/NOTES.md', 'likes blue')
  assert.equal((await lands()).harrison.hash, after.harrison.hash)
  put(a, 'worlds/chris/city/a.js', "import '../web/three.js'; import { b } from './b.js'")
  assert.equal(await (await fetch(home + '/worlds/chris@1/city/a.js')).text(), "import '/worlds/chris/web/three.js'; import { b } from './b.js'")
})

// A small land that keeps every rule, though it comes close to breaking some.
function goodLand(t) {
  const { a } = family(t)
  put(a, 'worlds/harrison/build.js', `import { tower } from './parts/tower.js'
import { lands } from '../../shared/lands.js'
// Borrowed from '../holden/build.js' and https://example.com
const KEY = 'harrison.coins', half = 4 / 2 / 1, quote = /["'\`/]/
export async function build({ T, scene, say }) {
  localStorage.setItem(KEY, half)
  localStorage.getItem('whats-to-come.sunrise.1')
  localStorage.getItem(\`harrison.\${half}\`)
  say('It runs from "Holden" to worlds/holden and back')
  tower(\`\${lands.map(l => { return \`\${l.name}'s\` })}\`)
}
`)
  put(a, 'worlds/harrison/parts/tower.js', 'export function tower() {}')
  put(a, 'worlds/harrison/race.html', '<a href="../chris/web/">Back</a><script type="module" src="../../shared/travel.js"></script>')
  put(a, 'worlds/harrison/snow/place.json', '{ "name": "Snow Village" }')
  put(a, 'worlds/harrison/snow/build.js', "import '../parts/tower.js'\nexport function build() {}")
  put(a, 'worlds/chris/build.js', 'export function build() {}')
  put(a, 'worlds/holden/build.js', 'export function build() {}')
  sh(a, 'add', '-A'); sh(a, 'commit', '-qm', 'good'); sh(a, 'push', '-q', 'origin', 'main')
  put(a, '.me', 'harrison\n')
  return a
}

test('a land that keeps the rules passes', t => {
  const root = goodLand(t), { errors, warnings } = lint({ root })
  assert.deepEqual([errors, warnings], [[], []])
})

test('each broken rule is found, with its line', t => {
  const root = goodLand(t), code = 'worlds/harrison/more.js'
  // Joined here so that this file never looks like it holds a key.
  const key = 'sk-' + 'ant-' + 'a1'.repeat(20)
  const cases = [
    [code, 'export const a = 1\nexport function b( {', 2, /does not run/],
    ['worlds/harrison/snow/build.js', 'function build() {}', 1, /export function build/],
    [code, "\nimport { a } from '../holden/build.js'", 2, /Holden's land/],
    [code, "fetch('../../holden/a.json')", 1, /Holden's land/],
    [code, "new URL('/worlds/holden/a.png', location)", 1, /Holden's land/],
    ['worlds/harrison/snow/a.html', '<p>\n<img src="../../holden/a.png">', 2, /Holden's land/],
    [code, "import 'https://esm.sh/three'", 1, /from the web/],
    ['worlds/harrison/a.html', '<script src="https://cdn.test/a.js"></script>', 1, /from the web/],
    [code, "\n\nawait import('three')", 3, /package/],
    [code, "const a = '/Users/someone/cat.png'", 1, /one computer/],
    [code, "localStorage.setItem('coins', 1)", 1, /"harrison\.coins"/],
    [code, "const K = 'coins'\nlocalStorage.getItem(K)", 2, /"harrison\.coins"/],
    [code, 'localStorage.clear()', 1, /everyone's/],
    ['worlds/harrison/a.json', '{\n  "a": 1,\n}', 3, /JSON/],
    ['worlds/harrison/snow/place.json', '{ "at": [0, 0] }', 1, /no name/],
    ['worlds/harrison/.env.local', 'A=1', 1, /passwords or keys/],
    ['worlds/harrison/NOTES.md', 'hi\n' + key, 2, /secret key/],
    ['worlds/harrison/a.txt', '-----BEGIN ' + 'PRIVATE KEY-----', 1, /secret key/],
    ['shared/lands.js', 'export const lands = []', 1, /outside worlds\/harrison/],
    ['worlds/holden/build.js', 'export function build() { /* mine */ }', 1, /outside worlds\/harrison/],
  ]
  for (const [file, text, line, says] of cases) {
    const was = existsSync(join(root, file)) && get(root, file)
    put(root, file, text)
    const { errors } = lint({ root, land: 'harrison' })
    assert.equal(errors.length, 1, `${file}: ${text}\n${JSON.stringify(errors)}`)
    assert.deepEqual([errors[0].file, errors[0].line], [file, line], text)
    assert.match(errors[0].text, says)
    if (was === false) rmSync(join(root, file)); else put(root, file, was)
  }
  put(root, 'worlds/harrison/film.mp4', ''); truncateSync(join(root, 'worlds/harrison/film.mp4'), 51 * 1024 * 1024)
  assert.match(lint({ root }).errors[0].text, /51 MB/)
  rmSync(join(root, 'worlds/harrison/film.mp4'))
  // Work already committed counts as well, because sharing sends every commit. Chris may change anything.
  put(root, 'shared/lands.js', 'export const lands = []'); sh(root, 'add', '-A'); sh(root, 'commit', '-qm', 'stray')
  assert.equal(lint({ root }).errors.length, 1)
  put(root, '.me', 'chris\n')
  assert.deepEqual(lint({ root }).errors, [])
})

test('advice is given without getting in the way', t => {
  const root = goodLand(t)
  put(root, 'worlds/harrison/more.js', `export function more({ T, scene }) {
  console.log('hi')
  for (let i = 0; i < 80; i++) { const m = new T.Mesh(); scene.add(m) }
  scene.add(new T.PointLight(), new T.PointLight(), new T.SpotLight())
${'\n'.repeat(600)}}`)
  const { errors, warnings } = lint({ root })
  assert.deepEqual(errors, [])
  assert.deepEqual(warnings.map(w => w.line), [1, 2, 3, 4])
})

test('a land with a mistake is not shared', t => {
  const root = goodLand(t), before = sh(root, 'rev-parse', 'origin/main')
  for (const file of ['sync.js', 'lint.js']) copyFileSync(join(import.meta.dirname, file), join(root, file))
  put(root, 'package.json', '{ "type": "module" }')
  sh(root, 'add', '-A'); sh(root, 'commit', '-qm', 'tools'); sh(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD')
  put(root, 'worlds/harrison/more.js', 'oops(')
  const { status, stderr } = spawnSync(process.execPath, ['sync.js'], { cwd: root, encoding: 'utf8' })
  assert.equal(status, 1)
  assert.match(stderr, /Not shared yet[\s\S]*worlds\/harrison\/more\.js:1/)
  assert.equal(sh(root, 'ls-remote', 'origin', 'main').slice(0, 40), before.trim())
})
