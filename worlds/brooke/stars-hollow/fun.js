// The things to do on the square: a festival that changes every day, and the four events.
import { today } from './day.js'
import { maker, board } from './make.js'
import { festivals } from './festivals.js'
import { dance } from './dance.js'
import { movie } from './movie.js'
import { auction } from './auction.js'
import { carriage } from './carriage.js'

const DAYS = [['pumpkins', 'Pumpkin Fair', 'Carve one. Carve three.'], ['firelight', 'Fire-Light Night', 'Bring a wish and a warm hat'], ['snowmen', 'First Snow Fair', 'Best snowman wins a carrot']]
const KEY = 'brooke.hollow.day'

export async function fun(kit) {
  const { scene, use, every, clock, say, solid } = kit
  let day = 0
  try { day = (+localStorage.getItem(KEY) || 0) % DAYS.length } catch { /* No saving here. The fair starts over. */ }

  // The town notice board at the edge of the green.
  const x = -4.4, z = 8.7, m = maker(kit), sign = board(kit, 2.1, 1.35)
  m.at(x, z, .18, () => {
    for (const s of [-1, 1]) m.box('teak', '#7a5a40', .14, 2.5, .14, s * 1.2, 1.25, 0)
    m.box('teak', '#8a6a4a', 2.4, 1.6, .1, 0, 1.6, 0); m.box('shingle', '#6b5a50', 2.9, .1, .7, 0, 2.6, 0)
    m.box('lamp', '#ffd48a', 1.6, .05, .06, 0, 2.48, .2); m.pumpkin(-.7, .5, .5); m.pumpkin(.8, .45, .4)
  })
  solid(x, z, 2.6, .4)
  sign.position.set(x + Math.sin(.18) * .07, 1.6, z + Math.cos(.18) * .07); sign.rotation.y = .18; scene.add(sign)

  const paint = () => sign.userData.words([['TODAY ON THE SQUARE', .2, .1], [DAYS[day][1], .43, .19], [DAYS[day][2], .63, .095, 'italic Georgia, serif'], ['Dancing · Film · Baskets · Carriage', .82, .075]], '#f7ecd2', ['#a3482a', '#8a3a1c', '#2f5a7a'][day])
  const start = () => { paint(); today.set(DAYS[day][0]); try { localStorage.setItem(KEY, day) } catch { /* As above. */ } }
  // An event borrows the day, then gives it back.
  const event = { busy: false, begin(name) { this.busy = true; today.set(name) }, end() { this.busy = false; kit.view(null); today.set(DAYS[day][0]) } }

  festivals(kit); carriage(kit, event)
  // Their stands are all built into one set of meshes.
  movie(kit, event, m); auction(kit, event, m); dance(kit, event, m); scene.add(m.done('stands'))
  start()
  use({ x, z: z + 1 }, 'Change the festival', () => { day = (day + 1) % DAYS.length; start(); say('Today is the ' + DAYS[day][1] + '. The whole town is moving tables.') }, 2.6)
  let was = clock.minutes
  every(() => { const now = clock.minutes; if (now < was - 600 && !event.busy) { day = (day + 1) % DAYS.length; start() } was = now })
}
