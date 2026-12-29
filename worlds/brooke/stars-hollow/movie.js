// Film on the lawn. "The Pumpkin Who Went Up", a silent cartoon drawn here, one minute long.
import { board, chance } from './make.js'
import { panel, glide } from './panel.js'
import { toll } from './square.js'

const LONG = 58, X = -12.4, Z = -13.6
const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k) }, part = (t, a, b) => ease((t - a) / (b - a))

function draw(c, W, H, t) {
  const s = W / 320, card = (lines, ...at) => { c.fillStyle = '#17120f'; c.fillRect(0, 0, 320, 180); c.strokeStyle = '#e9dcc0'; c.lineWidth = 1.5; c.strokeRect(14, 12, 292, 156); c.strokeRect(18, 16, 284, 148); c.fillStyle = '#e9dcc0'; c.textAlign = 'center'; lines.forEach(([x, y, z = 18]) => { c.font = `italic ${z}px Georgia, serif`; c.fillText(x, 160, y) }) }
  c.save(); c.scale(s, s); c.lineCap = c.lineJoin = 'round'
  const oval = (x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill() }, stroke = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke() }
  const sky = (a, b) => { const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 320, 180) }
  const stars = (move = 0) => { for (let i = 0; i < 46; i++) { const k = .5 + .5 * Math.sin(t * 3 + i * 2); oval((chance(i) * 340 + move * (.3 + chance(i * 2))) % 340 - 10, (chance(i + .5) * 170 + move * .6) % 180, .7 + k * .8, .7 + k * .8, '#f4e8c8') } }
  // The star of the film. wings 0 to 1, mood -1 to 1.
  const hero = (x, y, r, wings = 0, mood = 1, tilt = 0) => {
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(r / 20, r / 20)
    if (wings) for (const q of [-1, 1]) { const f = Math.sin(t * 15) * .5; c.save(); c.scale(q * wings, 1); c.rotate(f * .6); c.fillStyle = '#c9c1ad'; c.beginPath(); c.moveTo(16, -4); c.quadraticCurveTo(34, -26, 46, -10); c.quadraticCurveTo(36, -8, 38, 2); c.quadraticCurveTo(26, -2, 16, 4); c.fill(); stroke('#5c5649', 1, [17, -1], [42, -9]); c.restore() }
    for (const [u, w, col] of [[-12, 10, '#8f8a7d'], [12, 10, '#8f8a7d'], [-6, 11, '#a7a192'], [6, 11, '#a7a192'], [0, 10, '#bbb4a3']]) oval(u, 0, w, 16, col)
    stroke('#4d483e', 4, [0, -14], [3, -21]); for (const q of [-1, 1]) { oval(q * 6, -3, 4.4, 5.4, '#fffaf0'); oval(q * 6 + 1.2, -2.4, 2, 2.6, '#17120f') }
    c.strokeStyle = '#17120f'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-6, 7); c.quadraticCurveTo(0, 7 + mood * 6, 6, 7); c.stroke(); c.restore()
  }
  const hills = (y, col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 320; x += 10) c.lineTo(x, y + Math.sin(x * .02 + k) * 9 + Math.sin(x * .047 + k) * 4); c.lineTo(320, 180); c.fill() }
  const moon = (x, y, r, wink) => { oval(x, y, r * 1.25, r * 1.25, '#f4e8c822'); oval(x, y, r, r, '#efe5ca'); oval(x - r * .4, y + r * .4, r * .2, r * .14, '#d6ccb0'); oval(x + r * .5, y + r * .1, r * .13, r * .1, '#d6ccb0'); if (r > 24) { oval(x - r * .3, y - r * .2, r * .08, r * .12, '#3a342a'); wink ? stroke('#3a342a', 2, [x + r * .2, y - r * .2], [x + r * .4, y - r * .2]) : oval(x + r * .3, y - r * .2, r * .08, r * .12, '#3a342a'); c.strokeStyle = '#3a342a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * .45, .5, 2.6); c.stroke() } }
  const leaf = (x, y, a, col = '#aaa390') => { c.save(); c.translate(x, y); c.rotate(a); oval(0, 0, 6, 3, col); stroke('#5c5649', .8, [-8, 0], [5, 0]); c.restore() }
  if (t < 4) card([['The Pumpkin', 76, 26], ['Who Went Up', 104, 26], ['a very small picture', 134, 12]])
  else if (t < 13) {
    sky('#6f6a60', '#c8bea6'); moon(258, 38, 15); hills(118, '#77715f', 1); hills(138, '#4f4a40', 3)
    for (let i = 0; i < 6; i++) hero(34 + i * 50 + (i > 2 ? 14 : 0), 154 + (i % 2) * 7, 11, 0, 1)
    const up = Math.abs(Math.sin(t * 3)) * 12 * part(t, 6, 8); hero(178, 146 - up, 15, 0, t > 10.5 ? -1 : .4)
    for (let i = 0; i < 4; i++) stroke('#2c2822', 1.6, [70 + i * 30 + (t - 4) * 14 - 6, 50 + i % 2 * 9 + Math.sin(t * 9 + i) * 2 - 3], [70 + i * 30 + (t - 4) * 14, 50 + i % 2 * 9], [70 + i * 30 + (t - 4) * 14 + 6, 50 + i % 2 * 9 + Math.sin(t * 9 + i) * 2 - 3])
  } else if (t < 16) card([['“If geese can,”', 84, 22], ['she thought, “why not me?”', 114, 18]])
  else if (t < 27) {
    sky('#6f6a60', '#c8bea6'); moon(258, 38, 15); hills(130, '#4f4a40', 3)
    // Leaves come down and she sews them into wings. Two tries go badly.
    for (let i = 0; i < 14; i++) leaf((i * 41 + t * 16) % 340 - 10, (i * 37 + t * 24) % 190 - 10, t * 2 + i)
    const w = part(t, 17, 19.5), k = t < 20 ? 0 : t < 22.5 ? Math.sin((t - 20) / 2.5 * Math.PI) * 26 : t < 25.5 ? Math.sin((t - 22.5) / 3 * Math.PI) * 58 : 0
    hero(150 + (t > 20 ? Math.min(3, t - 20) * 8 : 0), 142 - k, 18, w, k > 5 ? 1 : t > 25.5 ? -1 : .3, k ? Math.sin(t * 6) * .3 : 0)
    if (t > 25.5 || (t > 22.4 && t < 22.8)) for (let i = 0; i < 6; i++) { const a = i * 1.05; stroke('#e9dcc0', 2, [174 + Math.cos(a) * 26, 144 + Math.sin(a) * 16], [174 + Math.cos(a) * 34, 144 + Math.sin(a) * 22]) }
  } else if (t < 30) card([['Then the wind', 84, 22], ['had an idea.', 114, 22]])
  else if (t < 44) {
    const k = part(t, 30, 43); sky(k > .5 ? '#14110e' : '#3a342c', k > .5 ? '#3a342c' : '#9a917d'); stars(k * 160); moon(230 - k * 10, 60 + k * 10, 15 + k * 30, false); hills(130 + k * 90, '#4f4a40', 3)
    for (let i = 0; i < 7; i++) { const y = 20 + i * 24, x = (t * 170 + i * 97) % 480 - 130; c.strokeStyle = '#e9dcc066'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 40, y - 9, x + 70, y + 9, x + 110, y); c.stroke() }
    hero(60 + k * 90, 150 - k * 62 + Math.sin(t * 3) * 8, 17, 1, 1, -.25 + Math.sin(t * 2.3) * .16)
  } else if (t < 47) card([['“You’re early,”', 84, 22], ['said the moon. “Sit.”', 114, 20]])
  else {
    sky('#0f0d0b', '#2c2721'); stars(4); moon(160, 118, 62, t % 3 < .4); hero(134, 46 + Math.sin(t * 2) * 1.5, 14, .4 + .1 * Math.sin(t * 3), 1)
    // One small star sits down beside her.
    const k = part(t, 48, 51), x = 300 - k * 118, y = 4 + k * 44, r = 9; c.fillStyle = '#fff6d8'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.sin(t * 3) * .12, q = i % 2 ? r * .5 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q) } c.fill(); for (const q of [-1, 1]) oval(x + q * 2.6, y, 1, 1.4, '#17120f')
    if (t > 54) { c.fillStyle = `rgba(23,18,15,${part(t, 54, 55.5)})`; c.fillRect(0, 0, 320, 180); c.globalAlpha = part(t, 54.6, 56); c.fillStyle = '#e9dcc0'; c.textAlign = 'center'; c.font = 'italic 30px Georgia, serif'; c.fillText('The End', 160, 100); c.globalAlpha = 1 }
  }
  // An old projector: dark corners, dust and a hair in the gate.
  const g = c.createRadialGradient(160, 90, 70, 160, 90, 190); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000a'); c.fillStyle = g; c.fillRect(0, 0, 320, 180)
  const f = Math.floor(t * 12); for (let i = 0; i < 5; i++) oval(chance(f + i * 9) * 320, chance(f * 2 + i) * 180, .8, .8, '#fff9'); if (f % 29 < 6) stroke('#0007', .8, [240, 0], [244, 14], [238, 26])
  c.restore()
}

export function movie(kit, event, m) {
  const { T, scene, use, every, view, say, give, passport, clock, hero } = kit, W = 6.8, H = 3.82
  m.at(X, Z, 0, () => {
    for (const s of [-1, 1]) { m.box('teak', '#6e4f38', .2, 5.4, .2, s * 3.65, 2.7, -.1); m.bar('teak', '#6e4f38', [s * 3.65, 3.4, -.1], [s * 3.65, 0, -1.9], .12); m.bar('rope', '#cbb387', [s * 3.4, 4.9, 0], [s * 3.65, 5.1, -.1], .04) }
    m.box('teak', '#6e4f38', 7.7, .2, .2, 0, 5.35, -.1); m.box('canvas', '#efe8d6', W + .24, H + .24, .05, 0, 3.05, 0)
    m.box('canvas', '#a3352a', 7.4, .5, .12, 0, 5.2, .06)
    // Rows of hay, a projector on a crate and a cart of popcorn.
    for (const [x, z] of [[-2.4, 5], [0, 4.6], [2.4, 5], [-1.3, 7], [1.3, 7]]) { m.box('rope', '#d9b45c', 1.8, .5, .7, x, .25, z); m.box('canvas', ['#a3352a', '#3f6b73', '#d98a26'][Math.abs(Math.round(x + z)) % 3], .9, .06, .76, x + .2, .52, z) }
    m.box('teak', '#8a6a4a', .8, .9, .8, 3.5, .45, 6.4); m.box('steel', '#3b3f45', .36, .4, .7, 3.5, 1.1, 6.4); m.put('cyl', 'steel', '#2c2f33', .2, .24, .2, 3.5, 1.12, 5.95, { rx: 1.57 }); for (const s of [-1, 1]) m.put('cyl', 'steel', '#4a4f56', .5, .06, .5, 3.5, 1.52, 6.4 + s * .28, { rz: 1.57 })
    m.box('paint', '#b8322a', 1.3, .8, .8, -4.6, .75, 4.4); m.box('glass', '#dfe8ea', 1.1, .7, .7, -4.6, 1.5, 4.4); m.put('ball', 'canvas', '#ffe9b0', 1, .6, .6, -4.6, 1.34, 4.4); m.box('canvas', '#f3efe4', 1.6, .1, 1.1, -4.6, 2.2, 4.4); m.box('canvas', '#b8322a', 1.6, .22, 1.12, -4.6, 2.08, 4.4)
    for (const u of [-1, 1]) for (const v of [-1, 1]) m.bar('brass', '#d9a441', [-4.6 + u * .6, 1.1, 4.4 + v * .36], [-4.6 + u * .6, 2.1, 4.4 + v * .36], .05); for (const s of [-1, 1]) m.put('ring', 'steel', '#33363a', .7, .7, 1, -4.6 + s * .4, .38, 4.85)
  })
  kit.solid(X, Z - .1, 7.6, .5); kit.solid(X - 4.6, Z + 4.4, 1.5, 1)
  const screen = board(kit, W, H, { px: 100, emissive: '#ffffff', emissiveIntensity: .5, roughness: 1 }), map = screen.material.map; screen.material.emissiveMap = map; screen.position.set(X, 3.05, Z + .05); scene.add(screen)
  let t = 5, last = -1, run = null, note = -1
  const show = () => screen.userData.paint((c, w, h) => draw(c, w, h, t)); show()
  const begin = () => {
    if (event.busy) return
    event.begin('movie'); t = 0; note = -1
    const camera = glide(T, X, 2.5, Z + 10.4, X, 2.7, Z), p = panel(kit, { title: 'The Pumpkin Who Went Up', onLeave: end })
    run = p; let bites = 0
    p.buttons([['Popcorn', () => { p.words(['Buttery.', 'You share with the row in front.', 'Somebody shushes you. Kindly.', 'The box is mostly salt now.'][bites++ % 4]); toll([2100, 1700, 2500], .05, .04, .03) }], ['Leave', end, 'background:#e8dcc8']])
    view(camera)
  }
  function end() { if (!run) return; const p = run, all = t > LONG - 4; run = null; p.close(); event.end(); if (all && !passport.bag.some(b => b.name === 'Film ticket')) give({ name: 'Film ticket', icon: '🎟️' }); else say(all ? 'Everyone claps, even the geese.' : 'You tiptoe out past the hay.') }
  // A little piano for whoever is watching.
  const PIANO = [262, 330, 392, 330, 294, 349, 440, 349, 247, 294, 392, 294, 262, 330, 392, 523]
  every(dt => {
    const near = run || (clock.night > .4 && Math.hypot(hero.position.x - X, hero.position.z - Z) < 34)
    screen.material.emissiveIntensity = run ? .85 : .25 + .6 * clock.night
    if (!near) return
    t += Math.min(dt, .1)
    if (t > LONG) { if (run) end(); t = 0 }
    const f = Math.floor(t * 12); if (f !== last) { last = f; show() }
    if (run) { const n = Math.floor(t / .36); if (n !== note) { note = n; toll([PIANO[n % 16] * (t > 30 && t < 44 ? 1.335 : 1)], 0, .8, .05, [[1, 1], [2, .5], [3, .2], [4, .1]]) } }
  })
  use({ x: X, z: Z + 8.2 }, 'Watch the film', begin, 3.4)
  let n = 0
  use({ x: X - 4.6, z: Z + 5.6 }, 'Get popcorn', () => n++ ? say('Another box? Go on, then.') : give({ name: 'Warm popcorn', icon: '🍿' }), 2)
}
