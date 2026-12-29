---
name: make-it-look-real
description: Make buildings, ground, water, light and plants in a land look beautiful and real instead of plain or blocky. Use when making any new building or object from shapes, or for "make it look better", "nicer", "more real", "prettier", "too plain".
---
# Make it look real

Places are realistic and creatures are clay. What makes a place look real, best first:

1. **Real materials.** Use `real('brick', '#a04030')`, never a flat color, for anything a builder would build.
2. **Thickness and edges.** Walls have thickness, roofs stick out, windows sit back in a frame, doors have a step. A box with a picture on it looks fake.
3. **Right size.** People are 2 units tall. Doors 2.4, a floor 3, a table .8, a lamp post 4 to 5, an oak 7.
4. **It meets the ground.** A stone base, a path, grass or pots against the wall.
5. **Nothing perfect.** Turn, size and tint repeated things a little differently. Curve paths. Cluster plants in threes and fives.
6. **Few colors.** Two or three quiet ones and one bright one. Tint wood and stone gently: strong pure colors look like plastic.
7. **Light at night.** `real('lamp', '#ffd9a0')` glows and costs nothing. Real lights are slow, so use two at most.

Kinds: paint teak wood varnish siding stucco brick limestone drystone rock paving concrete asphalt path soil redsoil gravel sand dune desert grass meadow snow rooftile metalroof shingle bark palmbark leaf palm canvas rope brass chrome steel solar glass lamp. See each one on something real in `library/pictures/materials.webp` in the top folder.

## A small shop made from shapes

Copy the way it is put together: base, walls with a gap for the door, a roof that sticks out, a set-back window, light, and things at its feet.

```js
export function build(kit) { shop(kit, 10, -14, -.4) }

function shop({ T, scene, real, solid, blocks, nature }, x, z, turn = 0) {
  const g = new T.Group()
  const box = (kind, color, w, h, d, px, py, pz) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), real(kind, color))
    m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m)
    return m
  }
  box('drystone', '#9d9486', 7.4, .3, 6.4, 0, .15, 0)                 // base
  box('teak', '#a98058', 6.6, .06, 5.6, 0, .32, 0)                    // floor
  for (const s of [-1, 1]) box('brick', '#b0644a', .3, 3.2, 6, s * 3.35, 1.9, 0)
  box('brick', '#b0644a', 7, 3.2, .3, 0, 1.9, -2.85)
  // The front is four pieces around a window and an open door.
  box('brick', '#b0644a', 7, .6, .3, 0, 3.2, 2.85)
  box('brick', '#b0644a', 3.9, .9, .3, -1.55, .75, 2.85)
  box('brick', '#b0644a', .5, 1.7, .3, -3.25, 2.05, 2.85)
  box('brick', '#b0644a', 1.6, 2.6, .3, 2.7, 1.6, 2.85)
  box('glass', '#a9c4c4', 3.4, 1.7, .05, -1.3, 2.05, 2.78)
  for (const px of [-3, -1.3, .4]) box('paint', '#f0ead8', .12, 1.7, .2, px, 2.05, 2.9)
  box('paint', '#f0ead8', 3.7, .12, .45, -1.3, 1.24, 3)               // sill
  box('stone', '#b5ab9a', 1.6, .15, .8, 1.2, .08, 3.6)                // step
  for (const s of [-1, 1]) {
    const roof = box('rooftile', '#a5553c', 8, .16, 4.1, 0, 4.4, s * 1.75)
    roof.rotation.x = s * .55
  }
  // The triangles under the roof.
  const end = new T.Shape([new T.Vector2(-3, 0), new T.Vector2(3, 0), new T.Vector2(0, 1.85)])
  for (const s of [-1, 1]) {
    const m = new T.Mesh(new T.ExtrudeGeometry(end, { depth: .3, bevelEnabled: false }), real('brick', '#b0644a'))
    m.rotation.y = Math.PI / 2; m.position.set(s * 3.35 - .15, 3.5, 0); m.castShadow = true; g.add(m)
  }
  box('lamp', '#ffd9a0', .3, .3, .3, 1.2, 3.05, 3.15)
  g.position.set(x, 0, z); g.rotation.y = turn
  scene.add(g)
  solid(g)
  // Beside it, in the shop's own directions.
  const by = (px, pz) => new T.Vector3(px, 0, pz).applyAxisAngle(new T.Vector3(0, 1, 0), turn).add(g.position)
  const a = by(-1.4, 4), b = by(3.6, 4.2), c = by(-5.5, -2)
  blocks.add('planter', a.x, a.z, { turn })
  blocks.add('chalkboard', b.x, b.z, { turn, title: 'Open', lines: ['Warm buns'] })
  nature.tree('olive', c.x, c.z)
}
```

## Water, a path and an evening

```js
nature.pond(-16, 2, 6)
nature.tree('birch', -23, -1); nature.tree('birch', -22, 4, { size: .8 })
for (const [x, z, s] of [[-11, 6, .7], [-10, 7, .4], [-21, 7, 1]]) nature.rock(s, x, z)
// A path of flat stones, each a little different.
const stones = new T.InstancedMesh(new T.CylinderGeometry(.7, .75, .12, 9), real('limestone', '#b9ad98'), 40), o = new T.Object3D()
for (let i = 0; i < 40; i++) {
  o.position.set(Math.sin(i * .22) * 5 + (i % 2) * .5, .05, 12 - i * .9)
  o.rotation.y = i * 2.4; o.scale.set(.8 + (i % 5) * .1, 1, .7 + (i % 3) * .14)
  o.updateMatrix(); stones.setMatrixAt(i, o.matrix)
}
stones.receiveShadow = true
scene.add(stones)
blocks.add('string lights', -4, 8, { to: [8, 0, 0] })
sky({ color: '#7fb8d8', fog: '#f4d9b8' })
```
