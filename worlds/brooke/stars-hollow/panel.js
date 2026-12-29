// The buttons under a game or a ride. They leave with it, even if you walk off the land mid-way.
export function panel(kit, { title = '', arrows = false, onKey, onLeave } = {}) {
  const box = document.createElement('div')
  box.style.cssText = 'position:fixed;inset:auto 0 max(18px,env(safe-area-inset-bottom));z-index:40;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;font:600 17px Outfit,system-ui,sans-serif;color:#fff6e2;text-align:center'
  const words = document.createElement('div'), row = document.createElement('div')
  words.style.cssText = 'background:#2a1d18e8;border-radius:14px;padding:10px 18px;max-width:min(560px,88vw);line-height:1.35;white-space:pre-line'
  words.setAttribute('role', 'status'); row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center'
  words.textContent = title; box.append(words, row); document.body.append(box)
  const top = o => { while (o.parent) o = o.parent; return o }, home = top(kit.scene)
  let open = true
  const keys = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, a: 0, s: 1, w: 2, d: 3 }
  const down = e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return onLeave?.() }
    const k = keys[e.key] ?? keys[e.key.toLowerCase?.()]
    if (arrows && k !== undefined) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) onKey(k) }
  }
  addEventListener('keydown', down, true)
  const timer = setInterval(() => { if (top(kit.scene) !== home) { onLeave?.(); self.close() } }, 300)
  const self = {
    box, words: text => { if (open && words.textContent !== text) words.textContent = text },
    buttons(list) {
      row.replaceChildren(...list.map(([label, fn, look = '']) => {
        const b = document.createElement('button'); b.textContent = label
        b.style.cssText = 'pointer-events:auto;cursor:pointer;border:0;border-radius:14px;min-height:48px;min-width:48px;padding:10px 20px;font:inherit;color:#33211a;background:#ffd98a;box-shadow:0 3px 0 #b8812f;touch-action:manipulation;' + look
        b.onpointerdown = e => { e.preventDefault(); fn() }
        b.onclick = e => { if (!e.detail) fn() }
        return b
      }))
    },
    close() { if (!open) return; open = false; clearInterval(timer); removeEventListener('keydown', down, true); box.remove() }
  }
  return self
}
// Glides the camera to a place and keeps it looking there.
export function glide(T, x, y, z, u, v, w, speed = 2) {
  const at = new T.Vector3(x, y, z), aim = new T.Vector3(u, v, w), now = new T.Vector3(), d = new T.Vector3(); let first = true
  return Object.assign((camera, dt) => {
    // Phones are tall, so they step back.
    const back = camera.aspect < 1 ? 1.55 : 1
    d.copy(at).sub(aim).multiplyScalar(back).add(aim)
    if (first) { camera.getWorldDirection(now).multiplyScalar(at.distanceTo(aim)).add(camera.position); first = false }
    const k = 1 - Math.exp(-dt * speed); camera.position.lerp(d, k); now.lerp(aim, k); camera.lookAt(now)
  }, { at, aim })
}
// A clay creature in one draw, for the parts of a crowd that only hop and sway.
export function doll({ T, clay }, look) {
  const c = clay.creature({ simple: true, holding: '', ...look }), at = [], tint = [], normal = []; let skin
  c.updateMatrixWorld(true)
  const one = new T.Color()
  c.traverse(m => {
    if (!m.isMesh) return
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld), n = g.attributes.position.count
    skin ??= m.material; at.push(...g.attributes.position.array); normal.push(...g.attributes.normal.array); one.set('#ffffff')
    for (let i = 0; i < n; i++) if (g.attributes.color) tint.push(g.attributes.color.getX(i), g.attributes.color.getY(i), g.attributes.color.getZ(i)); else { one.copy(m.material.color); tint.push(one.r, one.g, one.b) }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3)); g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 })), whole = new T.Group()
  mesh.castShadow = mesh.receiveShadow = true; whole.add(mesh); whole.body = mesh
  return whole
}
