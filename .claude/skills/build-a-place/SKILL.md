---
name: build-a-place
description: Build places and things in a land on the island, such as a house, town, castle, volcano, beach, forest, park or shop. Use for "make a...", "add a...", "put a... by the..." when it is something to visit or look at.
---
# Build a place

A good place has one big thing you see from far away, a path that leads there, small things around its feet, someone who lives there, and something to do.

1. Pick the spot. The land is about 160 across with the beach south and hills north. Leave 3 units between things so people can walk.
2. Look for ready blocks first. `library/README.md` in the top folder lists them all with options and sizes, and `library/pictures/` shows them: `buildings.webp`, `vehicles.webp`, `fun.webp`, `characters.webp`, `street.webp` and `nature.webp`. Ground, weather and materials are there too. Vary `turn`, `size` and `color` so no two look the same.
3. Give each big thing its own function, such as `volcano(kit, x, z)`, and call it from `build`. It is easy to change or remove later.
4. Set the ground and a few plants to match. A desert town needs `land.ground('desert')`, not a lawn.
5. If one is worth using again, move it to `worlds/<land>/blocks.js` and import it from there. Others may copy it.

## A corner of a village, from ready blocks

```js
export function build({ blocks, land, nature, person }) {
  land.ground('meadow')
  // Turned to face the little square in the middle.
  blocks.add('beach cottage', -14, -10, { turn: .9, color: '#d9a441' })
  blocks.add('beach cottage', 14, -10, { turn: -.9, color: '#7fa7b5', size: 1.1 })
  blocks.add('fountain', 0, -9)
  for (const [x, turn] of [[-5, Math.PI / 2], [5, -Math.PI / 2]]) blocks.add('bench', x, -9, { turn })
  for (const x of [-8, 8]) blocks.add('street lamp', x, -4)
  nature.tree('oak', -24, -18, { size: 1.3 })
  nature.flowers(-7, -14, 2, { color: 'gold' })
  person({ name: 'Marzipan', shape: 'dumpling', hat: 'beret', x: 3, z: -4, route: [[3, -4], [-6, -3]], says: ['The fountain grants wishes.', 'Small ones.'] })
}
```

## A volcano that shoots candy

One shape turned from a curve, real rock, and one `InstancedMesh` each for the candy and the smoke. Walk up or press the button and it shakes and goes off.

```js
export function build(kit) { volcano(kit, 0, -46) }

function volcano({ T, scene, real, every, use, touch, solid, say, give, hero }, x, z) {
  const group = new T.Group(), dummy = new T.Object3D()
  group.position.set(x, 0, z)
  // An outline of [distance from the middle, height], spun round. The dents make it look like a mountain.
  const outline = [[20, -.5], [14, 4], [9, 10], [5.5, 16], [4.6, 18], [3.6, 17], [3.2, 15]]
  const cone = new T.LatheGeometry(outline.map(p => new T.Vector2(...p)), 72)
  const at = cone.attributes.position
  for (let i = 0; i < at.count; i++) {
    const px = at.getX(i), py = at.getY(i), pz = at.getZ(i), a = Math.atan2(pz, px)
    const k = 1 + .07 * Math.sin(a * 5 + py * .3) + .04 * Math.sin(a * 13 - py * .6)
    at.setXYZ(i, px * k, py, pz * k)
  }
  cone.computeVertexNormals()
  const rock = new T.Mesh(cone, real('rock', '#6b5348'))
  rock.castShadow = rock.receiveShadow = true
  const lava = new T.Mesh(new T.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2), real('lamp', '#ff6a1f'))
  lava.position.y = 15.4
  group.add(rock, lava)
  // Glowing streams that follow the same outline, just outside it.
  for (const a of [.4, 1.2, 1.9, 2.7, 4.5]) {
    const down = [[4.4, 18], [5.9, 16], [9.4, 10], [14.3, 4.2], [17, 2]].map(([r, y], i) => {
      const b = a + Math.sin(i * 1.7 + a) * .09, k = 1.01 + .07 * Math.sin(b * 5 + y * .3) + .04 * Math.sin(b * 13 - y * .6)
      return new T.Vector3(Math.cos(b) * r * k, y, Math.sin(b) * r * k)
    })
    group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(down), 40, .4, 8), real('lamp', '#ff5a1f')))
  }
  scene.add(group)
  // Three boxes make a rough circle, so nobody walks into the slope.
  solid(x, z, 37, 15); solid(x, z, 15, 37); solid(x, z, 28, 28)
  // How high the mountain is this far from the middle, so candy rolls down it.
  const slope = r => {
    for (let i = 1; i < 5; i++) if (r >= outline[i][0]) {
      const [r1, y1] = outline[i], [r0, y0] = outline[i - 1]
      return Math.max(0, y1 + (y0 - y1) * (r - r1) / (r0 - r1))
    }
    return 18
  }

  const colors = ['#ff5a8a', '#ffd166', '#5ad1c8', '#b07bff', '#ff8a3d'], count = 60
  const candy = new T.InstancedMesh(new T.SphereGeometry(.35, 12, 8), new T.MeshStandardMaterial({ roughness: .25 }), count)
  candy.frustumCulled = false
  const bits = Array.from({ length: count }, (_, i) => {
    candy.setColorAt(i, new T.Color(colors[i % colors.length]))
    return { p: new T.Vector3(0, -9, 0), v: new T.Vector3(), live: false }
  })
  const puffs = 30, smoke = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: '#a59a98', transparent: true, opacity: .5, depthWrite: false }), puffs)
  smoke.frustumCulled = false
  group.add(candy, smoke)
  let left = 0, wait = 0, shake = 0, caught = 0
  const erupt = () => { if (!left) { left = count; shake = 6; say('RUMBLE RUMBLE... CANDY!') } }
  const button = new T.Mesh(new T.CylinderGeometry(.6, .8, 1.1, 20), real('paint', '#e02424'))
  button.position.set(x, .55, z + 25); button.castShadow = true
  scene.add(button); solid(button)
  touch(button, 6, erupt)
  use(button, 'Set off the volcano', erupt)

  every((dt, time) => {
    dt = Math.min(dt, .05)
    shake = Math.max(0, shake - dt)
    const wobble = Math.min(1, shake) * .12
    group.position.set(x + Math.sin(time * 47) * wobble, 0, z + Math.sin(time * 39) * wobble)
    lava.position.y = 15.4 + Math.sin(time * 2) * .15
    if (left && (wait -= dt) < 0) {
      wait = .06
      const b = bits[--left], a = Math.random() * Math.PI * 2, out = 4 + Math.random() * 9
      b.live = true; b.p.set(0, 18, 0); b.v.set(Math.cos(a) * out, 13 + Math.random() * 8, Math.sin(a) * out)
    }
    bits.forEach((b, i) => {
      if (b.live) {
        b.v.y -= 14 * dt; b.p.addScaledVector(b.v, dt)
        const r = Math.hypot(b.p.x, b.p.z) || 1, floor = slope(r) + .35
        if (b.p.y < floor) {
          b.p.y = floor; b.v.set(b.v.x * .6, Math.abs(b.v.y) * .4, b.v.z * .6)
          if (r < 21) { b.v.x += b.p.x / r * 3; b.v.z += b.p.z / r * 3 }
        }
        if (b.p.y < 2.2 && Math.hypot(b.p.x + x - hero.position.x, b.p.z + z - hero.position.z) < 1.4) {
          b.live = false; b.p.y = -9
          if (++caught % 10 === 0) give({ name: 'Volcano candy', icon: '🍬' })
        }
      }
      dummy.position.copy(b.p); dummy.rotation.set(time + i, i, 0); dummy.updateMatrix(); candy.setMatrixAt(i, dummy.matrix)
    })
    candy.instanceMatrix.needsUpdate = true
    for (let i = 0; i < puffs; i++) {
      const u = (time * .09 + i / puffs) % 1
      dummy.position.set(Math.sin(i * 2.4) * (1 + u * 3) + u * u * 9, 17 + u * 20, Math.cos(i * 2.4) * (1 + u * 3))
      dummy.scale.setScalar(Math.sin(u * Math.PI) ** .6 * (1.4 + u * 2.6) + .01)
      dummy.updateMatrix(); smoke.setMatrixAt(i, dummy.matrix)
    }
    dummy.scale.setScalar(1); smoke.instanceMatrix.needsUpdate = true
  })
}
```

Change the outline and the material to get a mountain, a giant cupcake or a wizard's tower.

## A pier out over the sea

`land.walk` lets people walk there. The planks are yours to build.

```js
// From dry sand at z 56 to z 86, with its top at .7 and a ramp up from the beach.
land.walk(0, 73, 4, 26, { y: .7 })
land.walk(0, 58, 4, 4.4, { y: [0, .7] })
const o = new T.Object3D(), planks = new T.InstancedMesh(new T.BoxGeometry(4.2, .12, .46), real('teak', '#a98a66'), 52)
for (let i = 0; i < 52; i++) { o.position.set(0, .64, 60.2 + i * .5); o.rotation.y = Math.sin(i * 7) * .012; o.updateMatrix(); planks.setMatrixAt(i, o.matrix) }
const ramp = new T.Mesh(new T.BoxGeometry(4.2, .12, 4.5), real('teak', '#a98a66'))
ramp.position.set(0, .3, 58); ramp.rotation.x = -Math.atan(.7 / 4.4)
planks.castShadow = planks.receiveShadow = ramp.receiveShadow = true
scene.add(planks, ramp)
for (let z = 62; z < 86; z += 4) for (const x of [-2.2, 2.2]) blocks.add('piling', x, z)
```
