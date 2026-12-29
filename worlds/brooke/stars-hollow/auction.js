// The basket auction. Three picnic baskets, four rivals and twenty-five acorns to spend.
import { panel, glide, doll } from './panel.js'
import { maker, board } from './make.js'
import { toll } from './square.js'

const LOTS = [
  ['a red cloth, tied twice', 'It smells of cinnamon.', 'Cinnamon apple pie', '🥧', 'Lunch comes with it. Your baker talks about ovens the whole time and it is wonderful.'],
  ['a blue cloth with a bow', 'Something inside rattles.', 'Box of old marbles', '🔮', 'No lunch at all. But you win nine games of marbles.'],
  ['a yellow cloth, a bit burnt', 'A thin line of smoke comes out.', 'Heroic toast', '🍞', 'The cook looks so happy that you eat every crumb.'],
  ['a green cloth and a twig', 'It hums when the wind blows.', 'Humming pumpkin bread', '🎶', 'It really does hum. You two eat it in tune.'],
  ['a striped cloth', 'It is much heavier than it looks.', 'Eleven sandwiches', '🥪', 'You share them with the whole square.'],
  ['a white cloth with stars', 'It is still warm.', 'Star cookies', '⭐', 'One for you, one for the cook, one for the statue.']
]
export function auction(kit, event, m) {
  const { T, scene, use, every, view, say, give, solid } = kit, X = 12, Z = -5.6, cloths = ['#b8322a', '#4b7fa3', '#e8b93c', '#5f8a4a', '#d9701f', '#f3efe4']
  const basket = (q, x, y, z, c) => { q.cyl('rope', '#b98a4c', .62, .34, x, y, z); q.put('ring', 'rope', '#a0733a', .66, .66, 1.4, x, y + .34, z, { rx: 1.57 }); q.put('ring', 'rope', '#a0733a', .6, .8, 1, x, y + .36, z); q.put('ball', 'canvas', c, .56, .26, .56, x, y + .34, z); q.box('canvas', c, .3, .22, .03, x + .1, y + .22, z + .31) }
  m.at(X, Z, 0, () => {
    m.box('teak', '#a88660', 5.2, .1, 1.2, 0, .95, 0); for (const s of [-1, 1]) for (const v of [-1, 1]) m.box('teak', '#8a6a4a', .12, .95, .12, s * 2.4, .47, v * .45)
    m.box('canvas', '#f3e6c8', 5.3, .5, .04, 0, .72, .62); for (let i = -8; i <= 8; i++) m.box('canvas', '#c9502a', .14, .5, .05, i * .31, .72, .625)
    cloths.forEach((c, i) => basket(m, -2.1 + i * .84, 1, 0, c))
    for (const s of [-1, 1]) m.box('paint', '#f3efe4', .12, 2.9, .12, s * 2.75, 1.45, -.5)
    for (let i = 0; i < 9; i++) m.put('spire', 'canvas', ['#b8322a', '#e8b93c', '#d9701f'][i % 3], .42, .4, .05, -2.4 + i * .6, 2.55 - .22 * Math.sin((i + .5) / 9 * Math.PI), -.5, { rx: Math.PI })
  })
  solid(X, Z, 5.3, 1.2)
  const sign = board(kit, 2.6, .5); sign.userData.words([['BASKET AUCTION', .54, .5]], '#5f3320', '#ffe3a8'); sign.position.set(X, 2.95, Z - .42); scene.add(sign)
  // The basket being sold hops up and down.
  const lots = cloths.map(c => { const q = maker(kit); basket(q, 0, 0, 0, c); const g = q.done('lot', { whole: true }); g.visible = false; scene.add(g); return g })
  let lot = lots[0]
  let crowd = null, run = null
  const rivals = ['A frog in a bow tie', 'The bear at the back', 'Somebody in a beret', 'A very small egg'], looks = [{ shape: 'frog', color: 'green', hat: 'bow' }, { shape: 'bear', color: 'violet' }, { shape: 'pear', color: 'coral', hat: 'beret' }, { shape: 'egg', color: 'sky' }], seats = [[-2.7, 2.4], [2.8, 2.5], [-1.4, 2.9], [1.5, 2.8]]
  function begin() {
    if (event.busy) return
    crowd ??= [...looks.map((l, i) => { const d = doll(kit, { ...l, seed: i + 3 }); d.position.set(X + seats[i][0], 0, Z + seats[i][1]); d.rotation.y = Math.PI - seats[i][0] * .15; return d }), (() => { const d = doll(kit, { shape: 'bunny', color: 'plum', hat: 'graduate', seed: 12 }); d.position.set(X - 2.1, 0, Z - 1.15); d.rotation.y = .3; return d })()]
    crowd.forEach(d => scene.add(d)); event.begin('auction')
    run = { coins: 25, n: 0, order: LOTS.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 3), won: [], p: panel(kit, { onLeave: () => finish() }), hop: [0, 0, 0, 0, 0] }
    view(glide(T, X, 3.2, Z + 8.6, X, 1.3, Z)); next()
  }
  function next() {
    if (run.n >= 3) return finish()
    const id = run.order[run.n++]; Object.assign(run, { id, price: 1, mine: false, who: 0, wait: 3.4, call: 0, over: 0, most: 5 + Math.floor(Math.random() * 11) })
    lot.visible = false; lot = lots[id]; lot.visible = true; buttons(); tell(`Basket ${run.n} of 3: ${LOTS[id][0]}. ${LOTS[id][1]}`)
  }
  const tell = text => { run.text = text; run.p.words(`${text}\n${run.over ? '' : `${run.mine ? 'You hold it' : rivals[run.who] + ' holds it'} at ${run.price}. `}You have ${run.coins} acorns.`) }
  function buttons() { run.p.buttons([[`Bid ${run.price + 1}`, () => bid(1)], [`Bid ${run.price + 4}`, () => bid(4)], ['Leave', () => finish(), 'background:#e8dcc8']]) }
  function bid(by) {
    if (!run || run.over || run.mine) return
    if (run.price + by > run.coins) return tell('You turn out your pockets. Not enough acorns.')
    run.price += by; run.mine = true; run.call = 0; run.wait = 1.5 + Math.random() * 1.2; toll([660], 0, .3, .07); tell('Your hand goes up!'); buttons()
  }
  function finish() {
    if (!run) return
    const { p, won } = run; run = null; p.close(); lot.visible = false; crowd.forEach(d => d.removeFromParent()); event.end()
    say(won.length ? `You go home with ${won.length === 1 ? 'one basket' : won.length + ' baskets'}: ${won.join(', ')}.` : 'No basket today. The frog offers you half a sandwich.')
  }
  every((dt, t) => {
    if (!run) return
    const id = run.id; lot.position.set(X - 2.1 + id * .84, 1.4 + Math.abs(Math.sin(t * 3)) * .22, Z + .1); lot.rotation.y = Math.sin(t * 1.4) * .4
    crowd.forEach((d, i) => { run.hop[i] = Math.max(0, run.hop[i] - dt * 1.6); const s = 1 + Math.sin(t * 2.6 + i) * .025; d.position.y = Math.abs(Math.sin(run.hop[i] * 6.3)) * .45; d.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); d.rotation.z = Math.sin(t * 1.7 + i * 2) * .04 })
    if ((run.wait -= dt) > 0) return
    if (run.over) { next(); return }
    if (run.mine && run.price < run.most) { run.mine = false; run.price++; run.who = (run.who + 1 + Math.floor(Math.random() * 3)) % 4; run.hop[run.who] = 1; run.call = 0; run.wait = 2.6; toll([440, 494], .1, .25, .05); buttons(); return tell(rivals[run.who] + ' bids ' + run.price + '!') }
    run.call++; run.hop[4] = .5; run.wait = 1.5
    if (run.call < 3) { toll([180], 0, .15, .1); return tell(['Going once', 'Going twice'][run.call - 1] + '...') }
    toll([150, 150], .12, .2, .16); run.over = 1; run.wait = 5
    if (run.mine) { run.coins -= run.price; const [, , name, icon, story] = LOTS[id]; run.won.push(name.toLowerCase()); give({ name, icon }); tell('Sold, to you! ' + story) } else tell('Sold! ' + rivals[run.who] + ' takes it away, dancing.')
    run.p.buttons([[run.n < 3 ? 'Next basket' : 'Done', () => { if (run) run.wait = 0 }]])
  })
  use({ x: X, z: Z + 1.9 }, 'Join the basket auction', begin, 3)
}
