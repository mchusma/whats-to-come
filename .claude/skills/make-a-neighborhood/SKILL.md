---
name: make-a-neighborhood
description: Make a new place of its own inside a land, with its own roads, weather and people, such as a second town, a snow village, a secret island or a moon base. Use for "a new neighborhood", "another town", "a place you drive to", or when an idea is too big or too different for the land it is in.
---
# Make a neighborhood

A neighborhood is a whole place inside a land, as big as a land, with its own weather. You drive or walk there by road, or pick it on the map. For one more building, use `build-a-place` in the land itself.

1. Make a folder in the land with a short name in small letters and dashes: `worlds/<land>/snow-village/`.
2. Add `place.json`. The road, the sign and the spot on the map come from it.
3. Add `build.js`. It gets the same helpers as a land, and all the other skills work here too.
4. Check it: `node .claude/skills/check-my-land/check.mjs <land>/snow-village`, then look at it at `?start=<land>/snow-village`.
5. Tell them how to get there: the road from their land, or the map.

## place.json

```json
{ "name": "Snow Village", "about": "A little town where it is always winter", "at": [0.3, -0.6], "weather": "winter" }
```

| | |
|---|---|
| `name` | What the signs and the map say |
| `about` | One short line about it |
| `at` | Where it sits in the land on the map. First -1 west to 1 east, then -1 up in the hills to 1 at the coast |
| `weather` | `spring` `summer` `autumn` `winter` `rainy` `foggy`. Leave it out for the usual coast weather |
| `color` | Its color on the map, such as `"#8fb7c9"` |
| `roads` | More ways out: `{ "west": "harrison" }`. The way is `west`, `east` or `north`, and it goes to a land or to a neighborhood like `"brooke/stars-hollow"` |
| `coast` | `true` gives it a beach and the sea to the south |

The ground is a circle reaching 80 from the middle, with hills all round. Players start at `(0, 14)` looking north. The road home leaves south, so keep `x` from -6 to 6 clear from there to z 80. With `coast`, the road home leaves north instead.

The land shows roads to its first two neighborhoods. Others are on the map.

## A snow village

```js
export function build({ blocks, land, nature, person, weather, touch, say, every, clay, scene, T }) {
  land.ground('snow')
  weather.set('snow', 5)
  for (const [x, z, turn] of [[-15, -6, 1.2], [15, -6, -1.2], [-10, -24, .4], [10, -24, -.4]]) blocks.add('beach cottage', x, z, { turn, color: '#a8443a' })
  for (const [x, z] of [[-26, -18], [27, -14], [-22, 12], [24, 14], [0, -38], [-8, -42], [9, -40]]) nature.tree('pine', x, z, { size: 1.2 })
  for (const x of [-7, 7]) blocks.add('street lamp', x, 0)
  person({ name: 'Nutmeg', hat: 'bobble', x: 5, z: 2, says: ['It has snowed since Tuesday.', 'It is always Tuesday.'] })

  // A snowman who bounces when you come near.
  const snowman = new T.Group()
  for (const [y, size] of [[.9, 1], [2.3, .7], [3.3, .48]]) { const ball = clay.ball('#f4f6f8', size); ball.position.y = y; snowman.add(ball) }
  snowman.position.set(-4, 0, -12)
  scene.add(snowman)
  let hop = 0
  touch(snowman, 5, () => { hop = 2; say('The snowman is happy to see you!') })
  every((dt, time) => { hop = Math.max(0, hop - dt); snowman.position.y = hop ? Math.abs(Math.sin(time * 8)) * hop * .6 : 0 })
}
```

Some ideas want a different place, not a different ground color: give it one big sight at the end of the road, its own colors, and people who only make sense there.
