// The dance-a-thon in the street: last couple on their feet wins the cup.
import { panel, glide, doll } from './panel.js'
import { board } from './make.js'
import { toll } from './square.js'

const BEAT = 60 / 138, ARROWS = ['←', '↓', '↑', '→'], TINT = ['#ff8f6b', '#7fd6c2', '#ffd65c', '#b79bff']
// A swing tune in four chords, written for this square.
const BASS = [98, 123, 147, 123, 131, 165, 196, 165, 110, 131, 165, 131, 147, 185, 220, 185]
const TUNE = [392, 0, 494, 587, 0, 494, 440, 392, 523, 0, 659, 587, 0, 523, 494, 0, 440, 0, 523, 659, 0, 523, 494, 440, 587, 0, 740, 587, 0, 494, 440, 0]

export function dance(kit, event, m) {
  const { T, scene, use, every, view, say, give, passport } = kit, X = 0, Z = 13.4, sign = board(kit, 1.5, .9)
  m.at(4.7, 9.1, -.2, () => { m.box('teak', '#8a6a4a', 1.7, 1.1, .08, 0, 1.25, 0); for (const s of [-1, 1]) m.bar('teak', '#7a5a40', [s * .7, 0, .1], [s * .7, 1.9, -.05], .1); m.cyl('brass', '#e0b040', .22, .2, 0, 1.82, 0); m.put('ball', 'brass', '#e0b040', .42, .5, .42, 0, 2.24, 0); for (const s of [-1, 1]) m.put('ring', 'brass', '#e0b040', .3, .3, .5, s * .24, 2.26, 0) })
  sign.userData.words([['DANCE-A-THON', .3, .2], ['Last couple standing', .55, .13], ['takes the cup', .74, .13]], '#7a2438', '#ffe3a8')
  sign.position.set(4.7 - Math.sin(.2) * .06, 1.25, 9.1 + .06); sign.rotation.y = -.2; scene.add(sign)

  const casts = [['bear', 'teal'], ['bunny', 'pink'], ['frog', 'green'], ['cat', 'violet'], ['egg', 'mustard'], ['pear', 'coral'], ['imp', 'cobalt'], ['plain', 'cream'], ['drop', 'sky'], ['bear', 'plum']]
  let run = null, crew = null
  const spots = [[-6.4, -.7], [-3.4, -1.7], [3.4, -1.7], [6.4, -.7], [-4.9, 1]]

  function begin() {
    if (event.busy) return
    crew ??= [{ mine: true, at: [0, .4], pair: [doll(kit, { shape: 'cat', color: 'orange', seed: 4 }), doll(kit, { shape: 'star', color: 'mustard', seed: 9 })] },
      ...spots.map((at, i) => ({ at, pair: [0, 1].map(k => doll(kit, { shape: casts[i * 2 + k][0], color: casts[i * 2 + k][1], hat: ['beret', 'bow', 'party', 'bobble', 'graduate'][(i + k) % 5], seed: i * 5 + k })) }))]
    for (const c of crew) { c.out = 0; c.lean = 0; c.pair.forEach(d => scene.add(d)) }
    event.begin('danceathon')
    const camera = glide(T, 0, 3.6, 25, 0, 1.5, 11.5)
    // Steps get closer together as the night goes on.
    const steps = []; let last = -1
    for (let b = 8; b < 92; b += b < 32 ? 2 : b < 64 ? (b % 8 === 6 ? 1 : 2) : b % 4 === 3 ? 1 : 1.5) { let k = Math.floor(Math.random() * 4); if (k === last) k = (k + 1) % 4; last = k; steps.push({ at: b * BEAT, k }) }
    const lane = document.createElement('div'); lane.style.cssText = 'position:relative;width:min(560px,92vw);height:64px;background:#2a1d18d0;border-radius:18px;overflow:hidden'
    const ring = document.createElement('div'); ring.style.cssText = 'position:absolute;left:12%;top:6px;width:52px;height:52px;margin-left:-26px;box-sizing:border-box;border:4px solid #fff6e2;border-radius:50%'
    lane.append(ring)
    const p = panel(kit, { title: 'Step when the arrow reaches the ring', arrows: true, onKey: hit, onLeave: () => finish('left') })
    p.box.insertBefore(lane, p.box.lastChild)
    p.buttons([...ARROWS.map((a, i) => [a, () => hit(i), `background:${TINT[i]};width:62px;font-size:26px;padding:6px`]), ['Sit down', () => finish('left'), 'background:#e8dcc8;padding:10px 14px']])
    for (const s of steps) { s.el = document.createElement('div'); s.el.textContent = ARROWS[s.k]; s.el.style.cssText = `position:absolute;left:0;top:10px;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:${TINT[s.k]};color:#33211a;font:800 25px/42px system-ui;text-align:center;visibility:hidden`; lane.append(s.el) }
    run = { t: -1.2, beat: -1, legs: 100, good: 0, steps, p, ring, pulse: 0, half: -1 }
    say('Everybody find a partner!')
    view((c, dt) => { camera.at.x = Math.sin((run?.t ?? 0) * .14) * 5; camera(c, dt) })
  }
  function hit(k) {
    if (!run) return
    const s = run.steps.find(s => !s.done && Math.abs(s.at - run.t) < .24)
    run.lean = [-1, 0, 0, 1][k]; run.hop = k === 2 ? 1 : k === 1 ? -.7 : .4
    if (s && s.k === k) { s.done = true; s.el.style.visibility = 'hidden'; run.good++; run.legs = Math.min(100, run.legs + 5); run.pulse = 1; run.p.words(Math.abs(s.at - run.t) < .08 ? 'Perfect!' : 'Nice step') }
    else if (s) { s.done = true; s.el.style.visibility = 'hidden'; miss('Wrong foot') } else miss('A bit early')
  }
  function miss(text) { run.legs -= 7; run.p.words(text + (run.legs < 40 ? '. Your knees are going!' : '')); if (run.legs <= 0) finish('tired') }
  function finish(how) {
    if (!run) return
    const { p, good, steps } = run; run = null; p.close(); crew.forEach(c => c.pair.forEach(d => d.removeFromParent())); event.end()
    if (how === 'won') {
      toll([523, 659, 784, 1047], .14, 1.6, .08); say(`Last couple standing! ${good} good steps of ${steps.length}.`)
      if (!passport.bag.some(b => b.name === 'Dance-a-thon cup')) setTimeout(() => give({ name: 'Dance-a-thon cup', icon: '🏆' }), 2600)
    } else say(how === 'tired' ? 'You sit down with a happy thump. Somebody brings you cocoa.' : 'You wave and step out. The band plays on.')
  }
  every((dt, time) => {
    if (!run) return
    run.t += Math.min(dt, .1)
    const t = run.t, beat = Math.floor(t / BEAT), half = Math.floor(t / BEAT * 2)
    if (half !== run.half && half >= 0) {
      run.half = half; const bar = Math.floor(half / 2)
      if (half % 2 === 0) { toll([BASS[bar % 16]], 0, .34, .16, [[1, 1], [2, .3]]); if (bar % 2) toll([5200], 0, .05, .02, [[1, 1], [1.41, 1]]) }
      const n = TUNE[half % 32]; if (n && half > 15) toll([n], 0, .3, .055, [[1, 1], [2, .45], [3, .3]])
    }
    // Everyone else gives up in turn.
    crew.forEach((c, i) => {
      if (!c.mine && !c.out && t > [0, 13, 21, 29, 35, 38.5][i]) { c.out = t; run.p.words(['', 'The first couple sits down', 'Another pair is laughing too hard', 'Three couples left', 'Just one other couple!', 'They sit down. It is you!'][i]) }
      const k = c.out ? Math.min(1, (t - c.out) * 1.6) : 0, f = t / BEAT * Math.PI, turn = c.mine ? Math.sin(t * .8) * .5 : t * .9 + i, reach = .74 + .1 * Math.sin(f)
      c.pair.forEach((d, j) => {
        const s = j ? 1 : -1, hop = Math.abs(Math.sin(f / 2 + (i % 2) * .8)) * .24 * (1 - k)
        d.position.set(X + c.at[0] + Math.cos(turn) * s * reach + (c.mine ? (run.lean ?? 0) * .35 : 0), hop + (c.mine ? Math.max(0, run.hop ?? 0) * .4 : 0) - k * .28, Z + c.at[1] - Math.sin(turn) * s * reach + k * .6)
        // Half toward each other, half toward the crowd.
        d.rotation.set(-k * .35, k ? 0 : -s * .8 + Math.sin(f / 2) * .35, Math.sin(f / 2 + j) * .16 * (1 - k) + (c.mine ? -(run.lean ?? 0) * .22 : 0))
        const q = 1 + Math.sin(f) * .07 * (1 - k); d.body.scale.set(1 / Math.sqrt(q), q * (1 - k * .12), 1 / Math.sqrt(q))
      })
    })
    run.lean = (run.lean ?? 0) * Math.exp(-dt * 5); run.hop = (run.hop ?? 0) * Math.exp(-dt * 6); run.pulse *= Math.exp(-dt * 7); run.ring.style.transform = `scale(${1 + run.pulse * .3})`; run.ring.style.background = `rgba(255,214,120,${run.pulse * .7})`
    for (const s of run.steps) {
      if (s.done) continue
      const u = 12 + (s.at - t) * 42
      if (u < 104) { s.el.style.visibility = 'visible'; s.el.style.left = u + '%' }
      if (t - s.at > .24) { s.done = true; s.el.style.visibility = 'hidden'; miss('Missed one'); if (!run) return }
    }
    if (t > 41.5) finish('won')
  })
  use({ x: 4.7, z: 10 }, 'Join the dance-a-thon', begin, 2.6)
}
