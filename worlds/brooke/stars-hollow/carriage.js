// A horse and carriage round the square. When it snows, the wheels come off and it is a sleigh.
import { panel, doll } from './panel.js'
import { maker } from './make.js'
import { toll } from './square.js'

export function carriage(kit, event) {
  const { T, scene, use, every, view, say, weather } = kit, K = 24.6, N = -29.6, S = 13.6, r = 5
  const curve = new T.CurvePath(), v = (x, z) => new T.Vector3(x, 0, z), line = (a, b) => curve.add(new T.LineCurve3(v(...a), v(...b))), bend = (a, b, c) => curve.add(new T.QuadraticBezierCurve3(v(...a), v(...b), v(...c)))
  // Half a road's width off the yellow line.
  const e = K + 1.4, w = -e, s = S + 1.4, n = N - 1.4
  line([10, s], [e - r, s]); bend([e - r, s], [e, s], [e, s - r]); line([e, s - r], [e, n + r]); bend([e, n + r], [e, n], [e - r, n]); line([e - r, n], [w + r, n]); bend([w + r, n], [w, n], [w, n + r]); line([w, n + r], [w, s - r]); bend([w, s - r], [w, s], [w + r, s]); line([w + r, s], [10, s])
  const total = curve.getLength(), at = new T.Vector3(), on = (d, out) => curve.getPointAt(((d / total) % 1 + 1) % 1, out)

  // The horse: a big soft lump with a long face. Its legs swing on their own.
  const m = maker(kit), coat = '#a8683a', dark = '#4a2f22', ball = (...a) => m.put('ball', 'paint', ...a)
  ball(coat, 1.15, 1.2, 2.1, 0, 1.55, 0); ball(coat, .95, 1.1, .9, 0, 1.75, .75); ball(coat, .62, 1.3, .7, 0, 2.3, 1.05, { rx: .5 }); ball(coat, .62, .66, .8, 0, 2.95, 1.45); ball('#d9a878', .52, .46, .62, 0, 2.76, 1.86)
  for (const q of [-1, 1]) { ball('#ffffff', .24, .27, .2, q * .2, 3.1, 1.75); ball('#17120f', .12, .15, .1, q * .2, 3.09, 1.85); ball(dark, .07, .07, .05, q * .12, 2.8, 2.17); m.put('cone', 'paint', coat, .18, .34, .14, q * .2, 3.38, 1.35, { rz: -q * .2 }) }
  for (let i = 0; i < 7; i++) ball(dark, .24, .34, .34, 0, 3.25 - i * .2, 1.2 - i * .1 - i * i * .008); ball(dark, .26, .3, .3, 0, 3.32, 1.5); for (let i = 0; i < 4; i++) ball(dark, .26 - i * .03, .5, .26, 0, 1.75 - i * .24, -1.05 - i * .07)
  m.box('canvas', '#a3352a', 1.18, .12, .3, 0, 2.06, .5, { rx: .1 }); m.put('ring', 'canvas', '#a3352a', 1.15, 1.3, 2.4, 0, 1.75, .72, { rx: -.2 }); m.put('ring', 'leaf', '#c8641f', .95, 1, 2.2, 0, 2.2, .98, { rx: -.9 }); for (let i = 0; i < 5; i++) m.put('ball', 'brass', '#e8b93c', .13, .13, .13, Math.sin(i - 2) * .55, 1.55 - Math.cos(i - 2) * .35 + .2, 1.2)
  const horse = m.done('horse', { whole: true }); scene.add(horse)
  const legs = [[-.34, .7], [.34, .7], [-.34, -.7], [.34, -.7]].map(([x, z]) => { m.put('cyl', 'paint', coat, .34, 1.1, .34, 0, -.45, 0); m.put('cyl', 'paint', dark, .38, .26, .4, 0, -.99, .02); const g = m.done('leg', { whole: true }); g.position.set(x, 1.12, z); horse.add(g); return g })

  const c = maker(kit), red = '#7a2438', gold = '#d9a441', bar = (k, col, a, b, w) => { for (const q of [-1, 1]) c.bar(k, col, [q * a[0], a[1], a[2]], [q * b[0], b[1], b[2]], w) }
  c.box('paint', red, 1.6, .5, 2.6, 0, .95, 0); c.box('paint', red, 1.7, .9, .16, 0, 1.6, -1.3, { rx: -.2 }); c.box('paint', red, 1.6, .55, .12, 0, 1.4, 1.3, { rx: .4 }); c.box('brass', gold, 1.66, .05, 2.66, 0, 1.21, 0)
  c.box('canvas', '#efe0c0', 1.4, .2, .7, 0, 1.3, -.8); c.box('canvas', '#efe0c0', 1.4, .6, .14, 0, 1.7, -1.16, { rx: -.2 }); c.box('canvas', '#3f6b52', 1.45, .1, .9, 0, 1.45, -.4, { rx: .15 }); c.box('teak', '#8a6a4a', 1.4, .14, .5, 0, 1.75, 1.05); bar('steel', '#33363a', [.6, 1.2, 1.05], [.6, 1.72, 1.05], .06)
  bar('teak', '#8a6a4a', [.62, .95, 1.3], [.66, 1.4, 3.9], .08)
  for (const q of [-1, 1]) { c.box('lamp', '#ffd08a', .18, .3, .18, q * .95, 1.6, 1.15); c.box('steel', '#2b2f33', .24, .06, .24, q * .95, 1.8, 1.15); c.pumpkin(q * .5, -1.75, .42, .72) }
  c.box('teak', '#8a6a4a', 1.4, .08, .5, 0, .7, -1.7)
  const cab = c.done('carriage', { whole: true }); scene.add(cab)
  const wheel = (x, z, d) => { c.put('ring', 'paint', '#3a2a22', d, d, d * .9, 0, 0, 0, { ry: 1.57 }); for (let i = 0; i < 5; i++) c.box('paint', gold, .06, d * .94, .06, 0, 0, 0, { rx: i * Math.PI / 5 }); c.put('cyl', 'brass', gold, .2, .2, .2, 0, 0, 0, { rz: 1.57 }); const g = c.done('wheel', { whole: true }); g.position.set(x, d / 2, z); g.scale.setScalar(1); cab.add(g); return Object.assign(g, { d }) }
  const wheels = [wheel(-.98, -.85, 1.3), wheel(.98, -.85, 1.3), wheel(-.98, 1, 1), wheel(.98, 1, 1)]
  for (const q of [-1, 1]) { c.box('brass', gold, .08, .1, 3.6, q * .8, .08, 0); for (let i = 0; i < 5; i++) c.bar('brass', gold, [q * .8, .08 + i * i * .035, 1.75 + Math.sin(i * .6) * .45], [q * .8, .08 + (i + 1) ** 2 * .035, 1.75 + Math.sin((i + 1) * .6) * .45], .09); for (const z of [-.8, .8]) c.box('brass', gold, .07, .7, .07, q * .8, .4, z) }
  const runners = c.done('runners', { whole: true }); cab.add(runners)

  const driver = doll(kit, { shape: 'bear', color: 'teal', hat: 'beret', seed: 21 }), rider = new kit.T.Group(); driver.scale.setScalar(.8); driver.position.set(0, 1.78, 1); cab.add(driver); rider.scale.setScalar(.85); rider.position.set(0, 1.3, -.65); rider.visible = false; cab.add(rider)

  let d = 0, speed = 0, run = null, step = 0
  const HITCH = 3.9, a = new T.Vector3(), b = new T.Vector3()
  const face = (g, back, front) => { on(back, a); on(front, b); g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) }
  const lay = () => { on(d + HITCH, at); horse.position.set(at.x, Math.abs(Math.sin(step)) * .06 * Math.min(1, speed), at.z); face(horse, d + HITCH - .8, d + HITCH + .8); on(d, at); cab.position.set(at.x, 0, at.z); face(cab, d - 1, d + 1.4) }
  lay()
  const SAY = [[.02, 'Hold on to your scarf.'], [.17, 'The bakery! Breathe in.'], [.36, 'All the shop windows are lit.'], [.5, 'The church bell says hello.'], [.66, 'The bookshop cat is in the window again.'], [.84, 'Here is where everybody waves.'], [.94, 'Whoa now, easy.']]
  function begin() {
    if (event.busy) return
    event.busy = true; const snow = weather.snow > .25; rider.visible = true
    // You, as you look today.
    const { shape = 'cat', color = 'orange', hat = '' } = kit.passport.look ?? {}; rider.clear(); rider.add(doll(kit, { shape, color, hat, seed: 4 }))
    const p = panel(kit, { title: snow ? 'A sleigh ride in the snow' : 'Once round the square, please', onLeave: end }); let look = 0
    p.buttons([['Look around', () => { look = (look + 1) % 3 }], ['Ring the bells', () => toll([1568, 1976, 1568, 2349], .11, .5, .04)], ['Hop off', end, 'background:#e8dcc8']])
    run = { p, from: d, line: 0 }
    const eye = new T.Vector3(), aim = new T.Vector3(), want = new T.Vector3(), to = new T.Vector3(); let first = true
    view((camera, dt) => {
      if (!run) return
      const tall = camera.aspect < 1 ? 1.35 : 1, q = [[-1.1, 3.6, -6.4, 0, 2.1, 4], [7.5, 3, 3.6, 0, 1.6, 1.6], [-7, 5.5, -1, 0, 1.6, 1.4]][look]
      cab.updateMatrixWorld(); const put = (o, x, y, z) => cab.localToWorld(o.set(x, y, z)).sub(root.setFromMatrixPosition(scene.matrixWorld))
      put(want, q[0] * tall, q[1] * tall, q[2] * tall); put(to, q[3], q[4], q[5])
      const k = first ? 1 : 1 - Math.exp(-dt * 4); first = false; eye.lerp(want, k); aim.lerp(to, k); camera.position.copy(eye); camera.lookAt(aim)
    })
  }
  const root = new T.Vector3()
  function end() {
    if (!run) return
    const near = Math.abs(d - run.from - total) < 6, p = run.p; run = null; p.close(); rider.visible = false; view(null); event.busy = false; speed = 0
    if (near) { d = 0; lay(); kit.hero.go(8.6, 11.6); say('You give the horse an apple. It bows.') } else { on(d, at); const q = Math.max(Math.abs(at.x), 1), k = Math.min(1, 21 / q); kit.hero.go(at.x * k, Math.max(-25, Math.min(9.4, at.z))); d = 0; lay(); say('You hop down. The horse knows its way back.') }
  }
  every((dt, t) => {
    const snow = weather.snow > .25; runners.visible = snow; for (const w of wheels) w.visible = !snow
    driver.rotation.z = Math.sin(t * 1.8) * .05
    if (run) {
      const left = run.from + total - d; dt = Math.min(dt, .1)
      speed += (Math.min(4.4, .5 + left * .7) - speed) * Math.min(1, dt * 1.2); d += speed * dt; const k = (d - run.from) / total
      if (run.line < SAY.length && k > SAY[run.line][0]) run.p.words(SAY[run.line++][1])
      const was = step; step += speed * dt * 1.7; if (Math.floor(step / Math.PI * 2) !== Math.floor(was / Math.PI * 2)) snow ? toll([2093 + 300 * (Math.floor(step) % 3)], 0, .25, .018) : toll([310, 250], .07, .05, .05, [[1, 1], [2.4, .5]])
      rider.rotation.z = Math.sin(step) * .03; lay(); if (left < .3) end()
    } else step = 0
    legs.forEach((g, i) => { g.rotation.x = Math.sin(step + [0, Math.PI, Math.PI, 0][i]) * .5 * Math.min(1, speed) })
    horse.rotation.x = run ? 0 : Math.max(0, Math.sin(t * .25) - .7) * .12
    for (const w of wheels) w.rotation.x = d / (w.d / 2)
  })
  kit.solid(12.2, s, 6.6, 2)
  use({ x: 10.4, z: s - 1.4 }, 'Ride the carriage', begin, 3)
}
