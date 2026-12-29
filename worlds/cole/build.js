// Cole Land. Everything here can be changed or wiped. This land is about 160 metres across. The beach and the sea are south (+z, from about z 44 to 60), the hills are north
//
// T       Three.js
// scene   add things to this. One unit is a metre, y is up, the middle is 0, 0 and north is -z
// hero    you. hero.position is where you are
// clay    lumpy shapes: ball, blob, log, slab, cone, ring, rope, coil, eyes, word, sign, creature, put, pinch. See shared/clay.js
//         clay.ball('#e8503a', 1) is a red ball a metre in radius. The colour always comes first
// land    land.ground({ kind: 'meadow' }) paints the ground. Kinds: meadow, savanna, heath, sand, desert, snow, stone, soil. Add a color to tint it
//         land.walk(0, 70, 4, 34, { y: .2 }) lets people walk on something over the water: x, z, width, depth, and how high its top is
// blocks  blocks.add('street lamp', 4, 2, { turn: 1.57, size: 1.2, color: 'red' }) puts a ready-made thing down: houses, vehicles, rides, characters, street things, plants
//         It gives the thing back, to move, turn or remove. A wrong name finds the closest one. blocks.list() has every name and what it can do
// nature  real plants and stones: nature.tree('oak', 5, 3), nature.rock(2, 8, -4), nature.pond(-9, 6, 4), nature.wall(0, 9, 8), nature.flowers(4, 2, 3, { color: 'gold' }),
//         nature.grass(4, 2, 3), nature.sign('Hello', 0, -8). Trees: oak, maple, birch, blossom, pine, cypress, olive, acacia, palm, cactus, dead, bush, heather
// real    real('brick', '#a04030') is a real material for your own shapes: new T.Mesh(new T.BoxGeometry(4, 3, 1), real('stone')). The color can be left out
//         stone brick wood teak siding stucco paving concrete asphalt roof shingle metalroof metal brass chrome glass canvas rope paint grass sand rock lamp
// weather weather.set('storm', 30) brings half an hour of it: clear, fair, windy, overcast, fog, drizzle, rain, storm, snow. weather.rain, .wind and the rest go from 0 to 1
// person  person({ name: 'Pip', shape: 'cat', color: '#dd3322', x: 3, z: 2, says: ['Hello!'], route: [[3, 2], [6, 4]] }) is a neighbour who strolls and talks
// Characters are clay creatures, never people. clay.creature({ shape: 'bear', color: '#7f3fc4', style: 'fuzzy', hat: 'beret' }) makes one of your own
// every   every((dt, time) => ...) runs on each frame
// touch   touch(thing, 3, () => ...) runs when you walk up to it
// use     use(thing, 'Ring the bell', () => ...) shows a button when you are near
// solid   solid(thing) stops you walking through it. Add it to the scene and place it first
// say     say('Hello') shows a message
// Also here: crowd, clock, sky, view, page, give, passport
export function build({ land, nature, sky }) {
  sky({ color: '#6fc6ee', fog: '#ffeccb' })
  land.ground({ kind: 'savanna' })
  nature.sign('Cole', 0, -8, { color: '#2f8f8a', size: 1.3 })

  // Flat-topped trees, tall grass and warm rocks around the edge. The middle is all yours
  for (const [x, z, size] of [[-58, -32, 1.6], [-38, -58, 1.3], [28, -62, 1.6], [58, -34, 1.4], [-66, 24, 1.3], [66, 22, 1.5]]) nature.tree('acacia', x, z, { size })
  for (const [x, z, r] of [[-50, -40, 4], [44, -50, 4], [62, 30, 3.5], [-60, 16, 3.5]]) nature.grass(x, z, r, { tall: 1.1, color: '#c9a659' })
  for (const [x, z, size] of [[-64, -22, 2.4], [-61, -26, 1.2], [36, -56, 1.8], [68, 14, 2]]) nature.rock(size, x, z, { color: '#a98c6b' })
}
