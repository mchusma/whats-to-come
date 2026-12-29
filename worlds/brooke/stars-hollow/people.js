// The people who live here: the people of the show as clay fan versions, and six neighbors of our own, each with a costume (people-looks.js),
// lines (people-lines.js) and a day of places to be. They keep to PLACES.paths.
//   const town = people(kit, PLACES)
//   town.who.fitch.position   town.festival('pumpkins')   town.gather([0, -2], 5)   town.remove()
import { looks } from './people-looks.js'
import { cast, chapters } from './people-lines.js'

// Where each one goes. Hours, then a place. After the last one they stay until morning.
const days = {
  mayor: [[6, 'pond'], [9, 'hall'], [12, 'gazebo'], [15, 'bakery'], [18, 'hall'], [21, 'pond']],
  waffles: [[6, 'bakery'], [8, 'gazebo'], [11, 'books'], [14, 'statue'], [17, 'market'], [20, 'hall']],
  fitch: [[5, 'church'], [8, 'soda'], [12, 'statue'], [17, 'flowers'], [19, 'gazebo'], [21, 'books']],
  sunny: [[7, 'soda'], [10, 'gazebo'], [14, 'beauty'], [18, 'antiques']],
  gus: [[7, 'statue'], [11, 'church'], [14, 'gazebo'], [18, 'statue']],
  nell: [[7, 'gazebo'], [9, 'school'], [15, 'statue'], [17, 'gazebo'], [19, 'soda']],
  lorelai: [[6, 'gilmore'], [7, 'diner'], [9, 'inn'], [12, 'diner'], [13, 'inn'], [17, 'gazebo'], [18, 'diner'], [21, 'gilmore']],
  rory: [[6, 'gilmore'], [7, 'diner'], [8, 'school'], [15, 'books'], [17, 'gazebo'], [18, 'diner'], [20, 'gilmore']],
  luke: [[5, 'diner'], [15, 'market'], [16, 'diner']],
  sookie: [[6, 'market'], [8, 'inn'], [16, 'bakery'], [18, 'inn']],
  jackson: [[5, 'market'], [10, 'inn'], [13, 'flowers'], [16, 'market'], [19, 'inn']],
  patty: [[8, 'dance'], [12, 'bakery'], [14, 'dance'], [17, 'church'], [19, 'dance']],
  babette: [[7, 'babette'], [10, 'beauty'], [13, 'babette'], [16, 'flowers'], [19, 'babette']],
  kirk: [[5, 'hall'], [8, 'diner'], [10, 'beauty'], [12, 'pond'], [14, 'soda'], [16, 'flowers'], [17, 'gazebo'], [19, 'market'], [21, 'statue']],
  taylor: [[6, 'market'], [9, 'soda'], [12, 'hall'], [14, 'market'], [17, 'statue'], [18, 'hall'], [21, 'soda']],
  lane: [[7, 'antiques'], [8, 'school'], [15, 'church'], [17, 'diner'], [19, 'antiques']],
  mrskim: [[6, 'antiques'], [10, 'church'], [12, 'antiques']],
  michel: [[8, 'inn'], [12, 'beauty'], [13, 'inn'], [19, 'independence']],
  troubadour: [[7, 'bakery'], [11, 'statue'], [14, 'books'], [17, 'soda'], [19, 'gazebo'], [22, 'church']],
  dean: [[7, 'market'], [8, 'school'], [15, 'market'], [18, 'books'], [20, 'market']],
  jess: [[9, 'diner'], [11, 'bridge'], [15, 'books'], [17, 'diner'], [20, 'bridge']],
  emily: [[9, 'independence'], [12, 'antiques'], [15, 'flowers'], [18, 'gilmore'], [20, 'independence']],
  richard: [[8, 'independence'], [11, 'books'], [14, 'bridge'], [18, 'gilmore'], [20, 'independence']],
  paulanka: [[6, 'gilmore'], [12, 'gazebo'], [16, 'statue'], [20, 'gilmore']]
}
const events = ['pumpkins', 'firelight', 'snowmen', 'danceathon', 'movie', 'auction']
const keen = { danceathon: ['patty', 'lorelai', 'kirk', 'mayor'], pumpkins: ['gus', 'jackson', 'nell'], movie: ['lorelai', 'rory', 'kirk'], auction: ['luke', 'lorelai', 'jackson'] }
// The camera stands here at the start, so they walk round it when they can.
const inView = ([x, z]) => Math.abs(x) < 4 && z > 11 && z < 24
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

// The paths as a net of points a step or two apart, so any place leads to any other.
export function network(paths) {
  const points = [], links = []
  const at = p => { let i = points.findIndex(q => far(p, q) < .3); if (i < 0) { i = points.push(p) - 1; links.push(new Set()) } return i }
  const join = (a, b) => { if (a !== b) { links[a].add(b); links[b].add(a) } }
  for (const path of paths) for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]], n = Math.max(1, Math.ceil(far(a, b) / 3))
    let last = at(a)
    for (let j = 1; j <= n; j++) { const next = at(j === n ? b : [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); join(last, next); last = next }
  }
  // Paths that cross or touch between their points.
  points.forEach((p, i) => points.forEach((q, j) => { if (j > i && far(p, q) < 2.2) join(i, j) }))
  const nearest = p => points.reduce((best, q, i) => far(p, q) < far(p, points[best]) ? i : best, 0)
  return (from, to) => {
    if (!points.length) return [to]
    const start = nearest(from), end = nearest(to), cost = points.map(() => Infinity), back = [], open = new Set([start])
    cost[start] = 0
    while (open.size) {
      let here = -1; for (const i of open) if (here < 0 || cost[i] < cost[here]) here = i
      if (here === end) break
      open.delete(here)
      for (const next of links[here]) { const c = cost[here] + far(points[here], points[next]) * (inView(points[next]) ? 12 : 1); if (c < cost[next]) { cost[next] = c; back[next] = here; open.add(next) } }
    }
    if (cost[end] === Infinity) return [to]
    const way = []; for (let i = end; i !== undefined; i = back[i]) way.unshift(points[i])
    return [...way, to]
  }
}

export function people(kit, places = {}) {
  const { blocks, clock, weather = {}, every } = kit
  const route = network(places.paths ?? []), who = {}, ids = Object.keys(cast)
  let event = null, gone = false, day = Math.floor(Date.now() / 864e5), before = clock.minutes, meeting = null

  // Everybody has their own spot by a door, so two people never share one.
  const spot = (id, name) => {
    const p = places[name] ?? places.gazebo ?? { x: 0, z: 0 }, [x, z] = p.door ?? [p.x, p.z]
    const same = ids.filter(o => days[o].some(d => d[1] === name) || (name === 'gazebo' && Object.values(keen).flat().includes(o))), n = same.indexOf(id), side = (n - (same.length - 1) / 2) * 1.25
    // Round the gazebo, with the steps on the south side left clear.
    if (name === 'gazebo') { const a = .75 + (n + .5) / same.length * (2 * Math.PI - 1.5); return { x: p.x + Math.sin(a) * 7, z: p.z + Math.cos(a) * 7, turn: a + Math.PI } }
    // Along the front of the building.
    const turn = p.turn ?? 0
    return { x: x + Math.cos(turn) * side, z: z - Math.sin(turn) * side, turn: p.turn ?? 0 }
  }
  const now = id => { const h = clock.minutes / 60 % 24, list = days[id]; return (list.findLast(d => d[0] <= h) ?? list.at(-1))[1] }
  const part = () => { const h = clock.minutes / 60 % 24; return h < 5 || h >= 21 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : 'evening' }
  const sky = () => weather.snow > .15 ? 'snow' : weather.rain > .15 ? 'rain' : weather.fog > .45 ? 'fog' : weather.wind > .6 ? 'wind' : ''

  // What fits right now comes first, then the story of the day, then the rest.
  const lines = id => {
    const c = cast[id]
    return [event && (c[event] ?? c.festival), c[sky()], c.story[day % chapters], c[part()], ...c.says]
  }

  ids.forEach(id => {
    const place = now(id), s = spot(id, place)
    const one = blocks.add('bear', s.x, s.z, { look: looks[id], name: cast[id].name, color: looks[id].color, says: () => lines(id), turn: s.turn })
    one.place = place; who[id] = one
  })

  const send = (id, name, s = spot(id, name)) => {
    const one = who[id]
    one.place = name
    one.go(route([one.position.x, one.position.z], [s.x, s.z]), s.turn)
  }
  const ring = (id, [x, z], list) => {
    // Half a circle, open to the south where people watch from.
    const n = list.indexOf(id), row = Math.floor(n / 9), a = ((n % 9) / 8 - .5) * 2.6 + Math.PI, r = 3 + row * 1.4
    return { x: x + Math.sin(a) * r, z: z - Math.cos(a) * r, turn: a + (Math.cos(a) < 0 ? 0 : Math.PI) }
  }

  let wait = 0, turnOf = 0
  const stop = every((dt = 0) => {
    if (gone) return
    // A new day when the clock passes midnight, and not when it is set back by hand.
    if (before - clock.minutes > 720) day++
    before = clock.minutes
    if ((wait -= dt) > 0) return
    wait = .4
    if (meeting && clock.minutes !== meeting.last) {
      meeting.left -= (clock.minutes - meeting.last + 1440) % 1440; meeting.last = clock.minutes
      if (meeting.left <= 0) meeting = null
    }
    // One of them each time, so the paths are never all worked out at once.
    const id = ids[turnOf++ % ids.length]
    if (meeting) { if (who[id].place !== meeting) { send(id, meeting, ring(id, meeting.at, ids)) } return }
    const place = event && keen[event]?.includes(id) && part() !== 'night' ? 'gazebo' : now(id)
    if (who[id].place !== place) send(id, place)
  })

  return {
    who,
    get day() { return day },
    festival(name) { event = events.includes(name) ? name : null },
    gather(at, minutes = 30) {
      const [x, z] = Array.isArray(at) ? at : [at?.x, at?.z]
      if (Number.isFinite(x) && Number.isFinite(z)) meeting = { at: [x, z], left: minutes, last: clock.minutes }
    },
    remove() { gone = true; if (typeof stop === 'function') stop(); for (const one of Object.values(who)) one.remove() }
  }
}
