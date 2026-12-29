// Turns a drawing into a plump clay creature.
// A drawing is a list of strokes: { c: colour, or '' for the eraser, w: width, p: [x, y, x, y, ...] } on a 1000 x 1000 page.
import * as T from './three.js'
import { clay, lump } from './clay.js'

const W = 256, CELLS = 64, CREAM = '#fbe9cf'

function canvas(width, height = width) {
  const c = document.createElement('canvas')
  c.width = width; c.height = height
  return c.getContext('2d', { willReadFrequently: true })
}
function line(g, points, width, color) {
  g.globalCompositeOperation = color ? 'source-over' : 'destination-out'
  g.strokeStyle = color || '#000'
  g.lineWidth = width; g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(points[0], points[1])
  if (points.length < 4) g.lineTo(points[0] + .1, points[1])
  for (let i = 2; i < points.length; i += 2) {
    const end = i + 2 >= points.length
    g.quadraticCurveTo(points[i], points[i + 1], end ? points[i] : (points[i] + points[i + 2]) / 2, end ? points[i + 1] : (points[i + 1] + points[i + 3]) / 2)
  }
  g.stroke()
  g.globalCompositeOperation = 'source-over'
}
export function ink(g, strokes) {
  g.save()
  g.setTransform(g.canvas.width / 1000, 0, 0, g.canvas.height / 1000, 0, 0)
  g.clearRect(0, 0, 1000, 1000)
  for (const s of strokes) line(g, s.p, s.w, s.c)
  g.restore()
}

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
// Empty insides get a paler clay than their outline, so the lines still show.
const pale = hex => {
  const c = rgb(hex)
  if (c[0] + c[1] + c[2] < 210) return CREAM
  return '#' + c.map((v, i) => Math.round(v + ([255, 246, 230][i] - v) * .42).toString(16).padStart(2, '0')).join('')
}

// Squared distance from every pixel to the nearest one where on() is true (Felzenszwalb).
function distance(on) {
  const d = new Float64Array(W * W), f = new Float64Array(W), v = new Int32Array(W), z = new Float64Array(W + 1)
  for (let i = 0; i < d.length; i++) d[i] = on(i) ? 0 : 1e9
  for (const [step, skip] of [[1, W], [W, 1]]) for (let row = 0; row < W; row++) {
    const o = row * skip
    for (let q = 0; q < W; q++) f[q] = d[o + q * step]
    let k = 0
    v[0] = 0; z[0] = -1e18; z[1] = 1e18
    for (let q = 1; q < W; q++) {
      let s
      do s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k])); while (s <= z[k] && k-- > 0)
      v[++k] = q; z[k] = s; z[k + 1] = 1e18
    }
    k = 0
    for (let q = 0; q < W; q++) { while (z[k + 1] < q) k++; d[o + q * step] = (q - v[k]) ** 2 + f[v[k]] }
  }
  return d
}
// Walk outward from the seeds over pixels where ok() is true. Gives every pixel reached, or stops at the first where stop() is.
function spread(seeds, ok, seen, stop) {
  const queue = [...seeds]
  const step = j => { if (!seen[j] && ok(j)) { seen[j] = 1; queue.push(j) } }
  for (const i of queue) seen[i] = 1
  for (let at = 0; at < queue.length; at++) {
    const i = queue[at], x = i % W
    if (stop?.(i)) return i
    if (x) step(i - 1)
    if (x < W - 1) step(i + 1)
    if (i >= W) step(i - W)
    if (i < W * W - W) step(i + W)
  }
  return stop ? -1 : queue
}
function blur(a, nx, ny, times) {
  for (let t = 0; t < times; t++) for (const [n, m, s, r] of [[nx, ny, 1, nx], [ny, nx, nx, 1]])
    for (let j = 0; j < m; j++) {
      let before = a[j * r]
      for (let i = 0; i < n; i++) {
        const o = j * r + i * s, now = a[o]
        a[o] = (before + now * 2 + a[i < n - 1 ? o + s : o]) / 4
        before = now
      }
    }
  return a
}

// What is solid: the ink, plus everything an outline goes around, in one piece. Also paints the insides.
function readDrawing(strokes) {
  const g = canvas(W), k = W / 1000
  ink(g, strokes)
  const paint = g.getImageData(0, 0, W, W).data
  // Nobody closes a loop perfectly. Join ends that nearly meet.
  g.setTransform(k, 0, 0, k, 0, 0)
  g.clearRect(0, 0, 1000, 1000)
  const pens = strokes.filter(s => s.c), ends = s => [s.p.slice(0, 2), s.p.slice(-2)]
  for (const s of strokes) {
    line(g, s.p, s.w, s.c)
    if (!s.c) continue
    let long = 0
    for (let i = 2; i < s.p.length; i += 2) long += Math.hypot(s.p[i] - s.p[i - 2], s.p[i + 1] - s.p[i - 1])
    const [a, b] = ends(s)
    if (long > s.w * 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) < long * .2) line(g, [...a, ...b], s.w, s.c)
    for (const other of pens) if (other !== s) for (const p of ends(s)) for (const q of ends(other))
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 75) line(g, [...p, ...q], s.w * .7, s.c)
  }
  const wall = g.getImageData(0, 0, W, W).data
  const solid = new Uint8Array(W * W)
  let any = 0
  for (let i = 0; i < solid.length; i++) any += solid[i] = wall[i * 4 + 3] > 100 ? 1 : 0
  if (any < 12) return null

  // Pour water in from the edges. Whatever stays dry is inside. Gaps up to about 9 pixels hold water out.
  const toInk = distance(i => solid[i]), gap = 4.5, wet = new Uint8Array(W * W), rim = []
  for (let i = 0; i < W; i++) rim.push(i, W * W - W + i, i * W, i * W + W - 1)
  spread(rim.filter(i => toInk[i] > gap * gap), i => toInk[i] > gap * gap, wet)
  // Ink touching the page edge can leave no way in at all, so the edge itself always counts as wet.
  for (const i of rim) if (!solid[i]) wet[i] = 1
  const toWet = distance(i => wet[i]), inside = i => !solid[i] && toWet[i] > (gap + 1) ** 2

  // Each inside is coloured to match most of its outline.
  const used = [...new Set(pens.map(s => s.c))], used3 = used.map(rgb), area = {}
  const inkAt = i => {
    if (paint[i * 4 + 3] < 200) return null
    let best = 0, near = 1e9
    used3.forEach((c, n) => { const d = Math.abs(c[0] - paint[i * 4]) + Math.abs(c[1] - paint[i * 4 + 1]) + Math.abs(c[2] - paint[i * 4 + 2]); if (d < near) { near = d; best = n } })
    return used[best]
  }
  for (let i = 0; i < W * W; i++) { const c = inkAt(i); if (c) area[c] = (area[c] || 0) + 1 }
  const fills = g.createImageData(W, W), seen = new Uint8Array(W * W), pools = []
  for (let i = 0; i < W * W; i++) if (!seen[i] && inside(i)) pools.push(spread([i], inside, seen))
  for (const pool of pools) {
    const votes = {}
    const around = (i, fn, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const px = i % W + x, j = i + y * W + x; if (px >= 0 && px < W && j >= 0 && j < W * W) fn(j) } }
    for (const i of pool) for (const j of [i - 3, i + 3, i - 3 * W, i + 3 * W]) if (j >= 0 && j < W * W) { const c = inkAt(j); if (c) votes[c] = (votes[c] || 0) + 1 }
    const top = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0]
    const color = pale(top ?? used[0]), c = rgb(color)
    area[color] = (area[color] || 0) + pool.length
    // Reach under the outline a little, so no gap shows between them.
    for (const i of pool) around(i, j => { fills.data.set([...c, 255], j * 4) }, 2)
  }
  for (const pool of pools) for (const i of pool) solid[i] = 1

  // Bits that float free get a clay neck to the rest.
  const body = new Uint8Array(W * W), groups = [], found = new Uint8Array(W * W)
  for (let i = 0; i < W * W; i++) if (solid[i] && !found[i]) groups.push(spread([i], j => solid[j], found))
  groups.sort((a, b) => b.length - a.length)
  let joined = groups[0]
  for (const i of joined) body[i] = 1
  for (let n = 1; n < Math.min(groups.length, 40); n++) {
    const hit = spread(joined, () => true, new Uint8Array(W * W), i => solid[i] && !body[i])
    if (hit < 0) break
    let from = 0, near = 1e9
    for (const i of joined) { const d = (i % W - hit % W) ** 2 + ((i / W | 0) - (hit / W | 0)) ** 2; if (d < near) { near = d; from = i } }
    const island = groups.find(p => !body[p[0]] && p.includes(hit)), neck = []
    const x0 = from % W, y0 = from / W | 0, x1 = hit % W, y1 = hit / W | 0, steps = Math.ceil(Math.sqrt(near)) || 1, r = 4
    for (let s = 0; s <= steps; s++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) {
      const px = Math.round(x0 + (x1 - x0) * s / steps) + x, py = Math.round(y0 + (y1 - y0) * s / steps) + y
      if (px >= 0 && px < W && py >= 0 && py < W) neck.push(py * W + px)
    }
    joined = joined.concat(island, neck)
    for (const i of island) body[i] = 1
    for (const i of neck) body[i] = 1
  }
  const base = Object.keys(area).sort((a, b) => area[b] - area[a])[0] ?? used[0]
  return { body, fills, base }
}

// One picture: the drawing on the left for the front, a smudged copy on the right for the back.
function makeSkin(strokes, fills, base) {
  const S = 512, front = canvas(S), under = canvas(W), sheet = canvas(S * 2, S)
  ink(front, strokes)
  under.putImageData(fills, 0, 0)
  front.globalCompositeOperation = 'destination-over'
  front.drawImage(under.canvas, 0, 0, S, S)
  // Let colours run past the edge, because the clay is fatter than the line.
  const flat = canvas(S)
  flat.drawImage(front.canvas, 0, 0)
  for (const r of [3, 7, 13, 22]) for (let a = 0; a < 12; a++) front.drawImage(flat.canvas, Math.cos(a * Math.PI / 6) * r, Math.sin(a * Math.PI / 6) * r)
  front.fillStyle = base
  front.fillRect(0, 0, S, S)
  sheet.drawImage(front.canvas, 0, 0)
  let small = front.canvas
  for (const n of [256, 128, 64, 32, 16, 8]) { const g = canvas(n); g.drawImage(small, 0, 0, n, n); small = g.canvas }
  sheet.imageSmoothingQuality = 'high'
  sheet.drawImage(small, S, 0, S, S)
  sheet.globalAlpha = .6; sheet.fillStyle = base
  sheet.fillRect(S, 0, S, S)
  const map = new T.CanvasTexture(sheet.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// Puff the outline up like a balloon. Returns a mesh standing on y = 0 and facing z, or null for an empty page.
export function sculpt(strokes) {
  const read = strokes.some(s => s.c) && readDrawing(strokes)
  if (!read) return null
  const { body, fills, base } = read
  let x0 = W, x1 = 0, y0 = W, y1 = 0
  for (let i = 0; i < W * W; i++) if (body[i]) { const x = i % W, y = i / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const big = Math.max(x1 - x0, y1 - y0) + 1, fat = big * .018, cell = (big + fat * 2) / CELLS, pad = 3
  const out = distance(i => !body[i]), into = distance(i => body[i])
  const edge = blur(Float64Array.from(out, (v, i) => Math.sqrt(v) - Math.sqrt(into[i])), W, W, 3)
  const nx = Math.ceil((x1 - x0 + 1 + fat * 2) / cell) + pad * 2, ny = Math.ceil((y1 - y0 + 1 + fat * 2) / cell) + pad * 2
  const px = x => x0 - fat + (x - pad) * cell, py = y => y0 - fat + (y - pad) * cell
  const look = (a, w, h, x, y) => {
    x = Math.min(w - 1.001, Math.max(0, x)); y = Math.min(h - 1.001, Math.max(0, y))
    const i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * w + i
    return (a[o] * (1 - u) + a[o + 1] * u) * (1 - v) + (a[o + w] * (1 - u) + a[o + w + 1] * u) * v
  }
  // s: cells from the outline, positive inside. Off the page it keeps falling.
  const s = new Float64Array(nx * ny)
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const X = px(x), Y = py(y), off = Math.hypot(X - Math.min(W - 1, Math.max(0, X)), Y - Math.min(W - 1, Math.max(0, Y)))
    s[y * nx + x] = (look(edge, W, W, X, Y) + fat - off) / cell
  }
  // The height squared of a soap film blown up over the outline. A circle comes out as a ball.
  const u = new Float64Array(nx * ny)
  for (let t = 0; t < 160; t++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = y * nx + x
    if (s[i] > 0) u[i] += 1.88 * ((u[i - 1] + u[i + 1] + u[i - nx] + u[i + nx] + 3) / 4 - u[i])
  }
  // Near the edge follow the outline exactly, which keeps the silhouette smooth between cells.
  const q = u.map((v, i) => s[i] > .7 ? v / s[i] : 0), known = u.map((v, i) => s[i] > .7 ? 1 : 0)
  blur(q, nx, ny, 8); blur(known, nx, ny, 8)
  const thickest = 20, height = u.map((v, i) => {
    const t = Math.min(1, Math.max(0, (s[i] - 1) / 2)), rim = s[i] * (known[i] > 1e-4 ? q[i] / known[i] : 3)
    v = rim + (v - rim) * t
    return v > 0 ? v / (1 + v / thickest ** 2) : v
  })
  blur(height, nx, ny, 1)

  // Surface nets over height(x, y) - z * z
  const deep = Math.ceil(Math.sqrt(Math.max(1, height.reduce((a, b) => Math.max(a, b))))) + 2, nz = deep * 2 + 1
  const at = (x, y, z) => height[y * nx + x] - (z - deep) ** 2
  const ids = new Int32Array(nx * ny * nz).fill(-1), position = [], normal = [], uv = [], index = []
  const size = (.75 + .95 * Math.min(1, big / W / .7)) / CELLS, bottom = ny - pad
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let n = 0, X = 0, Y = 0, Z = 0
    const f = []
    for (let c = 0; c < 8; c++) f.push(at(x + (c & 1), y + (c >> 1 & 1), z + (c >> 2)))
    for (let a = 0; a < 8; a++) for (const b of [a | 1, a | 2, a | 4]) if (b !== a && (f[a] > 0) !== (f[b] > 0)) {
      const t = f[a] / (f[a] - f[b])
      X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t
      n++
    }
    if (!n) continue
    X = x + X / n; Y = y + Y / n; Z = z + Z / n - deep
    ids[(z * ny + y) * nx + x] = position.length / 3
    const e = .75, N = new T.Vector3(look(height, nx, ny, X - e, Y) - look(height, nx, ny, X + e, Y), look(height, nx, ny, X, Y + e) - look(height, nx, ny, X, Y - e), 4 * e * Z).normalize()
    position.push((X - nx / 2) * size, (bottom - Y) * size, Z * size)
    normal.push(N.x, N.y, N.z)
    uv.push((px(X) + .5) / W, 1 - (py(Y) + .5) / W)
  }
  const id = (x, y, z) => ids[(z * ny + y) * nx + x]
  const quad = (a, b, c, d, flip) => flip ? index.push(a, c, b, a, d, c) : index.push(a, b, c, a, c, d)
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const here = at(x, y, z) > 0
    if (here !== at(x + 1, y, z) > 0) quad(id(x, y - 1, z - 1), id(x, y, z - 1), id(x, y, z), id(x, y - 1, z), here)
    if (here !== at(x, y + 1, z) > 0) quad(id(x - 1, y, z - 1), id(x, y, z - 1), id(x, y, z), id(x - 1, y, z), !here)
    if (here !== at(x, y, z + 1) > 0) quad(id(x - 1, y - 1, z), id(x, y - 1, z), id(x, y, z), id(x - 1, y, z), here)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  lump(g, .014, .3)
  g.computeBoundingBox()
  g.translate(0, -g.boundingBox.min.y, 0)

  const skin = makeSkin(strokes, fills, base), material = clay('#ffffff', { print: .075 }), wrap = material.onBeforeCompile
  material.onBeforeCompile = shader => {
    wrap(shader)
    shader.uniforms.skin = { value: skin }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSkin;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin=vec3(uv,position.z);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSkin;uniform sampler2D skin;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb*=mix(texture2D(skin,vec2(.5+vSkin.x*.5,vSkin.y)).rgb,texture2D(skin,vec2(vSkin.x*.5,vSkin.y)).rgb,smoothstep(-.05,.02,vSkin.z));`)
  }
  material.customProgramCacheKey = () => 'clay doodle'
  const mesh = new T.Mesh(g, material)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.dispose = () => { g.dispose(); material.dispose(); skin.dispose() }
  return mesh
}
