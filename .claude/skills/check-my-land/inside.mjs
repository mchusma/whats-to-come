// The locked room for check.mjs. Not for running by hand.
import { registerHooks } from 'node:module'
import { readFileSync, writeSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 'brooke', or 'brooke/stars-hollow' for a neighborhood.
const [root, which, book, page] = process.argv.slice(2), [id, place] = which.split('/')
const problems = [], notes = [], url = path => pathToFileURL(join(root, path)).href
const land = url('worlds/' + which + '/'), owner = url('worlds/' + id + '/'), web = url('worlds/chris/web/'), allowed = [url('worlds/'), url('shared/')]
const exit = process.exit.bind(process)
const finish = more => { writeSync(1, '\nRESULT ' + JSON.stringify({ problems: [...new Set(problems)].slice(0, 12), notes: [...new Set(notes)].slice(0, 12), ...more }) + '\n'); exit(0) }
const short = e => {
  const where = /worlds\/[a-z]+\/(?!web\/)([\w./-]+\.m?js)[^:]*:(\d+)/.exec(e?.stack ?? '')
  return String(e?.message ?? e).replaceAll(url(''), '').split('\n')[0] + (where ? ` (${where[1]}, line ${where[2]})` : '')
}
process.on('exit', code => { if (code === 13) writeSync(1, '\nRESULT ' + JSON.stringify({ problems: ['build() waits for something that never comes. Look at each await'], notes: [] }) + '\n') })
process.on('uncaughtException', e => problems.push(short(e)))
process.on('unhandledRejection', e => problems.push(short(e)))

// Only the island's own files can be imported. The page-only parts are replaced.
const travel = 'data:text/javascript,' + encodeURIComponent(`
  export const passport={name:'',color:'#ff8a3d',bag:[],from:null};export const worlds=[];export const here=null
  export const give=t=>{passport.bag.push(t)},go=()=>{},savePassport=()=>{},enterLand=()=>{},computer=async()=>({}),landError=m=>globalThis.__broke(m)`)
registerHooks({
  resolve(what, context, next) {
    if (/(^|\/)shared\/travel\.js/.test(what)) return { url: travel, shortCircuit: true }
    if (what === travel) return { url: travel, shortCircuit: true }
    let to
    try { to = new URL(what, context.parentURL) } catch { throw new Error(`'${what}' cannot be imported. There are no packages here, only files next to yours`) }
    to.search = ''
    if (to.protocol !== 'file:' || !allowed.some(a => to.href.startsWith(a))) throw new Error(`'${what}' cannot be imported from here`)
    const theirs = /\/worlds\/([a-z]+)\//.exec(to.href)?.[1], mine = context.parentURL?.startsWith(owner)
    if (mine && theirs && theirs !== id) notes.push(`It imports ${what} from another land. Copy the file here instead, because its owner may change it`)
    return next(to.href, context)
  },
  // A recipe from a skill takes the place of the land's build.js. Lines without a build() get one around them.
  load(what, context, next) {
    if (!book || what !== land + 'build.js') return next(what, context)
    const code = readFileSync(book, 'utf8').split('\n```js\n')[+page + 1].split('\n```')[0]
    const names = 'T, scene, hero, clay, land, nature, blocks, real, weather, person, crowd, every, touch, use, solid, say, clock, sky, view, page, give, passport'
    return { format: 'module', shortCircuit: true, source: /export function build|export async function build/.test(code) ? code : `export function build({ ${names} }) {\n${code}\n}` }
  },
})

// Just enough of a browser for pictures and colors to be asked for. None are drawn.
const nothing = () => {}
const soft = extra => new Proxy(Object.assign(function () {}, extra), {
  get: (o, k) => k in o ? o[k] : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : (o[k] = soft()),
  set: (o, k, v) => { o[k] = v; return true }, apply: () => soft(), construct: () => soft(),
})
const element = tag => {
  const e = soft({ style: {}, dataset: {}, width: 300, height: 150, tagName: String(tag).toUpperCase(), addEventListener: nothing, removeEventListener: nothing, append: nothing, appendChild: nothing, remove: nothing, setAttribute: nothing })
  e.decode = e.play = async () => {}
  // A picture 'arrives' at once, so nothing waits for it.
  if (tag === 'img') {
    const loaded = []
    e.addEventListener = (type, fn) => { if (type === 'load') loaded.push(fn) }
    Object.defineProperty(e, 'src', { get: () => '', set: () => queueMicrotask(() => { for (const fn of loaded) fn.call(e, { target: e }); if (Object.hasOwn(e, 'onload')) e.onload?.({ target: e }) }) })
  }
  e.getContext = kind => kind === '2d' ? soft({
    canvas: e, measureText: t => ({ width: String(t).length * 20 }),
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(128) }),
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
  }) : null
  return e
}
const events = { addEventListener: nothing, removeEventListener: nothing, dispatchEvent: nothing }
const store = new Map(), kept = { getItem: k => store.get(String(k)) ?? null, setItem: (k, v) => { store.set(String(k), String(v)); if (!String(k).startsWith(id + '.')) notes.push(`localStorage key '${k}' should start with '${id}.'`) }, removeItem: k => store.delete(String(k)), clear: () => store.clear(), key: () => null, get length() { return store.size } }
const quiet = Object.assign(soft(), { currentTime: 0, sampleRate: 44100, destination: soft(), createBuffer: (n, l) => ({ getChannelData: () => new Float32Array(l) }) })
const fakes = {
  document: { ...events, createElement: element, createElementNS: (_, t) => element(t), getElementById: () => element('div'), querySelector: () => element('div'), querySelectorAll: () => [], body: element('body'), head: element('head'), documentElement: element('html'), fonts: { load: async () => [], ready: Promise.resolve(), add: nothing } },
  location: { href: 'http://localhost/worlds/chris/web/', origin: 'http://localhost', pathname: '/worlds/chris/web/', search: '', hash: '' },
  navigator: { userAgent: '', maxTouchPoints: 0, language: 'en', hardwareConcurrency: 8 }, localStorage: kept, sessionStorage: kept,
  matchMedia: () => ({ matches: false, ...events }), innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, ...events,
  requestAnimationFrame: () => 0, cancelAnimationFrame: nothing, Image: function () { return element('img') }, Audio: function () { return Object.assign(element('audio'), { play: async () => {}, pause: nothing }) },
  AudioContext: function () { return quiet }, webkitAudioContext: function () { return quiet }, fetch: async () => { throw new Error('offline') },
  WebSocket: undefined, EventSource: undefined, XMLHttpRequest: undefined, alert: nothing,
}
for (const [k, value] of Object.entries(fakes)) Object.defineProperty(globalThis, k, { value, writable: true, configurable: true })
globalThis.window = globalThis.self = globalThis
console.log = console.info = console.debug = nothing
console.error = (...a) => { const t = a.map(x => x?.message ?? String(x)).join(' '); if (/^THREE\./.test(t)) problems.push(t.slice(0, 220)) }
console.warn = (...a) => { const t = a.map(x => x?.message ?? String(x)).join(' '); if (/there is no|is not a (piece|material)|does not know|could not be made/.test(t)) notes.push(t.replace(/^\[\w+\] /, '').slice(0, 220)) }
globalThis.__broke = nothing
// The land must not find a way to the rest of the computer.
delete globalThis.process
delete globalThis.Buffer

const T = await import(web + 'vendor/three.js').catch(() => null)
let host, kits
try {
  kits = await import(web + 'blocks.js'); await kits.loadBlocks()
  if (which !== '--blocks') host = await import(web + 'land-host.js')
} catch (e) { notes.push('The game itself does not load here, so build() was not tried: ' + short(e)) }
if (which === '--blocks') finish({ blocks: kits?.blockList() ?? [] })
if (!host || !T) {
  try { const m = await import(land + 'build.js'); if (typeof m.build !== 'function') problems.push('build.js needs: export function build({ ... }) { }') } catch (e) { problems.push(short(e)) }
  finish()
}

// The real helpers, on an empty land, with nobody watching.
globalThis.__broke = m => problems.push(String(m).split('\n')[0].replaceAll(url(''), '').slice(0, 300) + (/worlds\/[a-z]+\/(?!web\/)([\w./-]+\.m?js)[^:]*:(\d+)/.exec(m)?.slice(1).join(', line ').replace(/^/, ' (').concat(')') ?? ''))
try {
  const scene = new T.Scene(), group = new T.Group(), s = { minutes: 720, world: id }, hero = { x: 800, y: 612 }
  scene.add(group)
  const said = []
  const game = host.landHost({ id: which, root: group, s, hero, notify: t => said.push(t), save: nothing, change: nothing, terrain: nothing, ...place && { base: land } })
  const { point } = await import(web + 'land-ground.js')
  game.ground = { project: p => p }
  await game.open()
  const camera = new T.PerspectiveCamera(); camera.position.set(0, 4, 22); camera.updateMatrixWorld()
  const go = (x, z) => { [hero.x, hero.y] = point(x, z) }
  const play = seconds => { for (let i = 0; i < seconds * 30 && !problems.length; i++) { s.minutes += .05; game.tick(1 / 30, false); game.eye?.(camera, 1 / 30); game.dress(camera, 1 / 30) } }
  go(0, 14); play(3)
  // Up to everything that has a button, then press it.
  for (const u of [...game.uses].slice(0, 80)) { if (u.seen && !problems.length) { [hero.x, hero.y] = [u.x, u.y]; play(.1); u.run?.(); play(.2) } }
  for (let r = 5; r < 60; r += 9) for (let a = 0; a < 6.28; a += .8) { go(Math.cos(a) * r, Math.sin(a) * r); play(.07) }
  s.minutes = 1380; play(2)
  let meshes = 0, triangles = 0, lights = 0
  const names = []
  scene.traverse(o => {
    if (o.isLight) lights++
    if (!o.isMesh) return
    const g = o.geometry, n = (g.index?.count ?? g.attributes.position?.count ?? 0) / 3 * (o.isInstancedMesh ? o.count : 1)
    meshes++; triangles += n
    if (n > 60_000) names.push(Math.round(n / 1000) + 'k')
    if (o.geometry.attributes.position?.array.some?.(Number.isNaN)) problems.push('A shape has a size or position that is not a number')
  })
  const boxes = game.boxes, spot = (x, z) => boxes.some(b => Math.abs(b.x - x) < b.w / 2 && Math.abs(b.z - z) < b.d / 2 && !b.turn)
  // Balboa is a town with its own ground. Its neighborhoods are like any other, with the way home in the south.
  if (id !== 'brooke' || place) {
    if (spot(0, 14)) problems.push('Something solid stands at (0, 14), where players arrive')
    for (const [way, x, z] of [['west', -74, 0], ['east', 74, 0], ['north', 0, -74], ...place ? [['south', 0, 74]] : []]) if (spot(x, z)) problems.push(`Something solid blocks the ${way} gate at (${x}, ${z})`)
  }
  if (meshes > 400) notes.push(`${meshes} separate meshes. Aim for under 400: see the make-it-faster skill`)
  if (triangles > 900_000) notes.push(`${Math.round(triangles / 1000)}k triangles. Aim for under 900k: see the make-it-faster skill`)
  if (lights > 4) notes.push(`${lights} lights. More than 4 is slow. Use real('lamp') for things that glow`)
  if (names.length) notes.push('Very detailed single things: ' + names.slice(0, 4).join(', ') + ' triangles')
  finish({ pieces: `${meshes} meshes, ${Math.round(triangles / 1000)}k triangles, ${game.people.length} neighbors, ${game.uses.length} buttons.` })
} catch (e) { problems.push(short(e)); finish() }
