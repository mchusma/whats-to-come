// The one island, cut into six slices. Every land has a beach on the outside and
// hills on the inside. `at` is the middle of each land on the island map (x east, z south).
// The list goes clockwise from the south, so neighbors sit next to each other here too.
export const lands = [
  { id: 'brooke',   name: 'Brooke Land',   place: 'Balboa',         color: '#18a6a0', at: [6, 54] },
  { id: 'harrison', name: 'Harrison Land', place: 'Wide open',      color: '#ff7043', at: [-80, 28] },
  { id: 'vivian',   name: 'Vivian Land',   place: 'Wide open',      color: '#e0559a', at: [-68, -28] },
  { id: 'chris',    name: 'Chris Land',    place: 'Solarpunk city', color: '#22c58b', at: [2, -48] },
  { id: 'holden',   name: 'Holden Land',   place: 'Wide open',      color: '#7a5cf0', at: [70, -30] },
  { id: 'cole',     name: 'Cole Land',     place: 'Wide open',      color: '#f2b01e', at: [82, 26] }
]
// Where the six slices meet. Nobody owns it.
export const middle = [2, 2]
export const land = id => lands.find(l => l.id === id)

// Inside a land the beach is always south (+z) and the middle of the island is always north (-z).
// So everybody has the same three gates: the next land clockwise is west, the one before is east,
// and the road north crosses the middle to the land on the other side.
const step = (id, n) => lands[(lands.findIndex(l => l.id === id) + n + lands.length) % lands.length].id
export const gates = id => [
  { to: step(id, 1), way: [-1, 0] },
  { to: step(id, -1), way: [1, 0] },
  { to: step(id, 3), way: [0, -1] }
]
export const neighbors = id => gates(id).map(g => g.to)
// Which way to leave a land to reach another, in that land's own directions.
export const toward = (from, to) => (gates(from).find(g => g.to === to) ?? gates(from)[2]).way
// Every road once: around the coast, then across the middle.
export const roads = lands.flatMap((l, i) => [[l.id, step(l.id, 1)], ...i < 3 ? [[l.id, step(l.id, 3)]] : []])
// How far to turn a land's model on the island map so that its beach faces the sea.
export const turn = id => { const { at } = land(id); return Math.atan2(at[0] - middle[0], at[1] - middle[1]) }
