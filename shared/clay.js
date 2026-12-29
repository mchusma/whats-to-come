// Clay for building with. A land's build.js gets all of this as `clay`:
//
//   const snail = clay.pinch(
//     clay.blob('#e9a15b', 1.6, .6, .7),
//     clay.put(clay.coil('#b5482f', .5, .16), 0, .6, 0),
//     clay.put(clay.eyes(.2, .05), .7, .35, .3),
//   )
//   snail.position.set(3, .3, -2)
//   scene.add(snail)
//
// Sizes are in metres. Every shape is centred on its own middle, so lift it by half its height to
// stand it on the ground. Shapes are ordinary Three.js meshes: move, turn, scale and animate them.
import * as T from './three.js'

// ---- The surface: soft dents, uneven colour and a few finger prints ----

const noise = `
  float clayHash(vec3 p){p=fract(p*vec3(.1031,.1103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float clayNoise(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return 2.*mix(
      mix(mix(clayHash(i),clayHash(i+vec3(1,0,0)),f.x),mix(clayHash(i+vec3(0,1,0)),clayHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(clayHash(i+vec3(0,0,1)),clayHash(i+vec3(1,0,1)),f.x),mix(clayHash(i+vec3(0,1,1)),clayHash(i+vec3(1,1,1)),f.x),f.y),f.z)-1.;
  }
  // Small marks fade out with distance so nothing sparkles.
  float clayHeight(vec3 p){
    float px=length(fwidth(p)),near=1.-smoothstep(.12,.5,px);
    float h=.62*clayNoise(p*.55)*(1.-smoothstep(1.,3.,px))+.26*clayNoise(p*1.37+7.1)*(1.-smoothstep(.5,1.5,px));
    if(near>0.){
      vec3 cell=floor(p*.42),q=fract(p*.42)-.5;
      vec3 mid=.24*vec3(clayHash(cell+11.),clayHash(cell+23.),clayHash(cell+31.))-.12;
      float d=length((q-mid)*vec3(1.,.72,1.));
      h+=clayMarks*near*.13*sin(d*74.+2.2*clayNoise(p*.9))*step(.66,clayHash(cell+3.7))*(1.-smoothstep(.2,.38,d));
      h+=near*.08*clayNoise(p*vec3(3.1,9.,3.1));
    }
    return h;
  }
  vec3 clayNormal(vec3 at,vec3 N,float h,float depth){
    vec3 sx=dFdx(at),sy=dFdy(at),r1=cross(sy,N),r2=cross(N,sx);
    float det=dot(sx,r1);
    if(abs(det)<1e-10)return N;
    vec3 slope=sign(det)*depth*(dFdx(h)*r1+dFdy(h)*r2);
    slope/=max(1.,length(slope)/(abs(det)*.6));
    return normalize(abs(det)*N-slope);
  }
`
let made = 0

// clay('#e8503a') is a clay material for any mesh of your own.
// print is how big a thumb print is: bigger for a hill, smaller for a bug. marks: 0 leaves out the finger prints, for the ground.
export function clay(color = '#e8503a', { print = .09, marks = 1, ...more } = {}) {
  const material = new T.MeshStandardMaterial({ color, roughness: .68, ...more })
  const seed = ++made * 7.3 % 97
  material.onBeforeCompile = shader => {
    shader.uniforms.clayPrint = { value: print }
    shader.uniforms.clayMarks = { value: marks }
    shader.uniforms.claySeed = { value: seed }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vClay;uniform float clayPrint,claySeed;')
      // Marks keep their size when the thing is scaled.
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vClay=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))/clayPrint+claySeed;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vClay;uniform float clayPrint,clayMarks;' + noise)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float clayH=clayHeight(vClay);
        diffuseColor.rgb*=1.+.08*clayNoise(vClay*.31+4.)-.13*(1.-smoothstep(-.8,.35,clayH));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=clayNormal(-vViewPosition,normal,clayH,clayPrint*.16);')
  }
  material.customProgramCacheKey = () => 'clay'
  return material
}

// ---- Lumps: nothing made by hand is perfectly round ----

const hash = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n) }
const mix = (a, b, t) => a + (b - a) * t
function bumpy(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z)
  const s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k)
  const row = (b, c) => mix(hash(i, b, c), hash(i + 1, b, c), u)
  return mix(mix(row(j, k), row(j + 1, k), v), mix(row(j, k + 1), row(j + 1, k + 1), v), w) * 2 - 1
}
// Push a geometry in and out by `amount`, in lumps about `size` across.
export function lump(geometry, amount = .02, size = .3) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, seed = ++made * 3.7 % 61
  const at = (x, y, z) => bumpy(x / size + seed, y / size + seed, z / size)
  const P = new T.Vector3(), N = new T.Vector3(), slope = new T.Vector3(), e = size * .05
  for (let i = 0; i < p.count; i++) {
    P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i)
    const h = at(P.x, P.y, P.z)
    slope.set(at(P.x + e, P.y, P.z) - h, at(P.x, P.y + e, P.z) - h, at(P.x, P.y, P.z + e) - h).multiplyScalar(amount / e)
    P.addScaledVector(N, h * amount)
    slope.addScaledVector(N, -slope.dot(N))
    N.sub(slope).normalize()
    p.setXYZ(i, P.x, P.y, P.z); n.setXYZ(i, N.x, N.y, N.z)
  }
  geometry.computeBoundingSphere()
  geometry.computeBoundingBox()
  return geometry
}

// ---- Shapes. The first word is always the colour ----

// True while creature({ simple: true }) is being made: everything comes out plain and about ten times lighter.
let light = false
// True while a full creature is being made, whose hats, teeth and tufts are small enough for fewer triangles.
let trim = false
// `thick` is the thinnest part, so small things get small lumps and small prints.
function shape(geometry, color, thick) {
  if (light) return new T.Mesh(geometry, new T.MeshLambertMaterial({ color }))
  lump(geometry, thick * .06, thick * 1.1)
  const mesh = new T.Mesh(geometry, clay(color, { print: Math.min(.4, Math.max(.035, thick * .2)) }))
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
// Small things need fewer triangles.
const round = radius => light ? radius < .12 ? [4, 2] : radius < .2 ? [5, 3] : [6, 4] : trim ? radius < .08 ? [8, 6] : radius < .2 ? [12, 8] : [18, 12] : radius < .08 ? [12, 8] : radius < .2 ? [18, 12] : radius < .7 ? [28, 20] : [40, 28]
export const ball = (color, radius = .5) => shape(new T.SphereGeometry(radius, ...round(radius)), color, radius)
// A ball squashed to a width, height and depth.
export function blob(color, width = 1, height = .7, depth = width) {
  const g = new T.SphereGeometry(.5, ...round(Math.max(width, height, depth) / 2)), n = g.attributes.normal, v = new T.Vector3()
  g.scale(width, height, depth)
  for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
  return shape(g, color, Math.min(width, height, depth) / 2)
}
// A fat roll standing up. Lay it down with .rotation.z = Math.PI / 2
export const log = (color, length = 1.5, radius = .25) =>
  shape(new T.CapsuleGeometry(radius, Math.max(.001, length - radius * 2), light ? 1 : trim ? 3 : radius < .2 ? 4 : 10, round(radius)[0]), color, radius)
// A block with soft edges. `soft` is how round they are.
export function slab(color, width = 1, height = .4, depth = 1, soft = Math.min(width, height, depth) * .35) {
  const cuts = size => light ? 1 : trim ? 5 : Math.min(soft < .06 ? 12 : 48, Math.max(8, Math.ceil(size / soft * 3)))
  const g = new T.BoxGeometry(width, height, depth, cuts(width), cuts(height), cuts(depth))
  const p = g.attributes.position, half = new T.Vector3(width, height, depth).multiplyScalar(.5).subScalar(soft)
  const v = new T.Vector3(), inner = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    inner.copy(v).clamp(half.clone().negate(), half)
    v.sub(inner).normalize()
    g.attributes.normal.setXYZ(i, v.x, v.y, v.z)
    v.multiplyScalar(soft).add(inner)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  return shape(g, color, Math.min(width, height, depth) / 2)
}
export function cone(color, radius = .5, height = 1) {
  const slant = Math.hypot(radius, height), r = Math.min(radius, height) * .3
  const on = d => new T.Vector2(radius * (1 - d / slant), height * d / slant)
  const top = height - r * .55, points = []
  const bend = (a, b, c) => points.push(...new T.QuadraticBezierCurve(a, b, c).getPoints(8))
  points.push(new T.Vector2(0, 0), new T.Vector2(radius * .4, 0))
  bend(new T.Vector2(radius - r, 0), new T.Vector2(radius, 0), on(r))
  for (let i = 1; i < 10; i++) points.push(on(mix(r, slant - r, i / 10)))
  bend(on(slant - r), new T.Vector2(radius * (1 - top / height), top), new T.Vector2(0, top))
  return shape(new T.LatheGeometry(light ? points.filter((p, i) => !i || i % 9 === 1 || i === points.length - 1) : trim ? points.filter((p, i) => i % 3 === 0 || i === points.length - 1) : points, light ? 5 : trim ? 9 : radius < .3 ? 20 : 40).translate(0, -height / 2, 0), color, radius * .6)
}
// A doughnut, standing up like a hoop.
export const ring = (color, radius = .6, thick = .18) => shape(new T.TorusGeometry(radius, thick, ...light ? [3, 8] : trim ? [7, 20] : radius < .4 ? [10, 32] : [20, 72]), color, thick)
// A rolled snake through a list of points: rope('#f80', [[0, 0, 0], [1, 1, 0], [2, 0, 0]])
export const rope = (color, points, thick = .1) => shape(snake(points.map(p => Array.isArray(p) ? new T.Vector3(...p) : p), thick), color, thick)
function snake(points, thick) {
  const curve = new T.CatmullRomCurve3(points)
  const fine = thick < .05
  const steps = light ? Math.min(60, Math.max(2, Math.ceil(curve.getLength() / thick / 4))) : trim ? Math.min(170, Math.max(6, Math.ceil(curve.getLength() / thick * .7))) : Math.min(400, Math.max(fine ? 8 : 12, Math.ceil(curve.getLength() / thick * (fine ? 1 : 1.4))))
  const sides = light ? 3 : trim ? fine ? 6 : 8 : fine ? 8 : thick < .1 ? 12 : 16, caps = light ? 1 : trim ? 2 : fine ? 3 : 6
  const { normals, binormals, tangents } = curve.computeFrenetFrames(steps)
  // Round both ends with a few shrinking rings.
  const rings = []
  for (let i = 0; i < caps; i++) rings.push([0, -Math.PI / 2 * (1 - i / caps)])
  for (let i = 0; i <= steps; i++) rings.push([i, 0])
  for (let i = 1; i <= caps; i++) rings.push([steps, Math.PI / 2 * i / caps])
  const position = [], normal = [], index = [], n = new T.Vector3(), c = new T.Vector3()
  rings.forEach(([i, tip], row) => {
    curve.getPointAt(i / steps, c)
    for (let j = 0; j <= sides; j++) {
      const a = j / sides * Math.PI * 2
      n.set(0, 0, 0).addScaledVector(normals[i], Math.cos(a) * Math.cos(tip)).addScaledVector(binormals[i], Math.sin(a) * Math.cos(tip)).addScaledVector(tangents[i], Math.sin(tip))
      normal.push(n.x, n.y, n.z)
      position.push(c.x + n.x * thick, c.y + n.y * thick, c.z + n.z * thick)
      if (row && j) { const b = row * (sides + 1) + j, a = b - sides - 1; index.push(a - 1, a, b - 1, b - 1, a, b) }
    }
  })
  return solidOf(position, normal, index)
}
function solidOf(position, normal, index) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  return g
}
// A rolled-up snake, like a snail's shell. It stands up like a hoop.
export function coil(color, radius = .5, thick = .13, turns = Math.max(1, (radius - thick) / (thick * 1.8))) {
  const points = []
  for (let i = 0, n = Math.ceil(turns * 12); i <= n; i++) {
    const a = i / 12 * Math.PI * 2, r = mix(thick * .4, radius - thick, i / n)
    points.push([Math.cos(a) * r, Math.sin(a) * r, (1 - i / n) * thick * .8])
  }
  return rope(color, points, thick)
}
// Shiny black beads that look along z. eyes(gap between them, size of each)
export function eyes(gap = .25, size = .05) {
  const pair = new T.Group()
  const bead = new T.MeshStandardMaterial({ color: '#17141a', roughness: .16 })
  const shine = new T.MeshBasicMaterial({ color: '#fff' })
  for (const side of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(size, 18, 14), bead)
    eye.position.x = side * gap / 2
    eye.scale.set(1, 1.15, .7)
    const glint = new T.Mesh(new T.SphereGeometry(size * .26, 8, 6), shine)
    glint.position.set(size * .3, size * .36, size * .86)
    eye.add(glint)
    pair.add(eye)
  }
  return pair
}

// ---- Putting pieces together ----

export function put(piece, x = 0, y = 0, z = 0) { piece.position.set(x, y, z); return piece }
// Press pieces into one thing you can move as a whole. Let them overlap a little so they look stuck on.
export function pinch(...pieces) {
  const whole = new T.Group()
  whole.add(...pieces.flat())
  return whole
}

// Letters rolled from little snakes. Each stroke is a list of x, y points on a grid 4 wide and 6 tall.
const letters = {
  A: '0026 2640 1232', B: '0006 0626352303 032342412000', C: '452604022041', D: '0006 062644422000', E: '0600 0646 0333 0040',
  F: '0600 0646 0333', G: '452604022041 4143 4323', H: '0006 4046 0343', I: '2026', J: '46412001', K: '0006 0246 1340', L: '0600 0040',
  M: '0006 0622 2246 4640', N: '0006 0640 4046', O: '26040220424426', P: '0006 0626452303', Q: '26040220424426 2240', R: '0006 0626452303 2340',
  S: '4526051333412001', T: '2026 0646', U: '0602204246', V: '0620 2046', W: '0610 1024 2430 3046', X: '0046 0640', Y: '0623 4623 2320', Z: '0646 4600 0040',
  0: '26040220424426', 1: '2026 1526', 2: '0526453200 0040', 3: '05264523 23422001', 4: '3036 3601 0141', 5: '4606 0603 0333412001',
  6: '36140220423313', 7: '0646 4610', 8: '2605234526 2301204123', 9: '33130526454210', '-': '1333',
}
// word('Hello', 1, '#fff') is clay writing one metre tall that faces z. userData.width says how long it is.
export function word(text, height = 1, color = '#fff6e4') {
  const cell = height / 6, thick = height * .095, strokes = []
  let x = 0
  for (const l of String(text).toUpperCase()) {
    const lines = letters[l]?.split(' ') ?? [], narrow = 'I'.includes(l)
    for (const s of lines) strokes.push(s.match(/../g).map(p => [x + (p[0] - (narrow ? 2 : 0)) * cell, (p[1] - 3) * cell, 0]))
    x += (lines.length ? narrow ? 0 : 4 : 2) * cell + cell * 1.7
  }
  const width = Math.max(0, x - cell * 1.7), position = [], normal = [], index = []
  // One mesh for the whole word keeps long signs quick to draw.
  for (const s of strokes) {
    const g = snake(s.map(p => new T.Vector3(p[0] - width / 2, p[1], p[2])), thick), first = position.length / 3
    position.push(...g.attributes.position.array); normal.push(...g.attributes.normal.array)
    for (const i of g.index.array) index.push(i + first)
    g.dispose()
  }
  const mesh = shape(solidOf(position, normal, index), color, thick)
  mesh.userData.width = width
  return mesh
}
// A board on two posts with clay writing on it. It stands on the ground and faces z.
export function sign(text, board = '#c98a56', ink = '#fff6e4') {
  const letters = word(text, .9, ink), wide = letters.userData.width + 1.3, posts = [-1, 1].map(s => put(log(board, 2.6, .17), s * (wide / 2 - .5), 1.05, -.12))
  return pinch(posts, put(slab(board, wide, 1.6, .34, .16), 0, 1.9, 0), put(letters, 0, 1.9, .2))
}

// ---- Creatures ----

// Lumps melted into one smooth piece. Each lump is one of
//   ['ball', x, y, z, width, height, depth]    (from the middle to the side, like a radius)
//   ['pill', x, y, z, x2, y2, z2, r, r2]       a finger from one point to another
//   ['box', x, y, z, width, height, depth, soft]
// soft is how much they run together. measure() works out how far a point is from the clay.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const measure = (lumps, soft) => (x, y, z) => {
  let d = 9
  for (const [kind, a, b, c, w, h, e, r, r2 = r] of lumps) {
    let n
    if (kind === 'ball') {
      const q = Math.hypot((x - a) / w, (y - b) / h, (z - c) / e), g = Math.hypot((x - a) / (w * w), (y - b) / (h * h), (z - c) / (e * e))
      n = q < .01 ? -Math.min(w, h, e) : q * (q - 1) / g
    } else if (kind === 'pill') {
      const u = w - a, v = h - b, t = e - c, k = clamp(((x - a) * u + (y - b) * v + (z - c) * t) / (u * u + v * v + t * t), 0, 1)
      n = Math.hypot(x - a - u * k, y - b - v * k, z - c - t * k) - mix(r, r2, k)
    } else {
      const u = Math.abs(x - a) - w + r, v = Math.abs(y - b) - h + r, t = Math.abs(z - c) - e + r
      n = Math.hypot(Math.max(u, 0), Math.max(v, 0), Math.max(t, 0)) + Math.min(0, Math.max(u, v, t)) - r
    }
    const m = Math.max(0, soft - Math.abs(d - n)) / soft
    d = Math.min(d, n) - m * m * soft / 4
  }
  return d
}
// fine is how close together its points are. most is how many it may have.
export function melt(color, lumps, soft = .12, fine = .042, most = Infinity) {
  if (light) fine *= 3.3
  // A coarse try says how many points there will be.
  if (most < 1e5 && !light) fine = Math.max(fine, .1 * Math.sqrt(skin(lumps, soft, .1).position.length / 3 / most))
  let made = skin(lumps, soft, fine)
  for (let i = 0; i < 9 && made.position.length / 3 > most; i++) made = skin(lumps, soft, fine *= Math.max(1.04, Math.sqrt(made.position.length / 3 / most)))
  return shape(solidOf(made.position, made.normal, made.index), color, .3)
}
// A finger with four sides, for ears seen from far away.
function horn(color, [, x, y, z, x2, y2, z2, r, tip]) {
  const from = new T.Vector3(x, y, z), way = new T.Vector3(x2, y2, z2).sub(from), long = way.length()
  const g = new T.CylinderGeometry(tip, r * 1.05, long, 4, 1, true).translate(0, long / 2, 0), end = new T.ConeGeometry(tip, tip, 4, 1, true).translate(0, long + tip / 2, 0)
  const position = [...g.attributes.position.array, ...end.attributes.position.array], normal = [...g.attributes.normal.array, ...end.attributes.normal.array]
  const mesh = new T.Mesh(solidOf(position, normal, [...g.index.array, ...Array.from(end.index.array, i => i + g.attributes.position.count)]), new T.MeshLambertMaterial({ color }))
  mesh.quaternion.setFromUnitVectors(mesh.up, way.normalize())
  return put(mesh, x, y, z)
}
function skin(lumps, soft, fine) {
  const at = measure(lumps, soft), low = [9, 9, 9], high = [-9, -9, -9]
  for (const [kind, x, y, z, a, b, c, r = 0, r2 = r] of lumps) {
    const pill = kind === 'pill', R = Math.max(r, r2)
    ;[x, y, z].forEach((v, i) => { const s = [a, b, c][i]; low[i] = Math.min(low[i], pill ? Math.min(v, s) - R : v - s); high[i] = Math.max(high[i], pill ? Math.max(v, s) + R : v + s) })
  }
  const pad = fine * 2 + soft / 4, [nx, ny, nz] = low.map((v, i) => Math.ceil((high[i] - v + pad * 2) / fine) + 1)
  const X = i => low[0] - pad + i * fine, Y = i => low[1] - pad + i * fine, Z = i => low[2] - pad + i * fine
  const id = (i, j, k) => (k * ny + j) * nx + i, field = new Float32Array(nx * ny * nz), ids = new Int32Array(field.length).fill(-1)
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) field[id(i, j, k)] = at(X(i), Y(j), Z(k))
  const position = [], normal = [], index = [], f = []
  // One point in every cell the surface passes through, then joined up.
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, x = 0, y = 0, z = 0
    for (let c = 0; c < 8; c++) f[c] = field[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]
    for (let a = 0; a < 8; a++) for (const s of [1, 2, 4]) if (!(a & s) && f[a] < 0 !== f[a | s] < 0) {
      const t = f[a] / (f[a] - f[a | s])
      x += (a & 1) + (s === 1 ? t : 0); y += (a >> 1 & 1) + (s === 2 ? t : 0); z += (a >> 2) + (s === 4 ? t : 0)
      n++
    }
    if (!n) continue
    x = X(i + x / n); y = Y(j + y / n); z = Z(k + z / n)
    const e = .008, u = at(x + e, y, z) - at(x - e, y, z), v = at(x, y + e, z) - at(x, y - e, z), w = at(x, y, z + e) - at(x, y, z - e), long = Math.hypot(u, v, w) || 1, d = at(x, y, z)
    ids[id(i, j, k)] = position.length / 3
    position.push(x - u / long * d, y - v / long * d, z - w / long * d)
    normal.push(u / long, v / long, w / long)
  }
  const quad = (a, b, c, d, flip) => flip ? index.push(a, c, b, a, d, c) : index.push(a, b, c, a, c, d)
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const full = field[id(i, j, k)] < 0
    if (full !== field[id(i + 1, j, k)] < 0) quad(ids[id(i, j - 1, k - 1)], ids[id(i, j, k - 1)], ids[id(i, j, k)], ids[id(i, j - 1, k)], !full)
    if (full !== field[id(i, j + 1, k)] < 0) quad(ids[id(i - 1, j, k - 1)], ids[id(i, j, k - 1)], ids[id(i, j, k)], ids[id(i - 1, j, k)], full)
    if (full !== field[id(i, j, k + 1)] < 0) quad(ids[id(i - 1, j - 1, k)], ids[id(i, j - 1, k)], ids[id(i, j, k)], ids[id(i - 1, j, k)], !full)
  }
  return { position, normal, index }
}

// Every body is one lump of clay. The first six are the usual family: chubby, with a flat top and a pair of ears or nubs.
// look: how high the eyes sit, how far apart and how big. mouth and arms: how high.
const chubby = [['ball', 0, .52, 0, .45, .42, .38], ['box', 0, .86, 0, .345, .37, .27, .2]]
const pair = (...pill) => [-1, 1].map(s => ['pill', s * pill[0], pill[1], 0, s * pill[2], pill[3], 0, pill[4], pill[5]])
const family = { look: [.93, .255, .118], mouth: .7, arms: .7, soft: .2 }
export const shapes = {
  bear: { ...family, lumps: [...chubby, ...pair(.24, 1.14, .29, 1.23, .1, .095)] },
  cat: { ...family, lumps: [...chubby, ...pair(.23, 1.1, .3, 1.5, .13, .02)], soft: .13 },
  bunny: { ...family, lumps: [...chubby, ...pair(.14, 1.15, .2, 1.56, .08, .065)], soft: .12 },
  frog: { ...family, lumps: [...chubby, ...pair(.21, 1.1, .21, 1.16, .15, .14)], look: [1.14, .4, .125], mouth: .84 },
  plain: { ...family, lumps: chubby },
  imp: { ...family, lumps: [['ball', 0, .56, 0, .43, .46, .38], ['ball', 0, .88, 0, .36, .36, .3], ...pair(.24, 1.08, .44, 1.32, .1, .025)], soft: .14 },
  // And now and then a surprise.
  ball: { lumps: [['ball', 0, .64, 0, .54, .52, .47]], look: [.82, .28, .13], mouth: .57, arms: .62 },
  pear: { lumps: [['ball', 0, .52, 0, .5, .4, .43], ['ball', .02, .96, 0, .29, .33, .27]], soft: .3, look: [1.03, .235, .11], mouth: .8, arms: .66 },
  drop: { lumps: [['ball', 0, .58, 0, .48, .44, .42], ['pill', 0, .84, 0, .02, 1.12, 0, .28, .13], ['pill', .02, 1.14, 0, .16, 1.38, 0, .1, .035]], soft: .2, look: [.84, .26, .12], mouth: .6, arms: .56 },
  dumpling: { lumps: [['ball', 0, .46, 0, .62, .35, .5], ['ball', .04, .8, 0, .15, .13, .15]], soft: .3, look: [.6, .32, .125], mouth: .4, arms: .46 },
  egg: { lumps: [['ball', 0, .72, 0, .45, .6, .4]], look: [.93, .26, .12], mouth: .68, arms: .62 },
  block: { lumps: [['box', 0, .66, 0, .49, .52, .37, .13]], look: [.88, .27, .125], mouth: .62, arms: .62 },
  star: { lumps: [['ball', 0, .72, 0, .4, .4, .28], ...[90, 18, 162, 234, 306].map(a => { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); return ['pill', c * .2, .72 + s * .2, 0, c * .58, .72 + s * .58, 0, .21, .08] })], soft: .16, look: [.85, .24, .115], mouth: .62, arms: .62 },
  mushroom: { lumps: [['pill', 0, .45, 0, 0, .85, 0, .34, .27]], cap: [['ball', 0, 1.14, 0, .62, .31, .56]], look: [.84, .235, .11], mouth: .61, arms: .54 },
  cactus: { lumps: [['pill', 0, .5, 0, 0, .98, 0, .36, .32], ...[90, 45, 135, 12, 168].map(a => { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); return ['pill', c * .22, .98 + s * .22, 0, c * .48, .98 + s * .48, 0, .09, .025] })], soft: .07, look: [.98, .255, .12], mouth: .74, arms: .62 },
  noodle: { lumps: [['pill', 0, .92, 0, .02, 1.42, 0, .21, .19]], look: [1.42, .2, .1], mouth: 1.22, arms: 1.06, legs: .8, thin: true },
  longneck: { lumps: [['ball', 0, .5, 0, .47, .36, .4], ['pill', 0, .7, 0, .05, 1.16, .03, .16, .14], ['ball', .05, 1.3, .05, .29, .23, .25]], soft: .18, look: [1.38, .24, .115], mouth: 1.19, arms: .56 },
}
export const colors = {
  tomato: '#dd3322', coral: '#ee6a50', orange: '#ee7a1c', mustard: '#e9ab1d', olive: '#8f9322', green: '#3f9a2b', forest: '#1f7048', sage: '#5f8a72', teal: '#14a096', sky: '#4fb2e2',
  cobalt: '#3e49cc', blue: '#3f6da3', violet: '#7f3fc4', lilac: '#b79ae6', plum: '#ab1f67', pink: '#ee7fa3', peach: '#f2a583', charcoal: '#403d4a', cream: '#f0dfbd',
}
const paints = Object.values(colors), white = '#fbf3e2', dark = '#5a1a17'
const turned = (piece, x, y, z) => { piece.rotation.set(x, y, z); return piece }

// A googly eye: a white ball with a big pupil that can look around.
function googly(size) {
  const eye = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(size, ...light ? [5, 3] : [14, 10]), new T.MeshStandardMaterial({ color: '#fdfaf3', roughness: .35 }))
  const pupil = new T.Mesh(light ? new T.CircleGeometry(size * .56, 6) : new T.SphereGeometry(size * .56, 12, 6), new T.MeshStandardMaterial({ color: '#141015', roughness: .2 }))
  const glint = new T.Mesh(new T.SphereGeometry(size * .13, 6, 4), new T.MeshBasicMaterial({ color: '#fff' }))
  ball.castShadow = true
  pupil.scale.z = .3
  pupil.position.z = size * (light ? 1.02 : .87)
  glint.position.set(size * .18, size * .22, size * 1.01)
  eye.pupil = new T.Group()
  eye.pupil.add(pupil, ...light ? [] : [glint])
  eye.add(ball, eye.pupil)
  return eye
}
// A ball in coloured slices. half leaves a dome, for umbrellas.
function sliced(radius, tones, slices, half = false) {
  return pinch(Array.from({ length: slices }, (_, i) => {
    const m = new T.Mesh(new T.SphereGeometry(radius, light ? 1 : 3, light ? 3 : 8, i / slices * Math.PI * 2, Math.PI * 2 / slices, 0, half ? Math.PI * .46 : Math.PI), light ? new T.MeshLambertMaterial({ color: tones[i % tones.length] }) : clay(tones[i % tones.length], { print: .06, side: half ? T.DoubleSide : T.FrontSide }))
    m.castShadow = true
    return m
  }))
}

// Things to wear. Each stands on the top of a head at 0, 0, 0. c is the second colour, w is half the width of the head.
export const hats = {
  beret: c => pinch(turned(put(blob(c, .72, .17, .62), .05, .05, 0), 0, 0, -.12), put(log(c, .12, .025), .06, .17, 0)),
  bobble: c => pinch(put(blob(c, .6, .42, .56), 0, .03, 0), put(turned(ring(white, .27, .06), Math.PI / 2, 0, 0), 0, -.03, 0), put(ball(c, .1), 0, .3, 0)),
  graduate: c => pinch(put(blob(c, .56, .3, .52), 0, .02, 0), turned(put(slab(c, .74, .06, .74, .025), 0, .17, 0), 0, .6, .06), rope('#e9ab1d', [[0, .21, 0], [.25, .2, .2], [.36, .14, .27], [.37, -.04, .28]], .018), put(ball('#e9ab1d', .04), .37, -.07, .28)),
  party: c => pinch(put(cone(c, .2, .44), 0, .18, 0), put(turned(ring(white, .185, .035), Math.PI / 2, 0, 0), 0, 0, 0), put(ball(white, .065), 0, .41, 0)),
  bow: c => put(pinch(turned(put(blob(c, .24, .2, .12), -.12, 0, 0), 0, 0, -.25), turned(put(blob(c, .24, .2, .12), .12, 0, 0), 0, 0, .25), put(ball(c, .06), 0, 0, .03)), 0, .06, .05),
  sprout: () => pinch(rope('#3f9a2b', [[0, -.04, 0], [.02, .08, 0], [0, .18, 0]], .028), [-1, 1].map(s => turned(put(blob('#6cb93a', .25, .07, .14), s * .11, .21, 0), 0, 0, s * .45))),
  antennae: c => pinch([-1, 1].flatMap(s => [rope(c, [[s * .07, -.06, 0], [s * .1, .14, 0], [s * .18, .28, .03]], .022), put(ball(c, .065), s * .18, .3, .03)])),
  headphones: (c, w) => pinch(rope('#403d4a', [[-w - .03, -.34, 0], [-w * .85, -.06, 0], [0, .08, 0], [w * .85, -.06, 0], [w + .03, -.34, 0]], .045), [-1, 1].map(s => put(blob(c, .15, .3, .28), s * (w + .05), -.36, 0))),
  dinosaur: () => {
    const g = '#3f9a2b', eye = put(light ? ball(white, .04) : googly(.04), .2, .4, .05)
    const d = pinch(melt(g, [['ball', 0, .14, 0, .16, .1, .1], ['pill', .1, .17, 0, .17, .36, 0, .06, .045], ['ball', .21, .38, 0, .1, .06, .06], ['pill', -.12, .15, 0, -.33, .24, 0, .06, .012],
      ...[-.09, .09].flatMap(x => [-.05, .05].map(z => ['pill', x, .1, z, x, .01, z, .035, .035]))], .05, .02, light ? 40 : 420), eye, [-.1, 0, .1].map((x, i) => put(cone('#ee7a1c', .04, .1), x, .27 - Math.abs(i - 1) * .02, 0)))
    return turned(d, 0, -.35, 0)
  },
}
// Things to carry. up: held in one raised hand. front: hugged in both arms.
export const props = {
  balloon: { up: 2.3, make: c => pinch(rope(white, [[0, -.05, 0], [.03, .2, 0], [0, .45, 0]], .01), put(blob(c, .5, .58, .5), 0, .73, 0), put(cone(c, .05, .07), 0, .43, 0)) },
  umbrella: { up: 1.5, make: c => put(turned(pinch(put(log('#8a5136', 1.3, .03), 0, .4, 0), put(sliced(.66, [c, white], light ? 6 : 10, true), 0, .52, 0), put(ball(c, .06), 0, 1.2, 0)), 0, 0, .16), 0, 0, 0) },
  candle: { up: 1.5, make: () => pinch(put(blob('#e9ab1d', .3, .06, .3), 0, .04, 0), put(log(white, .3, .07), 0, .18, 0), put(blob('#ee7a1c', .09, .17, .09), 0, .42, 0)) },
  magnifier: { up: 1.9, make: c => pinch(put(log('#8a5136', .28, .035), 0, .08, 0), put(ring('#e9ab1d', .19, .032), 0, .4, 0), put(new T.Mesh(new T.CircleGeometry(.18, 32), new T.MeshStandardMaterial({ color: '#d8f1f7', roughness: .1, transparent: true, opacity: .4, side: T.DoubleSide })), 0, .4, 0)) },
  flower: { up: 1.9, make: c => pinch(put(log('#3f9a2b', .4, .025), 0, .14, 0), [0, 1, 2, 3, 4].map(i => put(ball(c, .075), Math.cos(i * 1.257) * .1, .38 + Math.sin(i * 1.257) * .1, 0)), put(ball('#e9ab1d', .07), 0, .38, .04)) },
  doughnut: { front: true, make: c => pinch(ring('#d99a4e', .17, .095), put(ring(c, .17, .085), 0, 0, .03), [0, 1, 2, 3, 4, 5].map(i => put(ball(paints[i * 3], .018), Math.cos(i * 1.05) * .17, Math.sin(i * 1.05) * .17, .115))) },
  beachball: { front: true, make: c => turned(sliced(.25, [c, white, '#e9ab1d', white], 8), .5, 0, .5) },
  palette: { front: true, make: () => pinch(blob('#a8693a', .56, .44, .07), ['#dd3322', '#e9ab1d', '#3f6da3', '#3f9a2b', white].map((c, i) => put(ball(c, .045), Math.cos(i * 1.1 + .4) * .17, Math.sin(i * 1.1 + .4) * .13, .035))) },
  gift: { front: true, make: c => pinch(slab(c, .38, .32, .3, .05), slab(white, .07, .33, .31, .03), put(hats.bow(white), 0, .16, 0)) },
}

// Ways to be made. Each fills in choices you leave out.
export const styles = {
  lump: {}, tiny: { shape: 'ball', size: .58 }, noodle: { shape: 'noodle' }, spotted: { extra: 'spots' }, striped: { extra: 'stripes' }, belly: { extra: 'belly' },
  sleepy: { eyes: 'sleepy', mouth: 'smile' }, cyclops: { eyes: 1 }, toothy: { mouth: 'teeth' }, fuzzy: { extra: 'fuzz' }, coiled: { extra: 'coil' },
}
// Everything in a group pressed into one plain mesh with its colours baked in.
const flat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
function flatten(group) {
  const position = [], normal = [], tint = [], index = [], v = new T.Vector3(), m = new T.Matrix4(), n = new T.Matrix3()
  group.updateWorldMatrix(true, true)
  const home = group.matrixWorld.clone().invert()
  group.traverse(o => {
    if (!o.isMesh || o.material.transparent) return
    const { position: p, normal: q } = o.geometry.attributes, first = position.length / 3, { r, g, b } = o.material.color
    n.getNormalMatrix(m.multiplyMatrices(home, o.matrixWorld))
    for (let i = 0; i < p.count; i++) {
      position.push(...v.fromBufferAttribute(p, i).applyMatrix4(m)); normal.push(...v.fromBufferAttribute(q, i).applyMatrix3(n).normalize()); tint.push(r, g, b)
    }
    if (o.geometry.index) for (const i of o.geometry.index.array) index.push(first + i)
    else for (let i = 0; i < p.count; i++) index.push(first + i)
  })
  const g = solidOf(position, normal, index), mesh = new T.Mesh(g, flat)
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  mesh.castShadow = true
  group.clear()
  // An arm or a leg is a mesh itself, so it takes the new shape.
  if (group.isMesh) { group.geometry = g; group.material = flat; return group }
  return group.add(mesh)
}

// creature({ shape: 'cat', color: 'tomato', hat: 'beret', holding: 'balloon' })
// A chubby clay character about as tall as a child, feet on the ground, looking along z. Leave anything out and it picks for you.
//   style    lump tiny noodle spotted striped belly sleepy cyclops toothy fuzzy coiled
//   seed     any number. The same seed always picks the same things, so a plain one can stand in for a full one
//   simple   true makes a plain one of about 600 points instead of 6,000, for a crowd in the background. Same look, but its eyes stay still
//   shape    bear cat bunny frog plain imp, or a rarer ball pear drop dumpling egg block star mushroom cactus longneck noodle
//   color    a name from clay.colors, or any colour. second is for what it wears and carries
//   eyes     1, 2, 3 or 'sleepy'
//   mouth    open, smile or teeth
//   hat      beret bobble graduate party bow sprout antennae headphones dinosaur, or ''
//   holding  balloon umbrella candle magnifier flower doughnut beachball palette gift, 'ring' for a swim ring, or ''
//   extra    spots stripes belly fuzz coil scarf, or ''. A hat's name works here too
//   wave     true keeps one arm up
// Call it.move(time, speed) in every() to bring it to life, or do it by hand:
//   limbs is [leg, leg, arm, arm]: turn rotation.x. head is the whole body above the legs. look(x, y) and blink(0 to 1) work the eyes.
let born = 0
export function creature({ simple = false, seed = ++born, ...options } = {}) {
  const pick = Math.abs(Math.round(+seed || 0)) + 1
  let { style } = options
  // Styles take turns when nothing is asked for, so a row of them never looks like one family.
  if (!style && !['shape', 'eyes', 'mouth', 'extra', 'hat', 'holding'].some(k => options[k] !== undefined)) style = Object.keys(styles)[pick * 4 % 11]
  light = simple; trim = !simple
  try { return sculpture({ ...styles[style], ...options }, simple, pick) } finally { light = trim = false }
}
function sculpture({ shape: kind, color, second, eyes: count, mouth, hat, holding, extra, wave, size = 1 }, simple, pick) {
  const names = Object.keys(shapes)
  // About one in three left to chance wears or carries something, and never both.
  const lucky = hat === undefined && holding === undefined && extra === undefined ? pick % 9 : -1
  if (hats[extra]) { hat ??= extra; extra = '' }
  kind = shapes[kind] ? kind : pick % 6 ? names[pick % 5] : names[5 + (pick / 6 | 0) % (names.length - 5)]
  color = colors[color] ?? color ?? paints[pick * 7 % 18]
  second = colors[second] ?? second ?? ['#dd3322', '#e9ab1d', '#3f6da3', '#f0dfbd', '#14a096', '#ee7fa3'].filter(c => c !== color)[pick % 5]
  hat ??= lucky === 2 ? Object.keys(hats)[(pick / 9 | 0) % 9] : ''
  holding ??= lucky === 5 ? Object.keys(props)[(pick / 9 | 0) % 9] : ''
  extra ??= lucky === 8 ? ['spots', 'stripes', 'scarf'][(pick / 9 | 0) % 3] : ''
  const sleepy = count === 'sleepy'
  count = clamp(Math.round(Number(count) || (count === undefined && pick % 17 === 12 ? 1 : 2)), 1, 3)
  mouth ??= pick % 3 ? 'open' : 'smile'
  wave ??= !holding && pick % 4 === 1
  const { lumps, cap, soft = .12, look: [eyeY, gap, eyeSize], mouth: mouthY, arms, legs = 0, thin } = shapes[kind], puff = extra === 'coil' ? .045 : 0
  const inside = measure(cap ? [...lumps, ...cap] : lumps, soft)
  // Feel for the surface from outside, so eyes, arms and hats always sit on the clay.
  const feel = (x, y, z, dx, dy, dz) => { let t = 0; for (let i = 0; i < 80 && t < 3; i++) { const d = inside(x + dx * t, y + dy * t, z + dz * t); if (d < .002) break; t += Math.max(.004, d * .7) } return t }
  const front = (x, y) => 1.4 - feel(x, y, 1.4, 0, 0, -1) + puff, wide = y => 1.4 - feel(1.4, y, 0, -1, 0, 0), top = x => 2.4 - feel(x, 2.4, 0, 0, -1, 0) + puff
  const belt = (y, out = 0) => Array.from({ length: 29 }, (_, i) => { const a = i / 28 * Math.PI * 2, c = Math.sin(a), s = Math.cos(a), r = 1.4 - feel(c * 1.4, y, s * 1.4, -c, 0, -s) + out; return [c * r, y, s * r] })
  const head = new T.Group(), waist = legs || .24
  // Built standing on the ground, then hung from the waist so it tilts from there.
  const body = new T.Group()
  body.position.y = -waist
  head.position.y = waist
  head.add(body)

  const line = (points, thick) => rope(dark, points.map(([x, y]) => [x, y, front(x, y) + thick * .1]), thick)
  const looking = []
  const face = { 1: [[0, 0, 1.5]], 2: [[-.5, .01, .97], [.5, -.01, 1.05]], 3: [[-.8, -.05, .85], [.8, -.05, .85], [0, .3, 1]] }[count]
  for (const [x, y, s] of face) {
    const u = x * gap, v = eyeY + y * gap
    if (sleepy) { body.add(line([-1, -.5, 0, .5, 1].map(k => [u + k * eyeSize * .75, v + (k * k - 1) * eyeSize * .4]), .016)); continue }
    const eye = put(googly(eyeSize * s), u, v, front(u, v) + eyeSize * s * .2)
    looking.push(eye)
    body.add(eye)
  }
  const w = Math.min(.12, gap * .42) * (mouth === 'teeth' ? 1.35 : 1)
  if (mouth === 'smile') body.add(line([-1, -.5, 0, .5, 1].map(x => [x * w, mouthY - w * .35 + x * x * w * .5]), .016))
  else {
    // A wide grin, straight on top and round below, wrapped onto the face, with a tongue.
    const grin = new T.Shape()
    grin.moveTo(-w, 0); grin.lineTo(w, 0); grin.bezierCurveTo(w * .95, -w * 1.45, -w * .95, -w * 1.45, -w, 0)
    const g = light ? new T.ShapeGeometry(grin, 4).translate(0, 0, .035) : new T.ExtrudeGeometry(grin, { depth: .02, bevelSize: .012, bevelThickness: .01, bevelSegments: 1, curveSegments: 8 }), p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - .018 + front(p.getX(i), mouthY + p.getY(i)))
    body.add(put(new T.Mesh(g, light ? new T.MeshLambertMaterial({ color: dark }) : clay(dark, { print: .04 })), 0, mouthY, 0), put(blob('#f0604f', w * .95, w * .5, .035), 0, mouthY - w * .82, front(0, mouthY - w * .82) + .012))
    if (mouth === 'teeth') for (const k of [-.72, -.24, .24, .72]) body.add(turned(put(cone('#fff8ea', w * .23, w * .5), k * w, mouthY - w * .2, front(k * w, mouthY - w * .2) + .022), Math.PI, 0, 0))
  }

  const high = top(0)
  if (hats[hat]) { const on = put(hats[hat](second, wide(high - .36)), 0, high - .015, 0); body.add(on) }
  if (extra === 'scarf') { const y = mouthY - .17, z = front(.14, y - .08); body.add(rope(second, belt(y, -.015), .06), rope(second, [[.13, y, z], [.17, y - .12, z + .05], [.15, y - .25, z + .05]], .058)) }
  if (extra === 'stripes') for (const y of light && kind === 'star' ? [mouthY - .19] : [mouthY - .19, mouthY - .33]) if (y > .22) body.add(rope(second, belt(y, -.014), .036))
  // A flat piece pressed onto the front, following its curve.
  const patch = (tone, x, y, w, h) => {
    const rings = light ? 1 : 4, across = light ? 7 : 16, position = [], index = []
    for (let i = 0; i <= rings; i++) for (let j = 0; j < across; j++) {
      const a = j / across * Math.PI * 2, k = i / rings, u = x + Math.cos(a) * w * k, v = y + Math.sin(a) * h * k
      position.push(u, v, front(u, v) + (light ? .025 : .022 * Math.sqrt(1 - k ** 4) - (i === rings ? .006 : 0)))
      if (i) { const o = i * across, n = (j + 1) % across; index.push(o - across + j, o + j, o + n, o - across + j, o + n, o - across + n) }
    }
    const piece = solidOf(position, new Array(position.length).fill(0), index)
    piece.computeVertexNormals()
    return shape(piece, tone, .12)
  }
  if (extra === 'spots') for (const [x, y, k] of [[-.66, -.15, 1], [.64, .1, .8], [.4, -.95, 1.15], [-.42, -1.05, .8], [-.62, 1.5, .8], [.05, 1.55, .6]]) {
    const v = clamp(mouthY + y * .3, .26, high - .12)
    body.add(patch(second, x * wide(v), v, .075 * k, .07 * k))
  }
  if (extra === 'belly') { const v = (mouthY + .02) / 2; body.add(patch(second, 0, v, wide(v) * .7, mouthY - .11 - v)) }
  if (holding === 'ring') {
    const g = new T.TorusGeometry(wide(.42) + .06, .12, light ? 4 : 8, light ? 1 : 4, Math.PI / 4)
    for (let i = 0; i < 8; i++) { const m = new T.Mesh(g, light ? new T.MeshLambertMaterial({ color: i % 2 ? white : second }) : clay(i % 2 ? white : second)); m.castShadow = true; m.rotation.set(Math.PI / 2, 0, i * Math.PI / 4); body.add(put(m, 0, .42, 0)) }
  }

  const part = light ? 30 : 260
  const leg = side => legs ? put(light ? rope(color, [[0, .1, 0], [side * .03, .1 - legs, 0], [side * .05, .07 - legs, .17]], .08) : melt(color, [['pill', 0, .1, 0, side * .03, .12 - legs, .01, .075, .065], ['ball', side * .05, .09 - legs, .06, .12, .085, .17]], .07, .042, part), side * .1, waist, 0) : put(melt(color, [['pill', 0, .08, 0, side * .01, -.1, .01, .15, .13], ['ball', side * .02, -.15, .05, .155, .09, .19]], .08, .042, part), side * .2, waist, 0)
  // Fat arms that taper to a round end.
  const arm = side => thin ? put(light ? rope(color, [[-side * .05, .02, 0], [side * .1, -.3, .02], [side * .05, -.66, .08]], .06) : melt(color, [['pill', -side * .05, .02, 0, side * .1, -.3, .02, .06, .05], ['pill', side * .1, -.3, .02, side * .05, -.56, .07, .05, .05], ['ball', side * .05, -.6, .08, .075, .08, .07]], .06, .042, part), side * (wide(arms) - .02), arms - waist, 0) : put(melt(color, [['pill', -side * .08, .02, 0, side * .06, -.2, .02, .125, .1], ['pill', side * .06, -.2, .02, side * .07, -.38, .05, .1, .085]], .06, .042, part), side * (wide(arms) - .03), arms - waist, 0)
  const whole = new T.Group(), inner = new T.Group(), limbs = [leg(-1), leg(1), arm(1), arm(-1)]
  inner.scale.setScalar(size)
  whole.add(inner.add(head, limbs[0], limbs[1]))

  const prop = props[holding], lift = [prop?.up ?? (wave ? 2.5 : .42), -.42], reach = prop?.front ? -.95 : 0
  if (prop?.up) limbs[2].add(turned(put(prop.make(second), .07, thin ? -.6 : -.38, .1), 0, 0, -prop.up))
  if (prop?.front) { lift[0] = -.12; lift[1] = .12; head.add(put(prop.make(second), 0, arms - waist - .26, front(0, arms - .26) + .17)) }
  // The body gets whatever the rest has left over, so a hat never makes a creature heavy.
  let left = light ? 590 : 5900
  for (const piece of [whole, limbs[2], limbs[3]]) piece.traverse(o => { if (o.isMesh) left -= o.geometry.attributes.position.count })
  // One long rolled snake wound from the bottom to the top.
  if (extra === 'coil') {
    // With little room left the snake is fatter and goes round less often.
    const roll = light ? clamp(24 / Math.max(1, left - 60), .098, .19) : .098, low = legs ? legs - .05 : .2, turns = (high - .05 - low) / roll, n = Math.ceil(turns * (light ? 6 : 14)), points = []
    for (let i = 0; i <= n; i++) {
      const y = mix(low, high - .05, i / n), a = i / n * turns * Math.PI * 2, c = Math.sin(a), q = Math.cos(a)
      const out = Math.max(.02, 1.4 - feel(c * 1.4, y, q * 1.4, -c, 0, -q) - .012)
      points.push([c * out, y, q * out])
    }
    const coiled = rope(color, points, roll * .61)
    left -= coiled.geometry.attributes.position.count
    body.add(coiled)
  }
  const tufts = extra === 'fuzz' ? clamp((left - (light ? 90 : 1300)) / (light ? 4 : 18) | 0, light ? 8 : 60, light ? 45 : 150) : 0
  left -= tufts * (light ? 4 : 18)
  left = Math.max(light ? 50 : 1150, left)
  // Ears, horns and points are too thin for the few points of a simple body, so there they are pieces of their own.
  const thinner = ([kind, , , , , , , r, tip]) => light && kind === 'pill' && r < .22 && tip < .1, points = lumps.filter(thinner)
  for (const point of points) { const ear = horn(color, point); left -= ear.geometry.attributes.position.count; body.add(ear) }
  left = Math.max(light ? 50 : 1150, left)
  const bare = melt(color, lumps.filter(l => !thinner(l)), soft, .037, cap ? left * .55 : left)
  body.add(bare, ...cap ? [melt(second, cap, soft, .042, left * .45)] : [])
  // Fat tufts all over, but not on the face.
  if (tufts) {
    const from = bare.geometry.attributes, count = from.position.count, it = new T.Object3D(), at = new T.Vector3(), out = new T.Vector3()
    const tuft = light ? solidOf([0, .11, 0, .062, -.1, 0, -.031, -.1, .054, -.031, -.1, -.054], [0, 1, 0, 1, .3, 0, -.5, .3, .87, -.5, .3, -.87], [0, 2, 1, 0, 3, 2, 0, 1, 3]) : new T.ConeGeometry(.062, .2, 5, 2, true)
    const strands = light ? new T.Group() : new T.InstancedMesh(tuft, clay(color, { print: .05 }), tufts), plain = light && new T.MeshLambertMaterial({ color })
    let used = 0
    for (let i = 0; i < tufts * 3 && used < tufts; i++) {
      const j = Math.floor((i + .5) * .6180339 % 1 * count)
      at.fromBufferAttribute(from.position, j); out.fromBufferAttribute(from.normal, j)
      if (at.y < .14 || (at.z > .1 && at.y > mouthY - w * 1.4 && at.y < eyeY + eyeSize * 1.2 && Math.abs(at.x) < gap * .5 + eyeSize * 1.1)) continue
      out.y -= .55 + .3 * hash(j, i, 1); out.x += .5 * (hash(i, j, 2) - .5)
      out.normalize()
      it.position.copy(at).addScaledVector(out, .05)
      it.quaternion.setFromUnitVectors(it.up, out)
      if (light) { const t = new T.Mesh(tuft, plain); t.position.copy(it.position); t.quaternion.copy(it.quaternion); strands.add(t); used++; continue }
      it.updateMatrix()
      strands.setMatrixAt(used++, it.matrix)
    }
    if (!light) { strands.count = used; strands.castShadow = strands.receiveShadow = true }
    body.add(strands)
  }
  // A simple one is five meshes sharing one material, and nothing smaller moves.
  if (simple) { [head, ...limbs].forEach(flatten); looking.length = 0 }
  head.add(limbs[2], limbs[3])
  const beat = pick * 1.7 % 9
  Object.assign(whole, {
    limbs, head, eyes: looking, kind, color,
    look(x = 0, y = 0) { for (const eye of looking) eye.pupil.rotation.set(-y * .5, x * .5, 0) },
    blink(shut = 1) { for (const eye of looking) eye.scale.y = 1 - shut * .9 },
    // Twelve poses a second, like a stop-motion film. speed is in metres a second, 0 for standing.
    move(time, speed = 0) {
      const t = Math.floor(time * 12) / 12 + beat, going = clamp(speed / 1.5, 0, 1), step = Math.sin(t * (6 + Math.min(speed, 8) * 1.2)) * going, tall = 1 + Math.sin(t * 2.6) * .025 + (Math.abs(step) - .5) * going * .1
      limbs[0].rotation.x = step * .8; limbs[1].rotation.x = -step * .8
      limbs[2].rotation.x = reach + (prop ? 0 : step * .7); limbs[3].rotation.x = reach - (prop?.front ? 0 : step * .7)
      limbs[2].rotation.z = lift[0] + Math.sin(t * (wave ? 7 : 1.9)) * (wave ? .25 : .06); limbs[3].rotation.z = lift[1] - Math.sin(t * 1.9 + 1) * .06
      head.rotation.set(going * .07, 0, step * .12 + Math.sin(t * 1.3) * .03)
      head.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall))
      head.position.y = waist + Math.abs(step) * .05
      this.look(Math.sin(Math.floor(t * .7) * 2.4) * .8, Math.sin(Math.floor(t * .7) * 5.1) * .4)
      this.blink(t % 3.7 < .17 ? 1 : 0)
    },
  })
  whole.move(0)
  return whole
}
// A neighbour is a creature too. shirt is the old word for color.
export function person({ shirt, color = shirt, ...more } = {}) { return creature({ ...more, color }) }

Object.assign(clay, { ball, blob, log, slab, cone, ring, rope, coil, eyes, word, sign, put, pinch, melt, creature, person, shapes, colors, styles, hats, props, lump })
