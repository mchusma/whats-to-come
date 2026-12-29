---
name: make-it-faster
description: Make a land run smoothly again. Use for "it's slow", "laggy", "choppy", "jumpy", when the check reports many meshes, triangles or lights, or before adding hundreds of something.
---
# Make it faster

Find out what is slow before you change anything. Run `node .claude/skills/check-my-land/check.mjs <land>` for the counts, and time a frame as in `check-my-land`. Aim for under 400 meshes, 900,000 triangles and 2 lights.

To see the heaviest things, add `&speed` to the game's address. It lists them with where they are, and pressing one hides it so you can see what it saves. `speed()` in the console gives the same as numbers.

Best first:

1. **Many of the same thing.** Use blocks and `nature`, which are already packed. For your own shapes, use one `InstancedMesh`.
2. **Lights.** Use `real('lamp')` for glow. A real light makes everything around it cost more.
3. **Shadows.** Only big things need `castShadow`. Turn it off for anything smaller than a chair.
4. **Round shapes.** `new T.SphereGeometry(1, 24, 16)` is plenty, and 12 by 8 for something small.
5. **New things every frame.** Never use `new`, `clone()` or `blocks.add` inside `every`. Make them once and move them.
6. **Far away.** Skip moving parts when the player is not near.
7. **Clay creatures.** Full ones are for close up. Use `simple: true` in the distance.

Change one thing, time it again, and keep it only if it helped. It should look the same as before.

## Hundreds of moving things in one mesh

```js
const count = 400, fish = new T.InstancedMesh(new T.ConeGeometry(.12, .5, 6).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ roughness: .4 }), count)
fish.frustumCulled = false
// Made once, used every frame.
const o = new T.Object3D(), color = new T.Color()
const all = Array.from({ length: count }, (_, i) => {
  fish.setColorAt(i, color.setHSL(.05 + (i % 7) * .02, .8, .55))
  return { r: 3 + Math.random() * 7, a: Math.random() * 6.28, y: 1 + Math.random() * 3, v: .3 + Math.random() * .5 }
})
scene.add(fish)
every((dt, time) => {
  // Nobody near, nothing to do.
  if (Math.hypot(hero.position.x, hero.position.z + 20) > 60) return
  for (let i = 0; i < count; i++) {
    const f = all[i], a = f.a + time * f.v
    o.position.set(Math.cos(a) * f.r, f.y + Math.sin(time + i) * .3, -20 + Math.sin(a) * f.r)
    o.rotation.y = -a; o.updateMatrix(); fish.setMatrixAt(i, o.matrix)
  }
  fish.instanceMatrix.needsUpdate = true
})
```
