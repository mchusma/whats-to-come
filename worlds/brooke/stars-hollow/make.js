// Builds many small pieces with few draws: every box of one material is one mesh,
// however many colors it has, and so is every pumpkin, post and roof.
let plain
export function maker({ T, real }) {
  const unit = {
    box: () => new T.BoxGeometry(1, 1, 1),
    cyl: () => new T.CylinderGeometry(.5, .5, 1, 14),
    oct: () => new T.CylinderGeometry(.5, .5, 1, 8).rotateY(Math.PI / 8),
    octroof: () => new T.ConeGeometry(.5, 1, 8).rotateY(Math.PI / 8),
    spire: () => new T.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4),
    cone: () => new T.ConeGeometry(.5, 1, 12),
    ball: () => new T.SphereGeometry(.5, 14, 10),
    // A gable end: a triangle one wide, one high and one deep, standing on its base.
    gable: () => {
      const g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.5, 0), new T.Vector2(.5, 0), new T.Vector2(0, 1)]), { depth: 1, bevelEnabled: false })
      return g.translate(0, 0, -.5)
    },
    // A window with a round top, one wide and one high, flat on its back.
    arch: () => {
      const s = new T.Shape()
      s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.5, .78); s.absellipse(0, .78, .5, .22, 0, Math.PI, false); s.lineTo(-.5, 0)
      return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -.5)
    },
    ring: () => new T.TorusGeometry(.5, .06, 6, 20),
    stone: () => {
      const g = new T.IcosahedronGeometry(.5, 1), p = g.attributes.position
      for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 9 + p.getY(i) * 5) * Math.cos(p.getZ(i) * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k) }
      g.computeVertexNormals(); return g
    },
    pumpkin: () => {
      const g = new T.SphereGeometry(.5, 20, 9), p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), k = 1 - .13 * Math.abs(Math.sin(a * 5))
        p.setXYZ(i, x * k, y * .78 - .1 * Math.exp(-r * r * 40) * Math.sign(y) + .39, z * k)
      }
      g.computeVertexNormals(); return g
    }
  }
  const batches = new Map(), stack = [new T.Matrix4()], o = new T.Object3D(), extra = []
  const top = () => stack[stack.length - 1]
  function put(shape, kind, color, w, h, d, x, y, z, { rx = 0, ry = 0, rz = 0, order = 'XYZ' } = {}) {
    const id = shape + ' ' + kind
    if (!batches.has(id)) batches.set(id, { shape, kind, list: [] })
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz, order); o.scale.set(w, h, d); o.updateMatrix()
    batches.get(id).list.push([new T.Matrix4().multiplyMatrices(top(), o.matrix), color])
  }
  const m = {
    put,
    box: (...a) => put('box', ...a),
    // y is the bottom of these two.
    cyl: (kind, color, d, h, x, y, z, more) => put('cyl', kind, color, d, h, d, x, y + h / 2, z, more),
    pumpkin(x, z, size = .6, y = 0, color = ['#e0701f', '#d95f14', '#ea8a2c', '#e8dcc0'][Math.floor(Math.abs(x * 7 + z * 13)) % 9 % 4]) {
      const turn = x * 3 + z
      put('pumpkin', 'paint', color, size, size, size, x, y, z, { ry: turn })
      put('cyl', 'bark', '#6f7a3a', size * .13, size * .26, size * .13, x, y + size * .74, z, { rz: .25, ry: turn })
    },
    // A straight bar between two points.
    bar(kind, color, a, b, thick = .08, deep = thick) {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), dir = B.clone().sub(A), id = 'box ' + kind
      if (!batches.has(id)) batches.set(id, { shape: 'box', kind, list: [] })
      o.position.copy(A).add(B).multiplyScalar(.5); o.up.set(0, 1, 0); o.lookAt(B); o.scale.set(thick, deep, dir.length()); o.updateMatrix()
      batches.get(id).list.push([new T.Matrix4().multiplyMatrices(top(), o.matrix), color])
    },
    // Everything inside is placed from here, turned this way.
    at(x, z, turn, fn, y = 0) {
      stack.push(new T.Matrix4().multiplyMatrices(top(), new T.Matrix4().makeRotationY(turn).setPosition(x, y, z)))
      fn(); stack.pop()
    },
    // whole: everything but the lamps becomes one plain mesh, for small things that move.
    done(name = 'pieces', { whole = false, shadow = true } = {}) {
      const g = new T.Group(); g.name = name
      if (whole) {
        const at = [], normal = [], tint = [], c = new T.Color()
        for (const [id, { shape, kind, list }] of batches) {
          if (kind === 'lamp') continue
          batches.delete(id)
          let one = unit[shape](); if (one.index) one = one.toNonIndexed()
          for (const [matrix, color] of list) {
            const copy = one.clone().applyMatrix4(matrix); c.set(color)
            for (const v of copy.attributes.position.array) at.push(v)
            for (const v of copy.attributes.normal.array) normal.push(v)
            for (let i = 0; i < copy.attributes.position.count; i++) tint.push(c.r, c.g, c.b)
          }
        }
        const all = new T.BufferGeometry()
        for (const [key, list] of [['position', at], ['normal', normal], ['color', tint]]) all.setAttribute(key, new T.Float32BufferAttribute(list, 3))
        plain ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 })
        const mesh = new T.Mesh(all, plain); mesh.castShadow = shadow; mesh.receiveShadow = true; g.add(mesh)
      }
      for (const { shape, kind, list } of batches.values()) {
        const mesh = new T.InstancedMesh(unit[shape](), real(kind, '#ffffff'), list.length), c = new T.Color()
        list.forEach(([matrix, color], i) => { mesh.setMatrixAt(i, matrix); mesh.setColorAt(i, c.set(color)) })
        mesh.castShadow = kind !== 'lamp' && kind !== 'glass'; mesh.receiveShadow = true
        mesh.computeBoundingSphere(); g.add(mesh)
      }
      batches.clear()
      return g
    }
  }
  return m
}
export const FALL = ['#d9641e', '#c23a22', '#e8a52a', '#d98a26', '#b03420', '#eebc3c', '#cf5418']
export const chance = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x) }
// Straight or curved lines, sampled every `step`, as [x, z, heading].
export function along(points, step) {
  const out = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = points[i], [c, d] = points[i + 1], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / step))
    for (let k = 0; k < n; k++) out.push([a + (c - a) * (k + .5) / n, b + (d - b) * (k + .5) / n, Math.atan2(c - a, d - b), l / n])
  }
  return out
}

// Words painted on a board. Call paint() again to change them.
export function board({ T }, w, h, { px = 128, ...look } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = Math.round(w * px); canvas.height = Math.round(h * px)
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: .8, ...look })); mesh.receiveShadow = true
  mesh.userData.paint = fn => { const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); fn(c, canvas.width, canvas.height); map.needsUpdate = true; return mesh }
  mesh.userData.words = (lines, back, ink) => mesh.userData.paint((c, W, H) => {
    c.fillStyle = back; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = H * .02; c.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1)
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (const [text, y, size, font = 'Georgia, serif'] of lines) { c.font = `600 ${H * size}px ${font}`; c.fillText(text, W / 2, H * y, W * .88) }
  })
  return mesh
}

// Blocks the way but not the camera, which looks over anything this low.
export function low({ T, solid }, x, z, w, d, top) {
  const o = new T.Object3D(); o.position.set(x, 0, z); o.userData.solidBox = new T.Box3(new T.Vector3(-w / 2, 0, -d / 2), new T.Vector3(w / 2, top, d / 2)); return solid(o)
}
