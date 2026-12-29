// Stars Hollow: a small town round a green, always in October. plots.js is the map.
import { PLOTS, PLACES } from './plots.js'
import { today } from './day.js'
import { GAZEBO, BRIDGE } from './plots.js'

export const look = { back: 10.5, up: 3.4, aim: 3.1 }

export async function build(kit) {
  today.start()
  // Each part stands on its own, so one that is missing leaves the rest of the town whole.
  const part = async (file, name, ...rest) => {
    try { return await (await import(new URL(file, import.meta.url).href))[name](kit, ...rest) } catch (e) { console.warn('[stars hollow] ' + file, e) }
  }
  // Under the two low roofs the camera comes down, so the eaves stay out of the way.
  kit.every(() => {
    const { x, z } = kit.hero.position, under = Math.hypot(x - GAZEBO.x, z - GAZEBO.z) < 4.2 || Math.abs(x - BRIDGE.x) < BRIDGE.length / 2 + .5 && Math.abs(z - BRIDGE.z) < BRIDGE.width / 2
    look.back = under ? 9 : 10.5; look.up = under ? 2.1 : 3.4; look.aim = under ? 2.3 : 3.1
  })
  await part('./square.js', 'square')
  await part('./around.js', 'around')
  await part('./shops.js', 'shops', PLOTS)
  await part('./fun.js', 'fun')
  const town = await part('./people.js', 'people', PLACES)
  if (town?.festival) { today.changed(town.festival); town.festival(today.festival) }
  if (town?.gather) today.gather = town.gather
}
