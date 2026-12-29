---
name: make-a-ride-or-game
description: Make something to play in a land, such as a roller coaster, boat trip, race, treasure hunt, quiz, collecting game, or a whole game on its own page. Use for "a ride", "a game", "I want to drive/fly/collect/win".
---
# Make a ride or a game

1. Look for a ready one first. The `vehicles` and `fun` blocks drive, fly and play already: `blocks.add('monster truck', 6, 4)`.
2. Say how to play on a sign or in one `say`. Make the first try easy.
3. Every action gets an answer at once: a bounce, a message, a number going up.
4. End with a small win, and let them play again. Losing is short and funny.
5. A ride must always give the camera back with `view(null)`, even if it is cut short.
6. It must work with touch as well as keys. `touch`, `use` and walking already do.

## Collect them all, and it remembers

```js
const key = 'cole.shells', spots = [[12, 48], [-10, 50], [24, 46], [-28, 49], [3, 54]]
let found = new Set()
try { found = new Set(JSON.parse(localStorage.getItem(key)) ?? []) } catch {}
nature.sign('Find 5 shells', 4, 42)
spots.forEach(([x, z], i) => {
  if (found.has(i)) return
  const shell = clay.put(clay.coil(['#ff9f8a', '#ffd166', '#8ad1ff'][i % 3], .5, .16), x, .5, z)
  scene.add(shell)
  const spin = every(dt => { shell.rotation.y += dt })
  const off = touch(shell, 1.8, () => {
    off(); spin(); shell.removeFromParent()
    found.add(i)
    try { localStorage.setItem(key, JSON.stringify([...found])) } catch {}
    if (found.size < spots.length) return say(`${found.size} of ${spots.length} shells`)
    give({ name: 'Shell crown', icon: '👑' })
  })
})
```

Every key starts with the land's own id. Change `cole` to this one.

## A roller coaster

Any closed curve becomes a ride. The camera uses the same coordinates as the land.

```js
const path = new T.CatmullRomCurve3([[-30, 3, -10], [-20, 14, -34], [4, 5, -42], [26, 18, -34], [34, 4, -8], [10, 7, -20], [-10, 3, -4]].map(p => new T.Vector3(...p)), true)
for (const side of [-.5, .5]) {
  const rail = path.getSpacedPoints(160).map((p, i) => {
    const t = path.getTangentAt(i / 160)
    return p.add(new T.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(side))
  })
  scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rail, true), 240, .1, 6, true), real('steel', '#d5402f')))
}
const posts = new T.InstancedMesh(new T.CylinderGeometry(.14, .2, 1, 8), real('steel'), 40), m = new T.Object3D()
for (let i = 0; i < 40; i++) {
  const p = path.getPointAt(i / 40)
  m.position.set(p.x, p.y / 2, p.z); m.scale.y = p.y; m.updateMatrix(); posts.setMatrixAt(i, m.matrix)
}
posts.castShadow = true
scene.add(posts)

const start = path.getPointAt(0)
nature.sign('Coaster', start.x + 4, start.z + 3)
let riding = false
use({ x: start.x + 2, z: start.z + 3 }, 'Ride the coaster', () => {
  if (riding) return
  riding = true
  let far = 0, speed = 6
  view((camera, dt) => {
    const u = far / path.getLength()
    if (u >= 1) { riding = false; view(null); hero.go(start.x + 3, start.z + 5); return say('Again! Again!') }
    const p = path.getPointAt(u), ahead = path.getPointAt((u + .02) % 1)
    // Down is fast and up is slow, but never stuck.
    speed = Math.max(6, Math.min(26, speed - (ahead.y - p.y) * dt * 9))
    far += speed * dt
    camera.position.set(p.x, p.y + 1.5, p.z)
    camera.lookAt(ahead.x, ahead.y + 1.2, ahead.z)
  })
}, 5)
```

## A race against the clock

```js
const flags = [[14, 6], [22, -12], [0, -24], [-22, -12], [-14, 6]]
let next = -1, time = 0
const beacon = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 14, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: .4, side: T.DoubleSide, depthWrite: false }))
beacon.visible = false
scene.add(beacon)
const aim = i => { next = i; beacon.visible = i >= 0; if (i >= 0) beacon.position.set(flags[i][0], 7, flags[i][1]) }
const post = blocks.add('flag pole', 6, 8)
use(post, 'Start the race', () => { time = 0; aim(0); say('Run to the gold light!') })
every(dt => {
  if (next < 0) return
  time += dt
  if (Math.hypot(hero.position.x - flags[next][0], hero.position.z - flags[next][1]) > 2) return
  if (next + 1 < flags.length) return aim(next + 1)
  aim(-1)
  say(`${time.toFixed(1)} seconds! Can you beat it?`)
})
```

## A whole game on its own page

For a flat game, a puzzle or anything with its own rules, make `worlds/<land>/race.html` and open it with `use(sign, 'Play', () => page('race.html'))`. In the page:

- Put `<script type="module" src="../../shared/travel.js"></script>` first, for the way back.
- Size it to the window, use `pointer` events, and give buttons at least 44 pixels.
- Prizes: `import { give } from '../../shared/travel.js'`.
