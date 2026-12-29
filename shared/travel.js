// Loaded by the game, and by any extra page a land opens. It carries a passport around, notices when
// a land's files change, says when something in it broke, and gives extra pages a way back.
import { lands } from './lands.js'

const root = new URL('../', import.meta.url)
const game = new URL('worlds/chris/web/', root)
const read = path => fetch(new URL(path, root)).then(r => { if (!r.ok) throw new Error(path); return r.json() })

// The land you are in, or 'brooke/stars-hollow' in a neighborhood. The game says so with enterLand. An extra page knows from its own address.
const inGame = location.pathname.startsWith(game.pathname)
export let here = inGame ? null : /\/worlds\/([^/@]+)[^/]*\//.exec(location.pathname)?.[1] ?? null

const key = 'worlds.passport'
let kept
try { kept = JSON.parse(localStorage.getItem(key)) } catch {}
// name, color: who you are. look: how you chose to look, such as {shape:'frog', color:'teal', pattern:'spots', hat:'beret', holding:'balloon'},
// or null if you never chose. bag: things you carry. from: the land you just left.
export const passport = { name: '', color: '#ff8a3d', look: null, bag: [], from: null, ...kept }
export function savePassport() {
  try { localStorage.setItem(key, JSON.stringify(passport)) } catch {}
}
// give({name: 'Dragon egg', icon: '🥚'}) puts something in the bag for other lands to find.
export function give(thing) {
  passport.bag.push({ ...thing, from: landOf(here) })
  savePassport()
}

// A land's world.json can rename it. A broken one keeps the name from lands.js.
export const worlds = await Promise.all(lands.map(async l => ({ ...l, by: l.name.split(' ')[0], ...await read(`worlds/${l.id}/world.json`).catch(() => ({})), id: l.id })))
const nameOf = id => worlds.find(w => w.id === id)?.name ?? id
const landOf = id => id?.split('/')[0] ?? null

export function enterLand(id) {
  if (here === id) return
  if (here && landOf(here) !== landOf(id)) { passport.from = landOf(here); savePassport() }
  here = id
  seen = still = placeName = null
  landFine()
}

// Whose computer this is, for the first visit. Only the computer running the game knows.
export const computer = () => read('api/me')
// A neighborhood may use files of the land around it, so its code covers both.
const codeOf = (all, id) => {
  const land = all[landOf(id)], slug = id.split('/')[1]
  return land && (slug ? (land.places?.find(p => p.slug === slug)?.hash ?? '') + land.hash : land.hash)
}
// The code of a land's files right now, or null on a plain web host.
export const landNow = id => read('api/lands').then(r => codeOf(r.lands, id) ?? null, () => null)

// onLandChange(hash => {}) runs a few seconds after files change in the land you are in. A land is read again
// from worlds/<land>@<hash>/, which the server treats as the same folder and the browser as a new one.
let placeName, changed = null, seen = null, still = null, timer
export function onLandChange(fn) { changed = fn; clearTimeout(timer); look() }
async function look() {
  let wait = 2000
  const at = here
  if (at && !document.hidden) try {
    const all = (await read('api/lands')).lands, now = codeOf(all, at)
    placeName = all[landOf(at)]?.places?.find(p => at.endsWith('/' + p.slug))?.name
    if (at !== here || !now) {}
    else if (!seen) seen = now
    // Claude often writes several files. Wait until they have all been still for a moment.
    else if (now !== seen && now !== still) { still = now; wait = 1000 }
    else if (now !== seen) { seen = now; still = null; landFine(); await changed(now) }
  } catch (error) {
    // A plain web host has no such list, so there is nothing to wait for.
    if (/api\/lands/.test(error.message)) return
  }
  timer = setTimeout(look, wait)
}

// Something a land made went wrong. It stays on screen until the land works again.
let note
export function landError(message) {
  if (note?.isConnected) return
  note = document.createElement('p')
  note.setAttribute('role', 'status')
  note.style.cssText = 'position:fixed;left:50%;top:max(116px,calc(env(safe-area-inset-top) + 112px));translate:-50%;z-index:2147483000;width:max-content;max-width:min(520px,calc(100vw - 32px));margin:0;padding:10px 18px;border-radius:16px;background:#9c2f25;color:#fff;font:500 15px/1.4 Outfit,ui-rounded,system-ui,sans-serif;overflow-wrap:anywhere;pointer-events:none'
  note.textContent = `Something in ${placeName ?? (here ? nameOf(landOf(here)) : 'this land')} broke. Ask Claude to fix it: ${String(message).split('\n')[0].slice(0, 200)}`
  document.body.append(note)
}
export function landFine() { note?.remove(); note = null }

// In the game, only blame a land for its own files. Another page is the land's own from top to bottom.
const ours = trace => !inGame || !!here && new RegExp(`/worlds/${landOf(here)}(@[a-z0-9]+)?/(?!web/)`).test(trace)
addEventListener('error', e => {
  if (e.message) { if (ours((e.filename ?? '') + e.error?.stack)) landError(`${e.message} (${e.filename?.split('/').pop()}:${e.lineno})`) }
  // Errors in capture catch scripts that fail to load as well as ones that crash.
  else if (!inGame && e.target?.tagName === 'SCRIPT') landError('A script or something it imports did not load: ' + e.target.src.split('/').pop())
}, true)
addEventListener('unhandledrejection', e => { if (ours(String(e.reason?.stack))) landError(e.reason?.message ?? e.reason) })

if (!inGame && location.href !== 'about:srcdoc') {
  const back = document.createElement('a')
  back.href = game.href
  back.textContent = 'Back to the island'
  back.style.cssText = 'position:fixed;left:12px;top:12px;z-index:2147483000;padding:11px 18px;border-radius:22px;background:#14212ee6;color:#fff;font:500 16px/1.4 Outfit,ui-rounded,system-ui,sans-serif;text-decoration:none'
  document.body.append(back)
}
