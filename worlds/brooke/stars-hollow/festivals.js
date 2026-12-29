// Pumpkins, fire-light or snowmen. Each one is set up when its day comes and packed away after.
import { today } from './day.js'
import { maker, board, chance } from './make.js'
import { toll } from './square.js'

export function festivals(kit) {
  const { T, scene, blocks, use, say, give, every, hero, clock, weather, solid } = kit
  let packs = []
  const pack = () => { packs.forEach(fn => fn?.()); packs = [] }, keep = fn => packs.push(fn)
  const show = g => { scene.add(g); keep(() => { g.removeFromParent(); g.traverse(m => { m.geometry?.dispose() }) }); return g }
  const X = 6.2, Z = 3.4

  function pumpkins() {
    const m = maker(kit)
    m.box('rope', '#d9b45c', 2.6, .5, 2, X, .25, Z)
    for (let i = 0; i < 9; i++) { const a = i * .7 + .3; m.pumpkin(X + Math.cos(a) * 2.3, Z + Math.sin(a) * 1.7, .4 + .35 * chance(i)) }
    // A crooked stack beside the path, and prize ribbons.
    ;[.95, .7, .5].forEach((s, i) => m.pumpkin(-2.6 + i * .05, 1.2, s, [0, .7, 1.2][i]))
    for (const [x, z] of [[-3.4, -1.6], [3.4, 6.4], [-3.4, 4.4], [2.6, -.6]]) { m.box('teak', '#8a6a4a', .8, .5, .8, x, .25, z); m.pumpkin(x, z, .75, .5) }
    show(m.done('pumpkin fair')); keep(solid(X, Z, 2.4, 2))
    // The giant one, with a face you carve.
    const n = maker(kit); n.put('pumpkin', 'paint', '#e2701c', 2.5, 2.4, 2.5, 0, 0, 0, { ry: .3 }); n.put('cyl', 'bark', '#6f7a3a', .3, .6, .3, .05, 1.95, 0, { rz: .25 })
    const giant = show(n.done('giant pumpkin')); giant.position.set(X, .48, Z)
    const face = board(kit, 1.9, 1.35, { transparent: true, emissive: '#ffb347', emissiveIntensity: 0, roughness: 1 }); face.material.emissiveMap = face.material.map; face.castShadow = false
    // Bend it round the front.
    const p = face.geometry = new T.PlaneGeometry(1.9, 1.35, 14, 8), q = p.attributes.position
    for (let i = 0; i < q.count; i++) { const a = q.getX(i) / 1.24, y = q.getY(i), r = 1.27 * Math.sqrt(Math.max(.1, 1 - (y / 1.15) ** 2)); q.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r) }
    p.computeVertexNormals(); face.position.set(X, 1.42, Z); show(face)
    const faces = [
      (c, e, m) => { e(-1, 0, 3); e(1, 0, 3); m([[-.62, .12], [-.3, .3], [-.12, .2], [0, .34], [.12, .2], [.3, .3], [.62, .12], [.3, .62], [0, .5], [-.3, .62]]) },
      (c, e, m) => { e(-1, 0, 24); e(1, 0, 24); m([[-.3, .2], [.3, .2], [.34, .5], [0, .7], [-.34, .5]]) },
      (c, e, m) => { e(-1, .5, 4); e(1, -.5, 4); m([[-.7, .3], [-.5, .2], [-.3, .4], [-.1, .2], [.1, .4], [.3, .2], [.5, .4], [.7, .2], [.6, .5], [.3, .6], [.1, .45], [-.1, .62], [-.3, .5], [-.6, .6]]) },
      (c, e, m) => { e(-1, 0, 5); e(1, 0, 5); m([[-.55, .25], [.55, .25], [.4, .5], [.12, .56], [.12, .4], [-.12, .4], [-.12, .56], [-.4, .5]]) }
    ]
    const carve = i => face.userData.paint((c, W, H) => {
      c.fillStyle = '#ffcf6b'; c.strokeStyle = '#8a3d10'; c.lineWidth = 7; c.lineJoin = 'round'
      const line = pts => { c.beginPath(); pts.forEach(([u, v]) => c.lineTo(W / 2 + u * W / 2, H / 2 + v * H / 2)); c.closePath(); c.fill(); c.stroke() }
      faces[i](c, (s, turn, n) => line(Array.from({ length: n }, (_, k) => { const a = k / n * 6.283 + turn; return [s * .4 + Math.sin(a) * .19, -.35 - Math.cos(a) * .3] })), line)
      line([[0, -.16], [.08, .04], [-.08, .04]])
    })
    let k = 0; carve(0)
    keep(use({ x: X, z: Z + 1.6 }, 'Carve the giant pumpkin', () => {
      carve(k = (k + 1) % 4); toll([240, 190, 260], .09, .08, .05, [[1, 1], [3.1, .5]])
      say(['A classic grin. The judges nod.', 'It looks surprised to have a mouth.', 'All teeth. A small child waves at it.', 'One big tooth. Very handsome.'][k])
      if (k === 1) give({ name: 'Pumpkin ribbon', icon: '🎃' })
    }, 3.2))
    keep(every((dt, t) => { face.material.emissiveIntensity = (.12 + .9 * clock.night) * (1 + .12 * Math.sin(t * 9) * Math.sin(t * 5.3)) }))
  }

  function firelight() {
    const fire = blocks.add('campfire', X, Z, { campers: 3 }); keep(() => fire?.removeFromParent())
    // Paper lanterns: some hang about, and more go up when you light one.
    const most = 60, paper = new T.CylinderGeometry(.24, .17, .46, 8, 1), glow = new T.MeshStandardMaterial({ color: '#ffdca0', emissive: '#ff9a3c', emissiveIntensity: .9, roughness: .9 })
    const up = new T.InstancedMesh(paper, glow, most), o = new T.Object3D(), list = Array.from({ length: most }, (_, i) => i < 24 ? { x: (chance(i) - .5) * 40, y: 7 + chance(i + .5) * 14, z: -26 + chance(i + .2) * 34, v: .06 } : null)
    up.frustumCulled = false; show(up)
    let next = 24, n = 0
    keep(use({ x: 2.4, z: 6.6 }, 'Light a wish lantern', () => {
      for (let k = 0; k < 4; k++) { list[next] = { x: (k ? hero.position.x + (chance(n + k) - .5) * 5 : hero.position.x + .6), y: k ? -k * .9 : 1.4, z: k ? hero.position.z - 2 - chance(n * 3 + k) * 4 : hero.position.z - .6, v: .9 }; next = next + 1 < most ? next + 1 : 24 }
      toll([523, 659, 784], .16, 1.4, .05); say(['Up it goes. Three neighbors light theirs too.', 'It bobs twice, as if it heard you.', 'Do not tell anyone the wish.'][n++ % 3])
      if (n === 1) give({ name: 'Wish lantern', icon: '🏮' })
    }, 3))
    keep(every((dt, t) => {
      list.forEach((b, i) => {
        if (!b || b.y < .1 && (b.y += dt * .9) < .1) o.scale.setScalar(0)
        else { b.y += b.v * dt; b.x += (.12 + .1 * Math.sin(t * .4 + i)) * dt; if (b.y > 30) b.y = i < 24 ? 7 : 99; if (b.x > 24) b.x = -24; o.scale.setScalar(b.y > 60 ? 0 : Math.min(1, 1 + (26 - b.y) * .2, 1)); o.position.set(b.x + Math.sin(t * .7 + i) * .2, b.y, b.z); o.rotation.set(Math.sin(t + i) * .08, i, Math.cos(t * .8 + i) * .08) }
        o.updateMatrix(); up.setMatrixAt(i, o.matrix)
      })
      up.instanceMatrix.needsUpdate = true; glow.emissiveIntensity = .55 + .6 * clock.night
    }))
  }

  function snowmen() {
    weather.set('snow', 1e6); keep(() => weather.set(null))
    for (const [x, z, turn] of [[9, 5.4, -.5], [-4.6, -.4, .6]]) { const s = blocks.add('snowman', x, z, { turn }); keep(() => s?.removeFromParent()) }
    // Yours is built one push at a time.
    const parts = [m => m.put('ball', 'paint', '#f5f8fb', 1.5, 1.3, 1.5, 0, .6, 0), m => m.put('ball', 'paint', '#f5f8fb', 1.08, .98, 1.08, 0, 1.55, 0), m => m.put('ball', 'paint', '#f5f8fb', .78, .74, .78, 0, 2.28, 0),
      m => { for (const s of [-1, 1]) m.put('ball', 'paint', '#1c1e20', .1, .1, .08, s * .15, 2.36, .36); for (let i = -2; i <= 2; i++) m.put('ball', 'paint', '#1c1e20', .05, .05, .05, i * .07, 2.12 + i * i * .015, .36); for (const y of [1.35, 1.6]) m.put('ball', 'paint', '#1c1e20', .1, .1, .1, 0, y, .53); m.put('cone', 'paint', '#e8782a', .13, .45, .13, 0, 2.27, .58, { rx: 1.57 }) },
      m => { m.put('cyl', 'canvas', '#b8322a', .72, .16, .72, 0, 1.98, 0); m.box('canvas', '#b8322a', .18, .55, .06, .2, 1.72, .46); m.put('cyl', 'paint', '#26282c', .8, .05, .8, 0, 2.6, 0); m.put('cyl', 'paint', '#26282c', .52, .42, .52, 0, 2.82, 0); for (const s of [-1, 1]) m.bar('bark', '#6a4b38', [s * .45, 1.65, 0], [s * 1.2, 2.1, .1], .06) }]
    const lines = ['A good heavy bottom.', 'A middle. Mostly round.', 'It has a head! It cannot see yet.', 'Hello. It blinks. No, that was snow.', 'A scarf, a hat, two arms. Best on the square.'], at = [X - .6, Z + .4]
    let n = 0, mine = [], pop = 0; keep(solid(at[0], at[1], 1.2, 1.2))
    // A small mound marks the place.
    const start = maker(kit); start.put('ball', 'paint', '#f5f8fb', 1.9, .3, 1.9, at[0], .05, at[1]); show(start.done('snow'))
    keep(use({ x: at[0], z: at[1] + .8 }, 'Build a snowman', () => {
      if (n === parts.length) { mine.forEach(g => g.removeFromParent()); mine = []; n = 0; return say('You knock it down and take the hat back. Again!') }
      const m = maker(kit); parts[n](m); const g = m.done('snowman'); g.position.set(at[0], 0, at[1]); g.rotation.y = -.25; mine.push(show(g)); pop = 1; say(lines[n++]); toll([330 + n * 60], 0, .2, .07)
      if (n === parts.length) give({ name: 'Best snowman carrot', icon: '🥕' })
    }, 3.2))
    keep(every(dt => { if (pop > 0) { pop = Math.max(0, pop - dt * 2.5); const s = 1 + .16 * Math.sin(pop * 9) * pop; for (const g of mine) g.scale.set(2 - s, s, 2 - s) } }))
  }

  const sets = { pumpkins, firelight, snowmen }
  let now = null
  // The dance, the film and the auction leave the fair standing.
  today.changed(name => { if (sets[name] && name !== now) { pack(); now = name; sets[name]() } })
}
