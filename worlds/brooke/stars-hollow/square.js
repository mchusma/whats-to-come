// The middle of town: streets, green, gazebo, church, maples, lights and leaves.
import { maker, FALL, chance, along, low } from './make.js'
import { ROADS, GAZEBO, STATUE, FLAG, plot } from './plots.js'

const white = '#f3efe4', cream = '#e9e2d0', slate = '#5b5d62'

export function square(kit) {
  const { T, scene, land, nature, blocks, solid, every } = kit
  land.ground({ kind: 'meadow', color: '#7c8244', grass: 0, petals: '#cf5f24', trees: ['maple', 'maple', 'oak', 'birch', 'pine'] })
  const m = maker(kit)
  streets(m); green(m, kit); gazebo(m, kit); church(m, kit)
  scene.add(m.done('square'))
  trees(kit); lights(kit); leaves(kit)

  // The flag and the founder, on the lawn on either side of the gazebo.
  blocks.add('flag pole', FLAG.x, FLAG.z, { height: 9 })
  for (const x of [-7.6, 7.6]) blocks.add('street lamp', x, 7.2)
  for (const [x, z, turn] of [[-20.3, -14, 1.57], [-20.3, -1, 1.57], [20.3, -14, -1.57], [20.3, -1, -1.57], [-7.5, -14.6, 2.5], [7.5, -14.6, -2.5], [-9.5, 8.6, Math.PI], [9.5, 8.6, Math.PI]]) blocks.add('bench', x, z, { turn })
  for (const [x, z] of [[-28.6, -33.4], [28.6, -33.4], [-28.6, 17.4], [28.6, 17.4], [-28.8, -11.8], [28.8, -11.8], [-28.8, .2], [28.8, .2], [-20.6, -33.4], [20.6, -33.4], [-6.6, -33.4], [6.6, -33.4], [-14, 17.4], [14, 17.4]])
    blocks.add('street lamp', x, z)
  blocks.add('mailbox', 28.7, 12, { turn: -1.57 }); blocks.add('fire hydrant', -28.4, 12); blocks.add('fire hydrant', 21, -33.2)
  blocks.add('news stand', -34.6, -33.6); blocks.add('parked bicycle', 8.2, -33.6, { turn: 1.2 }); blocks.add('parked bicycle', -28.9, -16, { turn: .3 })
}

function streets(m) {
  const tar = '#6a6a6c', walk = '#b9b0a0'
  ROADS.forEach((road, i) => {
    for (const [x, z, a, l] of along(road, 400)) {
      m.box('asphalt', tar, 6, .06, l + (i ? 0 : 6), x, .012 + i * .003, z, { ry: a })
      // Two worn yellow lines.
      for (const s of [-.12, .12]) for (const [u, v, b, k] of along([[x - Math.sin(a) * l / 2, z - Math.cos(a) * l / 2], [x + Math.sin(a) * l / 2, z + Math.cos(a) * l / 2]], 9))
        m.box('asphalt', '#c9a648', .09, .02, k - .5, u + Math.cos(b) * s, .05, v - Math.sin(b) * s, { ry: b })
    }
  })
  // Sidewalks round the outside, with a gap where each road leaves.
  const slab = (x0, x1, z0, z1) => m.box('paving', walk, x1 - x0, .16, z1 - z0, (x0 + x1) / 2, .0, (z0 + z1) / 2)
  slab(-31.6, 31.6, -36, -32.7)
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-31.6, -27.7] : [27.7, 31.6]
    slab(a, b, -26.5, 16.7); slab(s < 0 ? -31.6 : 3.1, s < 0 ? -3.1 : 31.6, 16.7, 19.8)
    // Down the south road and along Maple Street.
    slab(s < 0 ? -5.4 : 3.1, s < 0 ? -3.1 : 5.4, 19.8, 38.9); slab(s < 0 ? -5.4 : 3.1, s < 0 ? -3.1 : 5.4, 45.1, 73)
  }
  slab(-49, -5.4, 36.9, 38.9); slab(-49, -5.4, 45.1, 47.1)
  // A curb of pale stone round the green.
  for (const [x, z, w, d] of [[0, 10.4, 43.2, .4], [0, -26.4, 43.2, .4], [-21.4, -8, .4, 36.6], [21.4, -8, .4, 36.6]]) m.box('limestone', '#cfc7b6', w, .24, d, x, .02, z)
  // Zebra crossings at the four corners and at the church.
  for (const [x, z, a] of [[0, -29.6, 0], [0, 13.6, 0], [-24.6, -23.5, 1.571], [24.6, -23.5, 1.571], [-24.6, 7.5, 1.571], [24.6, 7.5, 1.571]])
    for (let k = -2; k <= 2; k++) m.box('asphalt', '#d8d4c8', .5, .02, 4.6, x + Math.cos(a) * k * .95, .053, z + (a ? k * .95 : 0), { ry: a })
}

function green(m, { solid, T, scene, real }) {
  const brick = '#a5765c', line = (a, b, w) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz)
    m.box('paving', brick, w, .1, l, (a[0] + b[0]) / 2, .0 + w * .003, (a[1] + b[1]) / 2, { ry: Math.atan2(dx, dz) })
  }
  const { x: gx, z: gz } = GAZEBO
  for (const s of [-1, 1]) { line([s * 21, 10], [s * 3.6, gz + 4], 2); line([s * 21, -26], [s * 3.6, gz - 4], 2) }
  line([0, 10.2], [0, gz + 5], 2.8); line([0, -26.2], [0, gz - 5], 2.4)
  m.put('oct', 'paving', '#b08468', 13.6, .1, 13.6, gx, .016, gz)
  // The founder on a pedestal. Nobody remembers what he is pointing at.
  m.at(STATUE.x, STATUE.z, -.6, () => {
    m.box('limestone', '#b9b1a1', 2.4, .3, 2.4, 0, .15, 0); m.box('limestone', '#c6beae', 1.6, 1.3, 1.6, 0, .95, 0); m.box('limestone', '#b9b1a1', 1.9, .16, 1.9, 0, 1.66, 0)
    m.box('brass', '#8f7a4c', .9, .4, .05, 0, 1, .81)
    const b = '#4f7a68', ball = (w, h, d, x, y, z, more) => m.put('ball', 'metalroof', b, w, h, d, x, y, z, more)
    ball(1.15, 1.5, 1, 0, 2.7, 0); ball(.92, .95, .88, 0, 3.7, .04); ball(.34, .8, .4, -.24, 2, .06); ball(.34, .8, .4, .24, 2, .06)
    ball(.3, .95, .3, .62, 3.15, .34, { rx: 1.1, rz: .3 }); ball(.3, .9, .3, -.6, 2.7, .08, { rz: -.35 }); ball(.12, .3, .12, .8, 3.35, .86, { rx: 1.4 })
    m.put('cyl', 'metalroof', b, 1.5, .08, 1.5, 0, 4.06, 0); m.put('cyl', 'metalroof', b, .8, .5, .8, 0, 4.3, 0)
    ball(.14, .14, .14, -.17, 3.8, .44); ball(.14, .14, .14, .17, 3.8, .44)
  })
  solid(STATUE.x, STATUE.z, 2.4, 2.4)
  // Hay, pumpkins and corn at the corners of the green and by the gazebo steps.
  const hay = (x, z, turn, y = .4) => { m.box('rope', '#d9b45c', 1.5, .8, .85, x, y, z, { ry: turn }); for (const k of [-.4, .4]) m.box('rope', '#a8803a', .05, .82, .87, x + Math.cos(turn) * k, y, z - Math.sin(turn) * k, { ry: turn }) }
  for (const [x, z, a] of [[-18.6, 5.4, .5], [18.6, 5.4, -.5], [-18.4, -22, -.4], [18.4, -22, .4]]) {
    hay(x, z, a); hay(x + .3, z - 1.1, a + .3); hay(x + .1, z - .5, a - .2, 1.2); solid(x, z - .5, 2, 2)
    for (let i = 0; i < 7; i++) m.pumpkin(x + Math.sign(-x) * (1.1 + chance(i + x) * 1.2), z - 1.4 + i * .42, .35 + .5 * chance(i * 3 + z))
    // Corn stalks tied to a post.
    for (let i = 0; i < 9; i++) m.bar('rope', ['#c9a85a', '#b8944a', '#d6bb72'][i % 3], [x - Math.sign(x) * .1 + Math.cos(i * .7) * .45, 0, z - 2 + Math.sin(i * .7) * .45], [x + Math.cos(i * .7 + 2) * .5, 2.7 + chance(i) * .5, z - 2 + Math.sin(i * .7 + 2) * .5], .07)
    m.put('ring', 'rope', '#b8432a', .7, .7, 1.6, x, 1.5, z - 2, { rx: 1.57 })
  }
}

function gazebo(m, kit) {
  const { land } = kit
  const { x, z } = GAZEBO, R = 4.2, up = .62, eave = 3.9
  m.at(x, z, 0, () => {
    m.put('oct', 'drystone', '#a59b8c', R * 2 + .5, up - .1, R * 2 + .5, 0, (up - .1) / 2, 0); m.put('oct', 'teak', '#b89468', R * 2 + .7, .12, R * 2 + .7, 0, up - .05, 0)
    for (let i = 0; i < 3; i++) m.box('teak', '#b89468', 3 - i * .1, .2 * (i + 1), .4, 0, .1 * (i + 1), R + 1.12 - i * .36)
    const corner = i => { const a = (i + .5) * Math.PI / 4; return [Math.sin(a) * R, Math.cos(a) * R] }
    for (let i = 0; i < 8; i++) {
      const [ax, az] = corner(i), [bx, bz] = corner(i + 1), mx = (ax + bx) / 2, mz = (az + bz) / 2, turn = Math.atan2(mx, mz), wide = Math.hypot(bx - ax, bz - az)
      // Turned posts with a base and a cap.
      m.cyl('paint', white, .2, eave - up, ax, up, az); m.box('paint', white, .34, .9, .34, ax, up + .45, az, { ry: turn }); m.box('paint', white, .36, .16, .36, ax, eave - .1, az, { ry: turn })
      m.at(mx, mz, turn, () => {
        m.box('paint', white, wide, .34, .16, 0, eave, 0); m.box('lamp', '#ffd48a', wide - .3, .05, .05, 0, eave - .2, .1)
        // Lace under the eave.
        for (let k = -4; k <= 4; k++) m.box('paint', white, .06, .34, .05, k * wide / 9.4, eave - .34, 0)
        m.box('paint', white, wide, .06, .06, 0, eave - .52, 0)
        for (const s of [-1, 1]) m.bar('paint', white, [s * (wide / 2 - .1), eave - 1.15, 0], [s * (wide / 2 - .7), eave - .5, 0], .08)
        if (i !== 7) {
          m.box('paint', white, wide, .1, .14, 0, up + 1, 0); m.box('paint', white, wide, .08, .1, 0, up + .16, 0)
          for (let k = -5; k <= 5; k++) m.box('paint', white, .06, .8, .06, k * wide / 11.6, up + .58, 0)
          for (let k = -2; k <= 2; k++) m.put('ball', 'leaf', ['#b8461f', '#d98a26', '#8c8f3a'][(k + i + 9) % 3], .62, .3, .3, k * .68, up + 1.02 - .1 * (2 - Math.abs(k)), .1)
        }
        // Swags of cloth in autumn colors.
        for (const s of [-1, 0, 1]) m.box('canvas', ['#b8432a', '#e0a02e', '#d9701f'][s + 1], wide / 3.1, .3 - Math.abs(s) * .06, .03, s * wide / 3, eave - .02, .12)
      })
      if (i !== 7) low(kit, x + mx, z + mz, 1.5, 1.5, 1.7)
    }
    m.put('oct', 'paint', white, R * 2 + 1, .16, R * 2 + 1, 0, eave + .22, 0)
    m.put('octroof', 'shingle', '#80624f', R * 2 + 1.5, 2.1, R * 2 + 1.5, 0, eave + 1.32, 0)
    // The little lantern on top.
    m.put('oct', 'paint', white, 1.5, .9, 1.5, 0, eave + 2.2, 0); m.put('oct', 'lamp', '#ffd48a', 1.2, .5, 1.56, 0, eave + 2.25, 0); m.put('octroof', 'shingle', '#80624f', 2, .9, 2, 0, eave + 3.1, 0)
    m.put('ball', 'brass', '#d9a441', .24, .24, .24, 0, eave + 3.6, 0); m.bar('brass', '#d9a441', [0, eave + 3.5, 0], [0, eave + 4.3, 0], .05)
    for (const s of [-1, 1]) { m.pumpkin(s * 1.9, R + 1, .9); m.pumpkin(s * 2.6, R + .7, .6); m.pumpkin(s * 2, R + 1.75, .45) }
  })
  land.walk?.(x, z, 6.4, 6.4, { y: up }); land.walk?.(x, z + 4.25, 2.8, 2.2, { y: [up, 0] })
}

function church(m, { solid, use, say, T, scene, clock }) {
  const p = plot('church'), W = 9, D = 14.5, wall = 5.6, rise = 4.2
  const window = (u, y, v, w, h, turn) => m.at(u, v, turn, () => {
    m.put('arch', 'paint', white, w + .34, h + .3, .14, 0, 0, 0); m.put('arch', 'glass', '#6b7f86', w, h, .2, 0, .12, 0); m.put('arch', 'lamp', '#ffc873', w - .16, h - .16, .22, 0, .2, 0)
    m.box('paint', white, .07, h, .27, 0, h / 2, 0); for (const k of [.3, .58]) m.box('paint', white, w, .06, .27, 0, h * k, 0)
    m.box('paint', white, w + .5, .14, .34, 0, -.02, .06)
  }, y)
  m.at(p.x, p.z, p.turn, () => {
    m.box('drystone', '#a29a8d', W + .4, .7, D + .4, 0, .3, -2)
    m.box('siding', white, W, wall - .5, D, 0, .5 + wall / 2 - .25, -2)
    m.put('gable', 'siding', white, W, rise, D, 0, wall, -2)
    const slope = Math.atan2(rise, W / 2), long = Math.hypot(rise, W / 2) + .55
    for (const s of [-1, 1]) {
      m.box('shingle', slate, long, .18, D + 1, s * (W / 4 + .12), wall + rise / 2 + .02, -2, { rz: -s * slope }); m.box('paint', white, .3, .3, D + .8, s * (W / 2 + .1), wall - .08, -2)
      for (const v of [-7, -3.7, -.4]) window(s * W / 2, 1.5, v, 1.3, 3.2, s * Math.PI / 2)
      window(s * 3.1, 1.6, D / 2 - 2, 1.1, 2.8, 0)
      m.box('paint', white, .3, wall, .3, s * W / 2, wall / 2 + .4, D / 2 - 2)
    }
    // The tower, the belfry with its bell, and the spire.
    const f = 5.2, w = 3.7
    m.box('drystone', '#a29a8d', w + .4, .7, w + .4, 0, .3, f); m.box('siding', white, w, 9.4, w, 0, 5.1, f)
    m.box('paint', white, w + .6, .26, w + .6, 0, 9.9, f); m.box('paint', white, w + .3, .2, w + .3, 0, 9.65, f)
    window(0, 5.2, f + w / 2, 1.2, 2.5, 0)
    for (const s of [-1, 1]) { window(s * w / 2, 5.4, f, 1, 2.2, s * Math.PI / 2); for (const v of [-1, 1]) m.box('paint', white, .5, 2.7, .5, s * 1.25, 11.3, f + v * 1.25) }
    m.box('teak', '#8a6a4a', 2.9, .1, 2.9, 0, 10.05, f)
    m.box('paint', white, 3.2, .3, 3.2, 0, 12.75, f); m.box('paint', cream, 3.5, .14, 3.5, 0, 12.96, f)
    m.put('spire', 'shingle', slate, 3.3, 7.6, 3.3, 0, 16.8, f); m.put('ball', 'brass', '#d9a441', .4, .4, .4, 0, 20.7, f); m.bar('brass', '#d9a441', [0, 20.6, f], [0, 22, f], .08); m.box('brass', '#d9a441', .7, .08, .08, 0, 21.5, f)
    // A clock below the belfry.
    m.put('cyl', 'paint', white, 1.7, .12, 1.7, 0, 8.75, f + w / 2 + .05, { rx: Math.PI / 2 }); m.put('ring', 'paint', '#39424a', 1.7, 1.7, 1, 0, 8.75, f + w / 2 + .1)
    // Red doors at the top of three steps.
    for (let i = 0; i < 3; i++) m.box('limestone', '#bdb5a5', 3.8 - i * .4, .23, 2.1 - i * .5, 0, .115 + i * .23, f + w / 2 + .9 - i * .25)
    m.put('arch', 'paint', white, 2.3, 3.7, .2, 0, .69, f + w / 2); m.put('arch', 'paint', '#a3352a', 1.9, 3.4, .26, 0, .69, f + w / 2); m.box('paint', '#6d2019', .05, 3.2, .3, 0, 2.3, f + w / 2)
    for (const s of [-1, 1]) {
      m.put('ball', 'brass', '#d9a441', .12, .12, .12, s * .2, 1.9, f + w / 2 + .18); m.put('ring', 'leaf', '#a8481f', .8, .8, 2.2, s * .5, 2.7, f + w / 2 + .18)
      m.box('lamp', '#ffd08a', .24, .42, .24, s * 1.5, 2.9, f + w / 2 + .2); m.box('steel', '#33363a', .32, .06, .32, s * 1.5, 3.15, f + w / 2 + .2)
      for (let i = 0; i < 3; i++) m.pumpkin(s * (1.9 + i * .3), f + w / 2 + .8 + i * .5, .7 - i * .12)
    }
  })
  solid(p.x, p.z - 2, W + .4, D + .4); solid(p.x, p.z + 5.2, 4, 4)
  // Hands that keep the island's time, and a bell that swings.
  const metal = new T.MeshStandardMaterial({ color: '#2b3036' }), hands = [[.62, .07], [.42, .1]].map(([l, w]) => {
    const h = new T.Mesh(new T.BoxGeometry(w, l, .04).translate(0, l / 2, 0), metal); h.position.set(p.x, 8.75, p.z + 5.2 + 1.85 + .16); scene.add(h); return h
  })
  const bell = new T.Group(), cup = new T.Mesh(new T.LatheGeometry([[0, 0], [.3, -.03], [.42, -.35], [.5, -.8], [.72, -1.05], [.66, -1.05], [0, -.9]].map(a => new T.Vector2(...a)), 20), new T.MeshStandardMaterial({ color: '#c08d3a', metalness: .9, roughness: .3, side: T.DoubleSide }))
  bell.add(cup); bell.position.set(p.x, 12.4, p.z + 5.2); scene.add(bell)
  let swing = 0, from = 0
  bell.userData.ring = () => { swing = 1; toll() }
  use({ x: p.x + 3.4, z: p.z + 9.4 }, 'Ring the church bell', () => { bell.userData.ring(); say(['Bong! The whole town looks at its watch.', 'Bong! Somebody shouts that it is not even noon.', 'Bong! Nine pigeons change their plans.'][from++ % 3]) }, 3.4)
  return void kitEvery(arguments[1], (dt, t) => {
    swing = Math.max(0, swing - dt / 7); bell.rotation.z = Math.sin(t * 3.6) * .8 * swing
    const min = clock.minutes; hands[0].rotation.z = -(min % 60) / 60 * 2 * Math.PI; hands[1].rotation.z = -(min % 720) / 720 * 2 * Math.PI
  })
}
const kitEvery = ({ every }, fn) => every(fn)
// Four soft strokes, made here.
let audio
export function toll(notes = [220, 220, 220], gap = 1.5, length = 3.2, loud = .12, parts = [[1, 1], [2.01, .5], [2.76, .35], [5.4, .12]]) {
  try {
    audio ??= new AudioContext(); audio.resume?.()
    notes.forEach((n, i) => {
      const at = audio.currentTime + .03 + i * gap
      if (n) for (const [k, v] of parts) {
        const o = audio.createOscillator(), g = audio.createGain()
        o.frequency.value = n * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud * v, at + .012); g.gain.exponentialRampToValueAtTime(.0004, at + length / k ** .4)
        o.connect(g).connect(audio.destination); o.start(at); o.stop(at + length)
      }
    })
  } catch { /* No sound here. The bell still swings. */ }
}

// ---- Maples. The ones on the green frame the gazebo from where you arrive ----
export const MAPLES = [
  [-18.4, .4, 1.15], [18.2, .8, 1.2], [-18.6, -6.6, 1], [19, -7, 1.05], [-18.4, -14.4, 1.05], [18.6, -15.8, 1], [-8.8, 5.2, .72], [20, 8.6, .7],
  [-21, -52, 1.3], [-7.6, -56, 1.1], [7.6, -56, 1.2], [21, -52, 1.25], [-37, -52, 1.2], [38, -52, 1.3], [-45, -40, 1.1], [44, -40, 1.1], [-46, -13, 1.25], [-46, 1, 1.1], [46, -12, 1.2], [-41, 16, 1.1], [41, 15.6, 1],
  [-37, 23.4, 1.2], [-8.6, 23, 1], [9.4, 22.6, 1.1], [20, 25, 1.2], [9, 34, 1], [10.5, 50, 1.15], [-23, 38, .8], [-37, 35.6, .9], [-21, 58, 1], [-35, 58, 1.05], [-49, 48, 1], [-48, 27, 1.2],
  [31, 26, 1.1], [44, 33.6, .9], [42, 47.6, 1], [58, 45, 1.2], [68, 18, 1.2], [-66, 20, 1.3], [-60, 10, 1.2], [-58, -12, 1.2], [60, -10, 1.1], [15, 73, 1.1], [31, 64, 1.1], [-8, 66, 1.2]
]
function trees({ nature }) {
  MAPLES.forEach(([x, z, size], i) => nature.tree('maple', x, z, { size, color: FALL[(i * 3 + (i >> 2)) % 7] }))
  for (const [x, z, s] of [[-53, -46, 1.2], [52, -52, 1.2], [-70, -8, 1.2], [70, -8, 1.1], [-27, -58, 1.3], [28, -60, 1.3], [0, -66, 1.4], [-12, -66, 1.1], [14, -68, 1.2]]) nature.tree('pine', x, z, { size: s, color: '#4f6b45' })
  for (const [x, z] of [[-53, 22], [27, 53], [34, 58], [-70, -28], [48, 14]]) nature.tree('birch', x, z, { color: '#e3b23a' })
  // Low borders: mums and small bushes by the church and round the statue.
  for (const s of [-1, 1]) {
    nature.flowers(s * 4.4, -38.6, 1.1, { color: ['#d9701f', '#b8322a', '#eebc3c'] }); nature.flowers(s * 4.6, -3, .9, { color: ['#d9701f', '#8a3a5c', '#eebc3c'] }); nature.flowers(s * 5, -15.4, .9, { color: ['#e0a02e', '#b8322a'] })
  }
  nature.flowers(STATUE.x, STATUE.z + 2.2, 1.2, { color: ['#d9701f', '#eebc3c', '#8a3a5c'] })
}

function lights({ blocks }) {
  const warm = { colors: ['#ffd48a'], spacing: 1, poles: 0 }, string = (a, b, y, y2 = y, sag = .8) => blocks.add('string lights', a[0], a[1], { ...warm, y, to: [b[0] - a[0], y2 - y, b[1] - a[1]], sag })
  const { x, z } = GAZEBO, posts = [[-18.4, .4], [18.2, .8], [-18.4, -14.4], [18.6, -15.8]]
  // From the gazebo's eave out to the trees.
  for (const [u, v] of posts) { const a = Math.atan2(u - x, v - z); string([x + Math.sin(a) * 4.4, z + Math.cos(a) * 4.4], [u, v], 4.1, 4.3) }
  // Over the streets, zigzag from the lamps.
  for (const s of [-1, 1]) { string([s * 21.4, -4], [s * 31.6, -.2], 4.6, 5, .6); string([s * 21.4, -20], [s * 31.6, -12], 4.6, 5, .6) }
  for (const [a, b] of [[-20.6, -9], [-6.6, -14], [6.6, 14], [20.6, 9]]) string([a, -36], [b, -26.4], 5, 4.6, .6)
}

// ---- Leaves: thousands on the ground, a few hundred in the air ----
export const flurry = { bursts: [] }
function leaves({ T, scene, every, hero, weather }) {
  // One maple leaf, folded a little along its middle.
  const tips = [[0, -.5], [.12, -.2], [.42, -.26], [.3, -.02], [.5, .16], [.26, .18], [.2, .32], [0, .56]], at = [0, 0, 0], index = []
  for (const s of [1, -1]) { const k = at.length / 3; for (const [u, v] of tips) at.push(u * s, Math.abs(u) * .4, v); for (let i = 0; i < tips.length - 1; i++) index.push(...s > 0 ? [0, k + i + 1, k + i] : [0, k + i, k + i + 1]) }
  const leaf = new T.BufferGeometry(); leaf.setAttribute('position', new T.Float32BufferAttribute(at, 3)); leaf.setIndex(index); leaf.computeVertexNormals()
  const skin = new T.MeshLambertMaterial({ side: T.DoubleSide }), o = new T.Object3D(), c = new T.Color()
  const lying = 3000, floor = new T.InstancedMesh(leaf, skin, lying)
  // Most of them lie under a tree, thick near the trunk. The rest blew into the gutters.
  for (let i = 0; i < lying; i++) {
    const [x, z, s] = MAPLES[Math.floor(chance(i) ** 1.5 * 34)], a = chance(i + .3) * 6.283, r = 3.6 * s * Math.sqrt(chance(i + .6)) * (1 + chance(i + .1)), edge = i % 6 === 0
    const u = edge ? (i % 12 ? -1 : 1) * (21.9 + chance(i * 2) * .7) : x + Math.cos(a) * r, v = edge ? -26 + 36 * chance(i * 3) : z + Math.sin(a) * r
    o.position.set(u, .075 + .05 * chance(i + .9) + (Math.abs(u) > 27.7 && Math.abs(u) < 31.6 || v < -32.7 && v > -36 ? .04 : 0), v); o.rotation.set((chance(i + .2) - .5) * .7, chance(i + .4) * 6.283, (chance(i + .5) - .5) * .7); o.scale.setScalar(.2 + .17 * chance(i + .7)); o.updateMatrix()
    floor.setMatrixAt(i, o.matrix); floor.setColorAt(i, c.set(FALL[Math.floor(chance(i + .8) * 7)]).offsetHSL(0, 0, (chance(i * 5) - .5) * .12))
  }
  floor.receiveShadow = true; floor.computeBoundingSphere(); scene.add(floor)
  const n = 420, air = new T.InstancedMesh(leaf, skin, n)
  air.frustumCulled = false; air.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(air)
  const bits = Array.from({ length: n }, (_, i) => { air.setColorAt(i, c.set(FALL[i % 7])); return { x: 0, y: -1, z: 0, vx: 0, vy: 0, vz: 0, s: .22 + .14 * chance(i), rest: 0, i } })
  const drop = (b, anywhere) => {
    // From a tree near the player, so there is always one coming down.
    let best = MAPLES[0]
    for (let k = 0; k < 3; k++) { const t = MAPLES[Math.floor(Math.random() * MAPLES.length)]; if (!k || Math.hypot(t[0] - hero.position.x, t[1] - hero.position.z + 8) < Math.hypot(best[0] - hero.position.x, best[1] - hero.position.z + 8)) best = t }
    const a = Math.random() * 6.283, r = Math.random() * 3.2 * best[2]
    Object.assign(b, { x: best[0] + Math.cos(a) * r, z: best[1] + Math.sin(a) * r, y: anywhere ? Math.random() * 6 : 3 + Math.random() * 4 * best[2], vx: 0, vz: 0, vy: 0, rest: 0 })
  }
  bits.forEach(b => drop(b, true))
  let next = 0
  // A pile that somebody jumped in.
  flurry.burst = (x, z, count = 90, up = 5) => {
    for (let k = 0; k < count; k++) { const b = bits[next = (next + 1) % n], a = Math.random() * 6.283, v = Math.random() * 3.4; Object.assign(b, { x: x + Math.cos(a) * .5, y: .4, z: z + Math.sin(a) * .5, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (.5 + Math.random()), rest: 0 }) }
  }
  every((dt, t) => {
    dt = Math.min(dt, .05)
    const wind = .35 + 2.6 * (weather?.wind ?? .2)
    for (const b of bits) {
      if (b.y <= .09) { b.y = .09; if ((b.rest += dt) > 5) drop(b) } else {
        const slow = Math.exp(-dt * 2.2)
        b.vy = Math.max(-1.1, b.vy - dt * 5); b.vx = b.vx * slow + wind * .5 * (1 - slow); b.vz = b.vz * slow
        b.x += (b.vx + Math.sin(t * 1.7 + b.i) * .7) * dt; b.z += (b.vz + Math.cos(t * 1.3 + b.i * 2) * .7) * dt; b.y += b.vy * dt
      }
      const down = b.rest > 0, a = t * (1.6 + b.i % 5 * .3) + b.i
      o.position.set(b.x, b.y, b.z); o.rotation.set(down ? .1 : Math.sin(a) * 1.1, b.i + (down ? 0 : t * .6), down ? .1 : Math.cos(a * .8) * 1.1); o.scale.setScalar(b.s * Math.min(1, (5 - b.rest) * 2)); o.updateMatrix(); air.setMatrixAt(b.i, o.matrix)
    }
    air.instanceMatrix.needsUpdate = true
  })
}
