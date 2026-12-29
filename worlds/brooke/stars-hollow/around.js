// The edge of town: the brook, the covered bridge, the swan pond and the street of homes.
import { maker, board, low, FALL, chance, along } from './make.js'
import { POND, BRIDGE, plot } from './plots.js'
import { flurry, toll } from './square.js'

const BROOK = [[68, -9], [57, 9], [45, 20], [36, 31], [32, 42], [29.4, 51], [24.6, 57.6]], wide = 1.7
const white = '#f3efe4', red = '#9c3527'

export function around(kit) {
  const m = maker(kit)
  bridge(m, kit); fences(m, kit); welcome(m, kit); dock(m, kit)
  brook(m, kit)
  kit.scene.add(m.done('around'))
  swans(kit); piles(kit)
  const { blocks } = kit
  for (const [x, z] of [[5, 27], [-5, 33], [5, 58], [-5, 66], [5, 36.6], [-12, 38.5], [-27, 38.5], [-43, 38.5], [-20.5, 45.5], [-35, 45.5], [15, 38.4], [22, 45.8], [43, 38.2], [10.4, 57]]) blocks.add('street lamp', x, z)
  for (const [x, z, turn] of [[11.4, 53.6, .7], [22, 52, -.25]]) blocks.add('bench', x, z, { turn })
}

function brook(m, kit) {
  const { T, scene, every } = kit, line = new T.CatmullRomCurve3(BROOK.map(([x, z]) => new T.Vector3(x, 0, z))), steps = 90, at = [], uv = [], index = [], p = new T.Vector3(), t = new T.Vector3()
  for (let i = 0; i <= steps; i++) {
    line.getPointAt(i / steps, p); line.getTangentAt(i / steps, t)
    const w = wide * (1 + .16 * Math.sin(i * .7) + .1 * Math.sin(i * 1.9)), under = Math.abs(p.x - BRIDGE.x) < 5 && Math.abs(p.z - BRIDGE.z) < 4
    for (const s of [-1, 1]) {
      at.push(p.x - t.z * w * s, .085, p.z + t.x * w * s); uv.push(s, i / steps * 62)
      if (i < steps) for (let k = 0; k < 2; k++) {
        const n = i * 7 + k * 3 + s, big = .28 + .62 * chance(n) ** 3, off = w + (chance(n + .5) - .25) * .4, u = k * .55
        if (!under || Math.abs(p.z - BRIDGE.z) > 3) m.put('stone', 'rock', ['#9a9184', '#8a8378', '#a79c8a', '#7c776e'][n & 3], big, big, big * 1.15, p.x - t.z * off * s + t.x * u, big * .16, p.z + t.x * off * s + t.z * u, { ry: n })
      }
    }
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    // Too wide to jump, except over the bridge.
    if (i % 2 === 0 && Math.abs(p.z - BRIDGE.z) > BRIDGE.width / 2 + .4 && i < steps - 6) low(kit, p.x, p.z, 2.4, 1.7, .5)
  }
  // Stones in the stream.
  for (let i = 4; i < 86; i += 5) { line.getPointAt(i / steps, p); const s = .35 + .5 * chance(i); m.put('stone', 'rock', '#7f7a70', s, s, s, p.x + (chance(i * 3) - .5) * 1.6, .06, p.z + (chance(i * 7) - .5) * 1.2, { ry: i }) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals()
  if (g.attributes.normal.getY(0) < 0) { g.setIndex(index.reverse()); g.computeVertexNormals() }
  const now = { value: 0 }, water = new T.MeshStandardMaterial({ color: '#3f5a52', roughness: .12, metalness: 0 })
  water.onBeforeCompile = s => {
    s.uniforms.now = now
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBrook;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBrook=uv;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vBrook;uniform float now;
float hb(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float nb(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hb(i),hb(i+vec2(1,0)),f.x),mix(hb(i+vec2(0,1)),hb(i+vec2(1,1)),f.x),f.y);}
float wb(vec2 p){return nb(p*vec2(2.,1.3)-vec2(0.,now*1.5))*.6+nb(p*vec2(4.6,3.1)-vec2(now*.3,now*2.4))*.4;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float wv=wb(vBrook),edge=smoothstep(.55,1.,abs(vBrook.x));
diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.4*wv),vec3(.36,.33,.24),edge*.6);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.88),smoothstep(.68,.8,wv)*.55);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec2 bd=vec2(wb(vBrook+vec2(.05,0.))-wv,wb(vBrook+vec2(0.,.05))-wv)*2.6;normal=normalize(normal+(viewMatrix*vec4(-bd.x,0.,-bd.y,0.)).xyz);`)
  }
  const mesh = new T.Mesh(g, water); mesh.receiveShadow = true; scene.add(mesh)
  every(dt => { now.value += dt })
}

// Red boards, a shingle roof and open lattice, so you can see out and the street can see in.
function bridge(m, kit) {
  const { land, scene, touch } = kit, { x, z, length: L, width: W } = BRIDGE, up = .55, eave = 3.7, rise = 1.9
  m.at(x, z, 0, () => {
    for (const s of [-1, 1]) {
      m.box('drystone', '#988f82', 2.2, up, W + .8, s * (L / 2 - 1.3), up / 2 - .04, 0)
      m.box('teak', '#a88660', 1.7, .1, W - .5, s * (L / 2 + .8), up / 2 + .02, 0, { rz: -s * Math.atan2(up, 1.7) })
      m.box('bark', '#6a4b38', L, .3, .3, 0, up - .2, s * (W / 2 - .3))
      const v = s * W / 2
      m.box('siding', red, L, .95, .12, 0, up + .47, v); m.box('paint', white, L + .1, .1, .24, 0, up + .98, v); m.box('siding', red, L, .4, .14, 0, eave - .15, v)
      const n = 7
      for (let i = 0; i <= n; i++) {
        const u = -L / 2 + .12 + i * (L - .24) / n
        m.box('paint', '#7f2a1f', .2, eave - up, .2, u, (eave + up) / 2, v)
        if (i < n) { const q = u + (L - .24) / n; m.bar('paint', '#8c3024', [u, up + 1, v], [q, eave - .3, v], .1); if (s < 0) m.bar('paint', '#8c3024', [q, up + 1, v], [u, eave - .3, v], .1) }
      }
      const slope = Math.atan2(rise, W / 2 + .4), long = Math.hypot(rise, W / 2 + .4)
      m.box('shingle', '#6b5a50', L + 1.4, .16, long + .2, 0, eave + rise / 2, s * (W / 4 + .2), { rx: s * slope })
      m.box('lamp', '#ffd08a', .22, .34, .22, s * 3.4, eave - .5, 0); m.bar('steel', '#33363a', [s * 3.4, eave - .3, 0], [s * 3.4, eave + .3, 0], .04)
      // The two fronts.
      const e = s * L / 2
      m.at(e, 0, Math.PI / 2, () => {
        m.put('gable', 'siding', red, W + .3, rise + .02, .16, 0, eave, 0); m.box('siding', red, W + .2, .5, .16, 0, eave - .2, 0); m.box('paint', white, W + .3, .12, .22, 0, eave - .46, 0)
        for (const k of [-1, 1]) { m.box('paint', white, .3, eave - up, .26, k * (W / 2 - .02), (eave + up) / 2, 0); m.bar('paint', white, [k * (W / 2 + .3), eave - .1, s * .1], [0, eave + rise - .02, s * .1], .2, .16); m.bar('paint', white, [k * (W / 2 - .1), eave - 1.3, 0], [k * (W / 2 - 1), eave - .45, 0], .16) }
        for (const k of [-1, 1]) m.box('lamp', '#ffd08a', .24, .4, .24, k * 2.1, eave - .75, s * .3)
        m.put('ring', 'leaf', '#a8481f', 1, 1, 2.4, 0, eave + .75, s * .12); m.pumpkin(-2.9, s * 1.2, .7, -.02); m.pumpkin(2.95, s * 1.1, .55, -.02)
      })
    }
    for (let i = 0; i < 28; i++) m.box('teak', ['#a88660', '#9a7a56', '#b39069'][i % 3], L / 28 - .02, .1, W - .3, -L / 2 + (i + .5) * L / 28, up - .05, 0)
    for (let i = 0; i < 6; i++) m.box('bark', '#6a4b38', .2, .2, W, -L / 2 + 1.2 + i * 2.32, eave, 0)
  })
  for (const s of [-1, 1]) {
    low(kit, x, z + s * W / 2, L, .35, 1.6)
    const name = board(kit, 3, .6); name.userData.words([['WALK YOUR HORSES', .54, .46]], white, '#7f2a1f'); name.position.set(x + s * (L / 2 + .12), eave - .12, z); name.rotation.y = s * Math.PI / 2; scene.add(name)
    land.walk(x + s * (L / 2 + .75), z, W - .5, 1.7, { turn: Math.PI / 2, y: s > 0 ? [up, 0] : [0, up] })
  }
  land.walk(x, z, L, W - .3, { y: up })
  // Boards that knock under your feet, low to high.
  for (let i = 0; i < 5; i++) touch({ x: x - 5 + i * 2.5, z }, 1.2, () => toll([98 + i * 9], 0, .16, .1, [[1, 1], [2.7, .4]]))
}

function fences(m, kit) {
  const run = (x0, x1, z) => {
    const n = Math.round((x1 - x0) / .24), mid = (x0 + x1) / 2
    for (const y of [.32, .72]) m.box('paint', white, x1 - x0, .07, .05, mid, y, z)
    for (let i = 0; i <= n; i++) { const post = i % 8 === 0 || i === n, x = x0 + i * (x1 - x0) / n; m.box('paint', white, post ? .13 : .1, post ? 1.12 : .92, post ? .13 : .04, x, post ? .56 : .5, z + (post ? 0 : .04)); if (post) m.put('spire', 'paint', white, .17, .14, .17, x, 1.18, z) }
    low(kit, mid, z, x1 - x0, .3, 1.1)
  }
  // A gap in front of each door.
  for (const [names, z] of [[['home 1', 'home 2'], 36.5], [['home 3', 'home 4', 'home 5'], 47.45]]) for (const n of names) { const { x } = plot(n); run(x - 5.6, x - 1.7, z); run(x + 1.7, x + 5.6, z); m.pumpkin(x - 2.1, z + (z < 40 ? -.6 : .6), .5); m.pumpkin(x + 2.2, z + (z < 40 ? -.6 : .6), .4) }
}

function welcome(m, kit) {
  const x = 8.6, z = 64, sign = board(kit, 4.6, 2.1)
  sign.userData.paint((c, W, H) => {
    c.fillStyle = '#2d4a3e'; c.fillRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#e8c25a'; c.lineWidth = 7; c.strokeRect(14, 14, W - 28, H - 28)
    c.textAlign = 'center'; c.font = `italic ${H * .15}px Georgia, serif`; c.fillText('Welcome to', W / 2, H * .3); c.fillStyle = '#fbf3dc'; c.font = `700 ${H * .27}px Georgia, serif`; c.fillText('Stars Hollow', W / 2, H * .59, W * .86)
    c.fillStyle = '#e8c25a'; c.font = `${H * .1}px Georgia, serif`; c.fillText('Coffee is always on', W / 2, H * .8)
    for (const [u, v, r] of [[.09, .22, .06], [.91, .22, .06], [.13, .77, .04], [.87, .77, .04]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = H * r * (i % 2 ? .42 : 1); c.lineTo(W * u + Math.sin(a) * q, H * v - Math.cos(a) * q) } c.fill() }
  })
  sign.position.set(x, 1.95, z + .12); kit.scene.add(sign)
  m.at(x, z, 0, () => {
    m.box('paint', '#24392f', 4.8, 2.3, .16, 0, 1.95, 0); m.box('shingle', '#6b5a50', 5.4, .12, .7, 0, 3.24, 0)
    for (const s of [-1, 1]) { m.box('paint', white, .28, 3.3, .28, s * 2.55, 1.65, 0); m.put('ball', 'brass', '#d9a441', .3, .3, .3, s * 2.55, 3.5, 0); m.box('lamp', '#ffd08a', .3, .12, .14, s * 1.2, 3.1, .3) }
    m.box('drystone', '#988f82', 5.8, .4, 1.1, 0, .15, .1)
    for (let i = 0; i < 8; i++) m.pumpkin(-2.6 + i * .74, .75 + .3 * (i % 2), .4 + .35 * chance(i))
  })
  kit.solid(x, z, 5.8, 1.2)
  kit.nature.flowers(x, z + 1.7, 1.2, { color: ['#d9701f', '#b8322a', '#eebc3c'] })
}

const DOCK = { x: 13.4, z: 62, w: 7.4, d: 2.2, y: .4 }
function dock(m, kit) {
  const { land } = kit
  const { x, z, w, d, y } = DOCK
  for (let i = 0; i < 17; i++) m.box('teak', ['#a88660', '#9a7a56', '#b39069'][i % 3], w / 17 - .03, .09, d, x - w / 2 + (i + .5) * w / 17, y - .04, z)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { m.cyl('bark', '#6a4b38', .2, .95, x - w / 2 + .3 + i * (w - .6) / 3, -.05, z + s * d / 2); if (i < 3) m.bar('rope', '#cbb387', [x - w / 2 + .3 + i * (w - .6) / 3, .8, z + s * d / 2], [x - w / 2 + .3 + (i + 1) * (w - .6) / 3, .8, z + s * d / 2], .05) }
  m.box('teak', '#a88660', .9, .1, d, x - w / 2 - .4, y / 2, z, { rz: Math.atan2(y, .9) })
  m.box('lamp', '#ffd08a', .22, .34, .22, x + w / 2 - .3, 1.05, z - d / 2)
  land.walk(x, z, w, d, { y }); land.walk(x - w / 2 - .4, z, d, 1, { turn: Math.PI / 2, y: [0, y] })
  // A pond closes itself off with boxes round its middle. A deck there lifts them, and these strips leave the dock open.
  land.walk(POND.x, POND.z, .6, .6, { y })
  const strip = (dz, h) => low(kit, POND.x, POND.z + dz, 2 * Math.sqrt(78 - dz * dz), h, .5)
  for (const q of [-1, 1]) { strip(q * 2.4, 2); strip(q * 4.4, 2); strip(q * 6.4, 2); strip(q * 8, 1.2) }
  low(kit, 22.8, POND.z, 10, 2.8, .5)
}

function swans(kit) {
  const { nature, scene, every, use, say, give, passport } = kit
  nature.pond(POND.x, POND.z, POND.radius, { color: '#978e80' })
  const bird = (big, c, young) => {
    const m = maker(kit), ball = (...a) => m.put('ball', 'paint', c, ...a)
    ball(.8, .55, 1.25, 0, .25, 0); ball(.3, .4, .5, 0, .42, -.62, { rx: .6 })
    for (const s of [-1, 1]) { ball(.22, .5, 1, s * .36, .4, -.1, { rx: .16, rz: s * .15 }); ball(.18, .34, .6, s * .3, .56, -.34, { rx: .4 }) }
    const n = young ? 4 : 11
    for (let i = 0; i < n; i++) { const k = i / (n - 1), h = young ? .3 : 1.05; ball(.24 - .07 * k, .24, .24 - .06 * k, 0, .35 + h * k, .5 + .16 * Math.sin(k * 4.4) + .04 * k) }
    const hy = young ? .7 : 1.45, hz = young ? .56 : .48
    ball(.28, .27, .36, 0, hy, hz + .06); m.put('cone', 'paint', young ? '#4a4a4a' : '#e8822a', .15, .28, .13, 0, hy - .03, hz + .34, { rx: Math.PI / 2 }); 
    for (const s of [-1, 1]) { m.put('ball', 'paint', '#ffffff', .12, .12, .1, s * .1, hy + .08, hz + .17); m.put('ball', 'paint', '#16181a', .07, .07, .06, s * .11, hy + .085, hz + .215) }
    const g = m.done('swan', { whole: true, shadow: false }); g.scale.setScalar(big); scene.add(g); return g
  }
  // Two parents and three grey young ones in a line behind.
  const flock = [[1.05, '#f7f4ec', 0], [.95, '#f7f4ec', 1.3], [.5, '#a9a296', 2.4], [.46, '#b3aca0', 3], [.48, '#9c968b', 3.6]].map(([s, c, lag], i) => ({ g: bird(s, c, i > 1), lag }))
  let s = 0, call = 0, fed = 0
  const path = t => [POND.x + 2.2 + Math.cos(t) * 3.9, POND.z + .2 + Math.sin(t) * 5 + Math.sin(t * 2) * .8]
  every((dt, time) => {
    call = Math.max(0, call - dt); s += dt * (call ? .16 : .1)
    for (const { g, lag } of flock) {
      let [x, z] = path(s - lag * .2), [u, v] = path(s - lag * .2 + .03)
      if (call) { const k = Math.min(1, call / 2, (12 - call) / 3), tx = DOCK.x + DOCK.w / 2 + 1 + lag * .25, tz = DOCK.z + (lag - 1.6) * .8; x += (tx - x) * k; z += (tz - z) * k; if (k > .5) [u, v] = [DOCK.x + 2, DOCK.z] }
      const want = Math.atan2(u - x, v - z), turn = Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y))
      g.position.set(x, .04 + Math.sin(time * 1.6 + lag * 3) * .025, z); g.rotation.set(call > 1 && call < 9 ? .12 + .1 * Math.sin(time * 5 + lag) : 0, g.rotation.y + turn * Math.min(1, dt * 3), Math.sin(time * 1.1 + lag) * .03)
    }
  })
  use({ x: DOCK.x + DOCK.w / 2 - .6, z: DOCK.z }, 'Feed the swans', () => {
    call = 12
    say(['Oats all round. The big one keeps an eye on you.', 'The smallest one eats the most.', 'One of them bows. It might have been a sneeze.'][fed++ % 3])
    if (fed === 1) give({ name: 'Swan feather', icon: '🪶' })
  }, 3)
}

// Raked up all morning. Somebody has to jump in.
function piles(kit) {
  const { T, scene, touch } = kit, spots = [[-9.4, 39.6, 1], [-24.5, 35.9, .9], [-36, 46.6, 1.05], [10.6, 1.8, 1.1], [-15.6, 6.4, 1.1], [16, -21.4, 1], [6.6, 24, .9]]
  // Leaves standing at every angle on a mound, one draw for all the piles.
  const each = 150, leaf = new T.CircleGeometry(.17, 5), mesh = new T.InstancedMesh(leaf, new T.MeshLambertMaterial({ side: T.DoubleSide }), spots.length * each), o = new T.Object3D(), c = new T.Color(), squash = spots.map(() => 1)
  const lay = () => {
    spots.forEach(([x, z, s], k) => { for (let i = 0; i < each; i++) {
      const a = i * 2.4, r = Math.sqrt((i + .5) / each), q = squash[k]
      o.position.set(x + Math.cos(a) * r * 1.15 * s * (2 - q), .05 + .72 * s * q * (1 - r * r) * (.85 + .2 * chance(i)), z + Math.sin(a) * r * 1.15 * s * (2 - q)); o.rotation.set(-1.57 + (chance(i) - .5) * 1.5, (chance(i + .5) - .5) * 1.5, i); o.scale.setScalar(.8 + .6 * chance(i + .2)); o.updateMatrix(); mesh.setMatrixAt(k * each + i, o.matrix)
    } }); mesh.instanceMatrix.needsUpdate = true
  }
  lay(); for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, c.set(FALL[Math.floor(chance(i * 1.7) * 7)]))
  mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); scene.add(mesh)
  spots.forEach(([x, z], k) => touch({ x, z }, 1.5, () => { flurry.burst(x, z, 90, 6); squash[k] = .35; lay(); toll([900, 1300, 700], .05, .09, .02, [[1, 1], [3.7, .7]]); setTimeout(() => { squash[k] = 1; lay() }, 9000) }))
}
