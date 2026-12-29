// Draw a character and it becomes clay. It works over any page.
//
//   const made = await openPad()        the drawing pad. Gives { strokes, shape } or null if they closed it
//   const kid = character(made)         a creature that can stand, hop, wobble and waddle
//   const tool = drawing({ T, scene, hero, every, say })    all of it: button, pad, "Be it", "Put it here", saving
import * as T from './three.js'
import { ink, sculpt } from './doodle.js'

const COLORS = { Red: '#e8503a', Yellow: '#ffc933', Green: '#4fb35c', Blue: '#3f8ee0', Pink: '#f07fb4', Brown: '#93603f', Black: '#2b2530', White: '#ffffff' }
const FAT = 58, RUBBER = 90, MOST = 16
const draftKey = 'worlds.drawing', meKey = 'worlds.me'
const read = key => { try { const list = JSON.parse(localStorage.getItem(key)); return Array.isArray(list) ? list : [] } catch { return [] } }
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false } }

// A shadow root, so its styles and names never mix with the page's.
const host = document.createElement('div'), page = host.attachShadow({ mode: 'open' })
page.innerHTML = `<style>
  *{box-sizing:border-box}
  .clay-ui,.clay-ui button,#pad,#pad button{font:600 18px/1.2 Outfit,ui-rounded,system-ui,sans-serif;color:#3b2a26}
  .clay-ui button,#pad button{border:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  .clay-ui button:focus-visible,#pad button:focus-visible{outline:4px solid #14212e;outline-offset:2px}
  #pad:focus{outline:none}
  #paints button:focus-visible{outline-offset:-4px;border-radius:14px}
  .lump{min-height:52px;padding:0 20px;border-radius:26px 24px 27px 23px;background:var(--c,#fff3df);box-shadow:inset 0 -4px 0 #0000001f,inset 0 3px 0 #ffffff70,0 4px 10px #0003}
  .lump:active{translate:0 2px}
  .round{width:56px;min-height:56px;padding:0;display:grid;place-items:center;border-radius:29px 27px 30px 26px}
  .lump svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  #corner{position:fixed;z-index:40;right:var(--draw-right,max(14px,env(safe-area-inset-right)));top:var(--draw-top,max(14px,env(safe-area-inset-top)));display:flex;flex-direction:column;align-items:flex-end;gap:10px}
  #choose{position:fixed;z-index:41;left:50%;bottom:var(--draw-bottom,max(24px,env(safe-area-inset-bottom)));translate:-50%;display:flex;gap:10px;width:max-content}
  #choose .lump{min-height:60px;border-radius:30px 27px 31px 28px}
  #pad{--side:min(calc(100vw - 48px),calc(100dvh - 190px),600px);box-sizing:content-box;width:var(--side);max-width:none;max-height:none;margin:auto;padding:12px;border:0;border-radius:30px 27px 32px 28px;background:#e9b98c;box-shadow:inset 0 -6px 0 #0000001a,0 12px 40px #0005;overflow:hidden}
  #pad::backdrop{background:#14212e80}
  #paper{position:relative;width:var(--side);height:var(--side)}
  #paper canvas{width:100%;height:100%;border-radius:20px 18px 22px 19px;background:#dff0ee;touch-action:none;cursor:crosshair}
  #hint{position:absolute;inset:0;display:grid;place-items:center;font-size:24px;color:#3b2a26b0;pointer-events:none}
  #hint.wiggle{animation:wiggle .5s}
  @keyframes wiggle{25%{rotate:-4deg}50%{rotate:4deg}75%{rotate:-3deg}}
  #paints{display:grid;grid-template-columns:repeat(8,1fr);margin:8px 0 6px}
  #paints button{height:48px;padding:0;background:none;display:grid;place-items:center}
  #paints i{width:min(34px,80%);aspect-ratio:1;border-radius:50% 46% 52% 48%;background:var(--c);box-shadow:inset 0 -4px 0 #0000002e,inset 0 3px 0 #ffffff59;transition:scale .12s}
  #paints [aria-checked=true] i{scale:1.18;outline:3px solid #3b2a26;outline-offset:2px}
  #tools{display:flex;gap:8px}
  #tools .lump{flex:1;min-width:0;min-height:52px;padding:0;display:grid;place-items:center}
  #tools .done{flex:2}
  #tools [aria-checked=true]{outline:3px solid #3b2a26}
  @media(max-height:520px){
    #pad{--side:calc(100dvh - 40px);width:auto}
    #pad[open]{display:grid;grid-template:1fr 1fr/auto 200px;column-gap:14px}
    #paper{grid-row:1/3}
    #paints{grid-template-columns:repeat(4,1fr)}
    #tools{flex-wrap:wrap;align-content:end}
    #tools .lump{flex:1 0 40%}
  }
  @media(prefers-reduced-motion:reduce){#hint.wiggle{animation:none}}
  .clay-ui[hidden],.clay-ui [hidden]{display:none!important}
</style>
<div class="clay-ui" id="corner">
  <button class="lump round" id="draw" style="--c:#ffd166" aria-label="Draw a character" title="Draw a character"><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L16.4 4.2a2 2 0 0 1 2.9 0l.5.5a2 2 0 0 1 0 2.9L8.6 18.8zM14.5 6.2l3.3 3.3"/></svg></button>
  <button class="lump" id="me" hidden>Be me again</button>
  <button class="lump" id="become" hidden>Be it</button>
  <button class="lump" id="remove" hidden>Remove</button>
  <button class="lump" id="back" hidden>Bring it back</button>
</div>
<div class="clay-ui" id="choose" role="group" aria-label="Your clay creature" hidden>
  <button class="lump round" id="again" aria-label="Keep drawing" title="Keep drawing"><svg viewBox="0 0 24 24"><path d="M10 5l-7 7 7 7M4 12h17"/></svg></button>
  <button class="lump" id="be" style="--c:#ffd166">Be it</button>
  <button class="lump" id="place" style="--c:#8fd694">Put it here</button>
</div>
<dialog id="pad" tabindex="-1" aria-label="Draw a character">
  <div id="paper"><canvas width="1000" height="1000" aria-label="Drawing paper"></canvas><div id="hint" role="status">Draw a creature</div></div>
  <div id="paints" role="radiogroup" aria-label="Colours">${Object.entries(COLORS).map(([name, c]) => `<button role="radio" aria-label="${name}" title="${name}" data-c="${c}" style="--c:${c}"><i></i></button>`).join('')}</div>
  <div id="tools">
    <button class="lump" id="rub" role="radio" aria-label="Eraser" title="Eraser"><svg viewBox="0 0 24 24"><path d="M9 20l-5.2-5.2a1.6 1.6 0 0 1 0-2.3l8.7-8.7a1.6 1.6 0 0 1 2.3 0l5.4 5.4a1.6 1.6 0 0 1 0 2.3L11.5 20zM8 8.3l7.7 7.7M9 20h12"/></svg></button>
    <button class="lump" id="undo" aria-label="Undo" title="Undo"><svg viewBox="0 0 24 24"><path d="M8 4L3.500 8.500 8 13M4 8.500h10a5.500 5.500 0 0 1 0 11H8"/></svg></button>
    <button class="lump" id="clear" aria-label="Clear" title="Clear"><svg viewBox="0 0 24 24"><path d="M4 7h16M9.500 7V4h5v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>
    <button class="lump done" id="done" style="--c:#ffd166">Done</button>
  </div>
</dialog>`
const $ = id => page.getElementById(id)

const rest = () => page.activeElement?.blur()

// ---- The pad ----
const pad = $('pad'), paper = page.querySelector('canvas'), g = paper.getContext('2d')
const sound = s => typeof s?.c === 'string' && /^(#[0-9a-f]{6})?$/i.test(s.c) && s.w > 0 && Array.isArray(s.p) && s.p.length > 1 && s.p.every(Number.isFinite)
let strokes = read(draftKey).filter(sound), color = COLORS.Red, live = null, wiped = null, answer = null

function redraw() {
  ink(g, strokes)
  $('hint').style.display = strokes.length ? 'none' : ''
  $('undo').disabled = !strokes.length && !wiped
}
// The page may reload while someone draws, so the drawing is kept as they go.
function changed() { redraw(); write(draftKey, strokes) }
function pick(c) {
  color = c
  for (const b of page.querySelectorAll('[role=radio]')) b.setAttribute('aria-checked', (b.dataset.c ?? '') === c)
}
const spot = e => { const r = paper.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000].map(v => Math.round(Math.min(1000, Math.max(0, v)))) }
paper.onpointerdown = e => {
  if (live || e.button) return
  e.preventDefault()
  try { paper.setPointerCapture(e.pointerId) } catch {}
  live = { id: e.pointerId, stroke: { c: color, w: color ? FAT : RUBBER, p: spot(e) } }
  wiped = null
  strokes.push(live.stroke)
  redraw()
}
paper.onpointermove = e => {
  if (live?.id !== e.pointerId) return
  const p = live.stroke.p, all = e.getCoalescedEvents?.() ?? []
  for (const m of all.length ? all : [e]) {
    const [x, y] = spot(m)
    if (Math.hypot(x - p.at(-2), y - p.at(-1)) > 7) p.push(x, y)
  }
  redraw()
}
paper.onpointerup = paper.onpointercancel = e => { if (live?.id === e.pointerId) { live = null; changed() } }
for (const b of page.querySelectorAll('[role=radio]')) b.onclick = () => pick(b.dataset.c ?? '')
$('undo').onclick = () => { if (wiped) { strokes = wiped; wiped = null } else strokes.pop(); changed() }
$('clear').onclick = () => { if (strokes.length) wiped = strokes; strokes = []; changed() }
$('done').onclick = () => {
  let shape = null
  try { shape = sculpt(strokes) } catch (error) { console.error(error) }
  if (shape) { answer({ strokes: structuredClone(strokes), shape }); answer = null; return pad.close() }
  // Nothing to make: a blank page, or everything rubbed out.
  if (strokes.length) { strokes = []; changed() }
  const hint = $('hint')
  hint.classList.remove('wiggle'); hint.offsetWidth; hint.classList.add('wiggle')
}
pad.onclick = e => {
  const r = pad.getBoundingClientRect()
  if (e.target === pad && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) pad.close()
}
pad.onclose = () => { live = null; answer?.(null); answer = null; rest() }
// Keys and taps in here must not walk or jump. A focused button keeps its own Space and Enter.
for (const type of ['keydown', 'keypress', 'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel'])
  host.addEventListener(type, e => { if (!type.startsWith('key') || pad.open || e.code === 'Space' || e.code === 'Enter') e.stopPropagation() })
pick(color)

export function openPad() {
  if (!host.isConnected) document.body.append(host)
  answer?.(null)
  redraw()
  if (!pad.open) pad.showModal()
  pad.focus()
  return new Promise(done => answer = done)
}
// Call this once a drawing has been used, so the next page starts empty.
export function newPage() { strokes = []; wiped = null; changed() }

// ---- A creature ----
// stand is where it is: move and turn that. shape inside it does the squashing and wobbling.
export function character({ strokes, shape = sculpt(strokes) }) {
  if (!shape) return null
  const stand = new T.Group(), beat = Math.random() * 6
  stand.add(shape)
  let born = 0, hop = 0, going = 0, stride = 0
  // Squash keeps the amount of clay the same.
  const squash = tall => shape.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall))
  const grow = dt => { born = Math.min(1, born + dt * 1.6); return born < 1 ? Math.max(.01, 1 - Math.exp(-6 * born) * Math.cos(born * 13)) : 1 }
  return {
    strokes, shape, stand,
    awake() { born = 1; return this },
    // Walking: lean from foot to foot with a little bounce. speed is in metres a second.
    waddle(dt, time, speed, air = false) {
      going += ((speed > .3 ? 1 : 0) - going) * Math.min(1, dt * 10)
      stride += dt * Math.min(speed, 12) * 1.7
      const step = Math.sin(stride)
      shape.rotation.set(going * .1, step * going * .16, step * going * .2)
      shape.position.y = Math.abs(step) * going * .09
      squash(grow(dt) * (air ? 1.1 : 1 + going * .07 * (Math.abs(step) - .5) + (1 - going) * Math.sin(time * 2.4) * .018))
    },
    // Standing: wobble, and hop while someone is near.
    idle(dt, time, near = false) {
      const hopping = near || hop % 1 > .06
      if (hopping) hop += dt * 1.7
      // Finish the hop it is in before standing still. The wobble moves twelve times a second, like a stop-motion film.
      const t = Math.floor(time * 12) / 12 + beat, leap = Math.max(0, Math.sin((hop % 1) * Math.PI * 1.35))
      shape.position.y = hopping ? leap * .42 : 0
      shape.rotation.set(0, 0, Math.sin(t * 2.1) * .055 + (hopping ? Math.sin(hop * Math.PI) * .07 : 0))
      squash(grow(dt) * (hopping ? (leap ? 1 + leap * .1 : .88) : 1 + Math.sin(t * 2.9) * .025))
    },
    remove() { stand.removeFromParent(); shape.dispose() },
  }
}

// ---- The whole tool ----
// Only scene, hero, every and say are needed. The rest is for a game that wants more say in it:
//   id      where this land's creatures are saved
//   angle   () => which way the camera is turned, so new creatures face it
//   release () => let go of held keys, called when the pad opens
//   wear    (character or null) => hide or show the usual player. Without it, the parts of hero are hidden, if hero has any
//   button  false hides the pencil. Call the returned draw() from your own button
//   people  false leaves out "Be it"
// Move the buttons with the CSS variables --draw-top, --draw-right and --draw-bottom.
// Returns { draw, beMe, me, leave }. Call leave() when the land goes away.
let last = null
export function drawing({ scene, hero, every, say = () => {}, id = 'island', angle = () => 0, release = () => {}, wear, button = true, people = !!(wear || hero.children) }) {
  last?.leave()
  if (!host.isConnected) document.body.append(host)
  const savedKey = id + '.creatures'
  let creatures = [], me = null, fresh = null, near = null, removed = null, forget, gone = false
  let hidden = []

  const pack = c => ({ s: c.strokes, x: +c.stand.position.x.toFixed(2), z: +c.stand.position.z.toFixed(2), turn: +c.stand.rotation.y.toFixed(2) })
  function save() {
    const kept = write(savedKey, creatures.map(pack)), worn = write(meKey, me ? me.strokes : [])
    if (!kept || !worn) say('No room to save this one. Remove a creature first.')
  }
  function drop() { fresh?.remove(); fresh = null; $('choose').hidden = true }
  function standAt(c, x, z, turn) {
    c.stand.position.set(x, 0, z)
    c.stand.rotation.y = turn
    scene.add(c.stand)
    creatures.push(c)
  }
  // You keep walking as you were. The creature goes wherever hero goes, and your own body is hidden.
  function become(c) {
    me = c
    c.stand.rotation.y = hero.rotation?.y ?? 0
    c.stand.position.copy(hero.position)
    scene.add(c.stand)
    if (wear) return wear(c)
    hidden = hero.children.filter(part => part.visible)
    for (const part of hidden) part.visible = false
  }
  // Whoever you were steps out and stands beside you.
  function stepOut() {
    if (!me) return
    const c = me, p = beside(-1.7)
    me = null
    standAt(c, p.x, p.z, angle())
    showSelf()
  }
  function showSelf() {
    if (wear) return wear(null)
    for (const part of hidden) part.visible = true
    hidden = []
  }
  const side = new T.Vector3(), up = new T.Vector3(0, 1, 0)
  const beside = far => side.set(far, 0, .4).applyAxisAngle(up, angle()).add(hero.position)
  async function draw() {
    drop()
    release()
    const made = await openPad()
    if (!made || gone) return made?.shape.dispose()
    fresh = character(made)
    scene.add(fresh.stand)
    $('choose').hidden = false
  }
  function keep(use) {
    if (!fresh) return
    if (creatures.length >= MOST) return say('This land is full of creatures. Remove one first.')
    const c = fresh
    fresh = null
    drop()
    use(c)
    save()
    newPage()
    rest()
  }
  const tap = (name, fn) => $(name).onclick = () => { fn(); save(); rest() }
  $('draw').onclick = $('again').onclick = draw
  $('be').onclick = () => keep(c => { stepOut(); become(c) })
  $('place').onclick = () => keep(c => standAt(c, c.stand.position.x, c.stand.position.z, c.stand.rotation.y))
  tap('me', stepOut)
  tap('become', () => { const c = near; if (!c) return; creatures = creatures.filter(o => o !== c); stepOut(); become(c); near = null })
  tap('remove', () => {
    if (!near) return
    removed = pack(near)
    creatures = creatures.filter(c => c !== near)
    near.remove()
    near = null
    clearTimeout(forget)
    forget = setTimeout(() => removed = null, 10000)
  })
  tap('back', () => {
    const c = removed && character({ strokes: removed.s })
    if (c) standAt(c, removed.x, removed.z, removed.turn)
    removed = null
  })

  // One spoiled drawing must not stop the land.
  const wake = s => { try { return Array.isArray(s) && s.length && s.every(sound) ? character({ strokes: s })?.awake() : null } catch (error) { console.warn('Skipped a drawing', error) } }
  for (const kept of read(savedKey)) { const c = wake(kept?.s); if (c) standAt(c, kept.x || 0, kept.z || 0, kept.turn || 0) }
  const worn = people && wake(read(meKey))
  if (worn) become(worn)
  $('draw').hidden = !button
  $('be').hidden = !people

  const before = new T.Vector3().copy(hero.position)
  let speed = 0
  every((dt, time) => {
    if (gone || !dt) return
    const p = hero.position, dx = p.x - before.x, dz = p.z - before.z, moved = Math.hypot(dx, dz)
    before.copy(p)
    // A long jump is a teleport, not a run.
    speed += ((moved < 2 ? moved / dt : 0) - speed) * Math.min(1, dt * 14)
    if (me) {
      me.stand.position.copy(p)
      if (moved > .004 && moved < 2) {
        const turn = Math.atan2(dx, dz) - me.stand.rotation.y
        me.stand.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12)
      }
      me.waddle(dt, time, speed, p.y > .02)
    }
    if (fresh) {
      const b = beside(1.45)
      fresh.stand.position.set(b.x, 0, b.z)
      fresh.stand.rotation.y = angle() + Math.sin(time * 1.4) * .55
      fresh.idle(dt, time)
    }
    let nearest = 2.3
    near = null
    for (const c of creatures) {
      const x = p.x - c.stand.position.x, z = p.z - c.stand.position.z, far = Math.hypot(x, z)
      if (far < nearest) { nearest = far; near = c }
      if (far < 3.8 && far > .1) {
        const turn = Math.atan2(x, z) - c.stand.rotation.y
        c.stand.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 4)
      }
      c.idle(dt, time, far < 3.8)
    }
    $('me').hidden = !me || !!fresh
    $('become').hidden = !near || !!fresh || !people
    $('remove').hidden = !near || !!fresh
    $('back').hidden = !removed || !!near || !!fresh
  })

  return last = {
    draw,
    beMe() { stepOut(); save() },
    get me() { return me },
    leave() {
      if (gone) return
      gone = true
      drop()
      if (me) { me.remove(); me = null; showSelf() }
      for (const c of creatures) c.remove()
      clearTimeout(forget)
      for (const name of ['draw', 'me', 'become', 'remove', 'back']) $(name).hidden = true
      if (pad.open) pad.close()
      last = null
    },
  }
}
