---
name: make-a-character
description: Make someone or something alive in a land, such as a neighbor, pirate, dragon, pet, monster, robot or crowd, and give them things to say and do. Use for any request about a character, animal, creature or who lives there.
---
# Make a character

Everyone is a clay creature: round, a bit lopsided, big eyes, one funny idea each. Never a realistic person.

1. Look in the `characters` blocks first: pirate, wizard, robot, dragon, dog, mermaid and many more. They already move, talk and do a trick.
2. For a neighbor with a look of their own, use `person` with a shape, color, style, hat and something to hold.
3. For a giant, a pet or a boss, make one with `clay.creature` and move it yourself.
4. Give them a want or a worry, not just "Hello". Short lines, one or two sentences. Let them talk about what is near them, and about what the player has done.

Pictures of all of these are in `library/pictures/` in the top folder: `characters.webp` for the ready ones, then `shapes.webp`, `styles.webp`, `hats.webp`, `holding.webp` and `colors.webp`. Look before you pick.

Shapes: bear cat bunny frog plain imp ball pear drop dumpling egg block star mushroom cactus noodle longneck.
Styles: lump tiny noodle spotted striped belly sleepy cyclops toothy fuzzy coiled.
Hats: beret bobble graduate party bow sprout antennae headphones dinosaur.
Holding: balloon umbrella candle magnifier flower doughnut beachball palette gift ring.
Colors: tomato coral orange mustard olive green forest sage teal sky cobalt blue violet lilac plum pink peach charcoal cream, or any `#rrggbb`.

## Ready ones, and one that follows you

```js
export function build({ blocks, person }) {
  blocks.add('pirate', 8, 2, { name: 'Captain Crumb', says: ['I buried a sandwich here.', 'Or was it over there?'] })
  // does: dance, wave, sleep, follow or guard. Left out, they do their own trick now and then.
  blocks.add('dog', 4, 9, { name: 'Pickle', does: 'follow', says: ['Woof!'] })
  person({ like: 'wizard', x: -8, z: 2, route: [[-8, 2], [-14, -4]] })
}
```

## A neighbor who remembers

`says` can be a function that returns a line.

```js
let visits = 0
person({
  name: 'Bramble', shape: 'mushroom', color: 'plum', style: 'spotted', hat: 'sprout', holding: 'umbrella',
  x: -6, z: 4, route: [[-6, 4], [-12, 0], [-8, -6]],
  says: () => {
    visits++
    if (weather.rain > .3) return 'Lovely weather for a mushroom.'
    if (passport.bag.length) return `Is that a ${passport.bag.at(-1).name}? I collect those.`
    return ['Mind my toes. They are roots.', 'Back again! I grew a whole inch.', 'We are old friends now.'][Math.min(visits - 1, 2)]
  },
})
```

## A giant that watches you

`move(time, speed)` walks the legs, `look(x, y)` turns the eyes, `blink()` blinks.

```js
const giant = clay.creature({ shape: 'bear', color: 'teal', style: 'belly', hat: 'party', size: 6 })
giant.position.set(-18, 0, -14)
scene.add(giant)
solid(-18, -14, 5, 4)
let hop = 0, blink = 3
use(giant, 'Tickle the giant', () => { hop = 1; say('Hoo hoo hoo! Stop it!') }, 6)
every((dt, time) => {
  hop = Math.max(0, hop - dt)
  giant.position.y = Math.abs(Math.sin(hop * Math.PI * 2)) * 1.5
  const dx = hero.position.x - giant.position.x, dz = hero.position.z - giant.position.z
  giant.rotation.y = T.MathUtils.lerp(giant.rotation.y, Math.max(-.7, Math.min(.7, Math.atan2(dx, dz))), 1 - Math.exp(-dt * 2))
  giant.move(time, hop ? 2 : 0)
  if ((blink -= dt) < 0) { blink = 2 + Math.random() * 4; giant.blink() }
})
```

`crowd(30, [[0, 10], [20, 0], [0, -20]])` fills a path with passersby. Use `simple: true` for creatures of your own that are only seen from far away, and keep full ones under about 20.
