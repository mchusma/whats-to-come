// The map of the town. x and z are the middle of each plot, `turn` points its front
// (+z in its own directions) at the street, and width runs along the street.
// Buildings stay inside their plot. Porch steps and tables may reach 2 further in front.
export const PLOTS = [
  // North side of the square, seen first
  { name: 'diner', x: -28, z: -42, turn: 0, width: 13, depth: 12 },
  { name: 'town hall', x: -13.5, z: -42, turn: 0, width: 12, depth: 12 },
  { name: 'church', x: 0, z: -46, turn: 0, width: 11, depth: 20 },
  { name: 'dance studio', x: 13.5, z: -42, turn: 0, width: 12, depth: 12 },
  { name: 'market', x: 28, z: -42, turn: 0, width: 13, depth: 12 },
  // West side
  { name: 'bookshop', x: -37, z: -18, turn: Math.PI / 2, width: 11, depth: 11 },
  { name: 'antiques', x: -37, z: -6, turn: Math.PI / 2, width: 11, depth: 11 },
  { name: 'soda shop', x: -37, z: 6, turn: Math.PI / 2, width: 11, depth: 11 },
  // East side
  { name: 'beauty shop', x: 37, z: -18, turn: -Math.PI / 2, width: 11, depth: 11 },
  { name: 'flower shop', x: 37, z: -6, turn: -Math.PI / 2, width: 11, depth: 11 },
  { name: 'bakery', x: 37, z: 6, turn: -Math.PI / 2, width: 11, depth: 11 },
  // Out of the middle
  { name: 'independence inn', x: -59, z: -29.5, turn: Math.PI / 2, width: 20, depth: 15 },
  { name: 'high school', x: 59, z: -29.5, turn: -Math.PI / 2, width: 22, depth: 14 },
  { name: 'dragonfly inn', x: 58, z: 30, turn: -Math.PI / 2, width: 19, depth: 14 },
  { name: 'stable', x: 49, z: 52, turn: Math.PI, width: 12, depth: 9 },
  // Maple Street, west of the south road
  { name: 'gilmore house', x: -58, z: 38, turn: Math.PI / 2, width: 18, depth: 13 },
  { name: 'home 1', x: -16, z: 31, turn: 0, width: 11, depth: 10 },
  { name: 'home 2', x: -30, z: 31, turn: 0, width: 11, depth: 10 },
  { name: 'home 3', x: -14, z: 53, turn: Math.PI, width: 11, depth: 10 },
  { name: 'home 4', x: -28, z: 53, turn: Math.PI, width: 11, depth: 10 },
  { name: 'home 5', x: -42, z: 53, turn: Math.PI, width: 11, depth: 10 }
]
export const plot = name => PLOTS.find(p => p.name === name)

// The green in the middle: from the west edge to the east, north to south.
export const GREEN = { x: [-21, 21], z: [-26, 10] }
export const GAZEBO = { x: 0, z: -9, radius: 4.4 }
export const POND = { x: 19, z: 62, radius: 9 }
export const BRIDGE = { x: 32, z: 42, length: 14, width: 5.4 }
// Middle lines of the roads, 6 wide. The sidewalk is 2.6 more on each side of the square's own streets.
export const ROADS = [
  [[-24.6, 13.6], [24.6, 13.6], [24.6, -29.6], [-24.6, -29.6], [-24.6, 13.6]],
  [[0, 13.6], [0, 74]],
  [[0, 42], [-49, 42], [-50, 40]],
  // The covered bridge is in this gap.
  [[0, 42], [25.4, 42]],
  [[38.6, 42], [48, 42], [48, 32]],
  [[-24.6, -29.6], [-50, -29.6]],
  [[24.6, -29.6], [51, -29.6]]
]

// The same map for the people who live here: where to stand, and lines you can walk along.
const short = { diner: 'diner', market: 'market', dance: 'dance studio', church: 'church', books: 'bookshop', soda: 'soda shop', antiques: 'antiques', beauty: 'beauty shop', flowers: 'flower shop', bakery: 'bakery', hall: 'town hall', school: 'high school', inn: 'dragonfly inn', independence: 'independence inn', gilmore: 'gilmore house', babette: 'home 5', stable: 'stable' }
const front = (p, out = 1.6) => [p.x + Math.sin(p.turn) * (p.depth / 2 + out), p.z + Math.cos(p.turn) * (p.depth / 2 + out)]
export const STATUE = { x: 15, z: -12 }
export const FLAG = { x: -5.5, z: -21 }
export const PLACES = {
  ...Object.fromEntries(Object.entries(short).map(([id, name]) => { const p = plot(name); return [id, { x: p.x, z: p.z, turn: p.turn, door: front(p) }] })),
  gazebo: { x: GAZEBO.x, z: GAZEBO.z, door: [0, -2.5] },
  statue: { x: STATUE.x, z: STATUE.z, door: [12, -17] },
  bridge: { x: BRIDGE.x, z: BRIDGE.z, door: [22.5, 43.8] },
  pond: { x: POND.x, z: POND.z, door: [8, 60] },
  paths: [
    // Sidewalk round the square, then the edge of the green
    [[-29, -34], [29, -34], [29, 18], [-29, 18], [-29, -34]],
    [[-20, -25], [20, -25], [20, 9], [-20, 9], [-20, -25]],
    // Across the green, round the gazebo
    [[-20, 9], [-5, -4.6], [0, -2.6], [5, -4.6], [20, 9]],
    [[-20, -25], [-5, -13.4], [0, -15.4], [5, -13.4], [20, -25]],
    [[-5, -4.6], [-6.6, -9], [-5, -13.4]], [[5, -4.6], [6.6, -9], [5, -13.4]],
    [[0, -2.6], [0, 9]], [[0, -15.4], [0, -34]],
    // Over the street at the corners
    [[-20, 9], [-29, 18]], [[20, 9], [29, 18]], [[-20, -25], [-29, -34]], [[20, -25], [29, -34]],
    // Out of the middle
    [[4.2, 18], [4.2, 70]], [[-4.2, 18], [-4.2, 38]],
    [[-4.2, 38], [-46, 38], [-49, 38]], [[-4.2, 46], [-46, 46]], [[-4.2, 38], [4.2, 38]], [[-4.2, 46], [4.2, 46]],
    [[4.2, 42], [47, 42], [48.4, 32]], [[47, 42], [49, 45]],
    [[-29, -34], [-49, -31]], [[29, -34], [50, -31]]
  ]
}
