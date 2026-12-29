// What the townspeople look like. Drawn in cm with the feet on 0 and the face toward +z,
// like the ready characters: body is clothing, held and heldL are in the hands, loose moves
// on its own, trick shows during their own move, and act(r, u, q, t) is that move.
const { PI, sin, cos, abs, min, max } = Math, sides = [-1, 1]
const white = '#fbf5e6', cream = '#f6ead0', gold = '#eea51d', dark = '#24202a', wood = '#b9783c', brown = '#8f5428', orange = '#f0761c', red = '#dd3322', silver = '#ccd5dc', green = '#3f9a2b', moss = '#6f8a3a', plum = '#7a3563', navy = '#262f55', pink = '#f0668f', teal = '#149c94', rust = '#b5502a'
const few = k => ({ n: k.level === 2 ? 10 : 5, m: k.level === 2 ? 5 : 2 })
const m = (k, near, far = 2) => k.level === 2 ? near : far
const dome = (k, c, y, w, h) => k.pot(c, [[y - 1, 0], [y, w], [y + h * .4, w * .97], [y + h * .8, w * .62], [y + h, 0]], { deep: .84, n: m(k, 24, 8), m: m(k, 9, 4) })
const brim = (k, c, y, w) => k.set(0, y, 0, 0, 0, 0, () => k.hoop(c, w, w * .86, 2.8, { n: m(k, 26, 9), m: m(k, 6, 3) }))
// A wide brim, solid all the way in.
const disc = (k, c, y, w) => k.pot(c, [[y - 1.6, 0], [y - 2, w * .7], [y - 1.4, w], [y + 1.4, w], [y + 2, w * .7], [y + 1.6, 0]], { deep: .86, n: m(k, 26, 10), m: m(k, 7, 5) })
const vest = (k, c, low = 20, flare = 3) => k.shell(c, low, 57, 3.6, { flare, from: .4, to: 2 * PI - .4 })
const apron = (k, c) => k.shell(c, 17, 52, 4.4, { from: -1, to: 1, flare: 3 })
const scarf = (k, c) => k.shell(c, 54, 62, 6, { m: 1 })
const specs = (k, c) => { for (const s of sides) k.set(s * k.gap / 2, k.eyeY, k.front(s * k.gap / 2, k.eyeY) + 9, PI / 2, 0, 0, () => k.hoop(c, 14, 14, 1.5, { n: m(k, 20, 8), m: m(k, 6, 3) })) }
const buttons = (k, c) => k.near(() => { for (const y of [28, 38, 48]) k.ball(c, 0, y, k.front(0, y) + 4, 2.3, 2.3, 1.4, few(k)) })
const leaf = (k, c, x, y, z, s = 1, turn = 0) => k.set(x, y, z, .3, 0, turn, () => k.ball(c, 0, 0, 0, 5 * s, 7 * s, 1.6, few(k)))
const hop = (r, u, n, high) => { r.pose.position.y += abs(sin(u * PI * n)) * high }
const whirl = (r, u, n) => { r.pose.rotation.y += 2 * PI * n * u * u * (3 - 2 * u) }

export const looks = {
  // A goose. She won the election by eleven votes.
  mayor: {
    color: '#fbf5e6', scale: .8,
    beast: {
      lumps: [['ball', 0, .52, -.08, .36, .32, .46], ['pill', 0, .66, .22, 0, 1.22, .3, .15, .115], ['ball', 0, 1.3, .33, .19, .17, .2]],
      soft: .14, legs: [], eyes: [1.35, .22, .07, .15], waist: .2, shoulder: [.33, .64, -.05],
      arms(k, s) { k.set(0, 0, 0, 0, 0, s * .12, () => k.ball(k.color, s * 4, -10, -8, 6, 16, 26, { n: m(k, 14, 6), m: m(k, 8, 3) })) }
    },
    pose: [0, .1], poseL: [0, -.1],
    body(k) {
      for (const s of sides) { k.ball(orange, s * 14, 4, 10, 11, 4, 17); k.roll(orange, [[s * 14, 5, 2, 4], [s * 14, 26, 0, 4]], { m: 2 }) }
      k.set(0, 126, k.front(0, 126) - 2, PI / 2 + .1, 0, 0, () => k.pot(orange, [[-2, 0], [-2, 9], [8, 8], [19, 5.4], [22, 0]], { deep: .5, m: m(k, 8, 4) }))
      // The sash and chain of office, and a very small top hat.
      k.set(0, 84, 24, .35, 0, 0, () => k.hoop(gold, 18, 17, 3, { n: m(k, 24, 8), m: m(k, 6, 3) }))
      k.ball(gold, 0, 72, 45, 7, 7, 3, few(k)); k.near(() => k.ball(red, 0, 72, 48, 3.4, 3.4, 1.4, few(k)))
      k.set(6, 144, 33, 0, 0, -.2, () => { k.pot(dark, [[0, 0], [0, 17], [2.6, 17], [3, 10], [21, 11.4], [22, 0]], { n: m(k, 20, 8), m: m(k, 7, 4) }); k.pot(red, [[3, 10.6], [8, 11]], { n: m(k, 20, 8), m: 1 }) })
      k.ball(white, 0, 62, -52, 15, 13, 16)
    },
    act(r, u, q, t) { r.armR.rotation.z += q * (1.1 + sin(t * 22) * .5); r.armL.rotation.z -= q * (1.1 + sin(t * 22) * .5); r.torso.rotation.x += q * .3; hop(r, u, 4, .1) }
  },
  // A sheepdog who is mostly fringe, with somebody's mitten.
  waffles: {
    color: '#d9d2c6', scale: .84,
    beast: {
      lumps: [['pill', 0, .48, -.28, 0, .5, .2, .29, .3], ['ball', 0, .9, .32, .35, .31, .3], ['ball', 0, .78, .6, .17, .13, .16]],
      soft: .12, legs: [[-.16, .34, .2, , .12, '#fbf5e6'], [.16, .34, .2, , .12, '#fbf5e6'], [-.16, .34, -.34, , .125, '#6d7480'], [.16, .34, -.34, , .125, '#6d7480']], arms: null, eyes: [.94, .28, .085, .1], waist: .36,
      paint: (x, y, z) => z < -.12 ? '#6d7480' : null
    },
    body(k) {
      for (let i = 0; i < m(k, 9, 4); i++) { const x = (i / (m(k, 9, 4) - 1) - .5) * 46; k.roll(i % 3 ? white : '#6d7480', [[x * .4, 121, 26, 6], [x, 111, 52, 6.4], [x * 1.15, 96 + abs(x) * -.3, 62 - abs(x) * .5, 2.4]], { m: m(k, 5, 2) }) }
      for (const s of sides) k.roll('#6d7480', [[s * 26, 108, 28, 7], [s * 38, 96, 28, 10], [s * 38, 78, 30, 7]], { m: m(k, 7, 3), flat: .8 })
      k.ball(dark, 0, 86, k.front(0, 82) + 1, 7, 5.4, 5)
      k.set(0, 72, 74, .2, 0, .3, () => { k.ball(red, 0, -7, 0, 9, 12, 5); k.ball(red, 9, -4, 0, 4, 6, 4, few(k)); k.ball(white, 0, 4, 0, 9, 4, 6, few(k)) })
    },
    pin: [0, 60, -54], loose(k) { k.ball('#6d7480', 0, 4, -6, 11, 12, 12) },
    idle(r, t) { r.loose.rotation.z = sin(t * 13) * .5 },
    act(r, u, q, t) { r.pose.rotation.x += q * .16; r.torso.rotation.z += sin(t * 16) * .14 * q; whirl(r, u, 1); hop(r, u, 4, .12) }
  },
  fitch: {
    color: '#5f7fb8', clay: { shape: 'noodle', mouth: 'smile' }, arms: [dark, '#5f7fb8'], legs: [dark, brown], pose: [-.9, .35],
    body(k) {
      k.shell(dark, 84, 116, 3.4, { flare: 6 }); k.shell(gold, 110, 116, 5, { m: 1 })
      k.pot(dark, [[157, 0], [157, 27], [160, 27], [161, 18], [190, 20], [191, 0]], { n: m(k, 22, 8), m: m(k, 8, 5) }); k.pot(gold, [[162, 18.8], [168, 19.2]], { n: m(k, 22, 8), m: 1 })
    },
    held(k) { k.roll(wood, [[0, -52, 0, 2.2], [0, 70, 0, 2]], { m: 2 }); k.roll(silver, [[0, 70, 0, 2], [8, 78, 0, 1.8], [4, 85, 0, 1.4]], { m: m(k, 6, 2) }); k.ball(gold, 0, 80, 0, 5, 7, 5); k.ball('#ffe98a', 0, 88, 0, 2.6, 5, 2.6, few(k)) },
    act(r, u, q, t) { r.armR.rotation.x -= q * .7; r.pose.position.y += q * .12; r.torso.rotation.z += sin(t * 5) * .1 * q }
  },
  sunny: {
    color: '#e77fa0', clay: { shape: 'pear', mouth: 'smile' }, arms: [teal, '#e77fa0'], legs: [plum, plum], pose: [-1.1, -.1], poseL: [-1.1, .1],
    body(k) {
      const bands = [red, gold, teal, cream, plum]
      for (let i = 0; i < 3; i++) k.shell((u, v) => bands[Math.floor(u * 15) % 5], 54 + i * 7, 62 + i * 7, 8 - i, { m: 1 })
      // The end she has not finished drags behind her.
      const n = m(k, 16, 6); k.grid(n, 1, (u, v) => [(v - .5) * 17 + sin(u * 7) * 9, max(2, 62 * (1 - u * 3)), -34 - u * 92], u => bands[Math.floor(u * 9.9) % 5]); k.grid(n, 1, (u, v) => [(.5 - v) * 17 + sin(u * 7) * 9, max(1, 62 * (1 - u * 3) - 1.5), -35 - u * 92], u => bands[Math.floor(u * 9.9) % 5])
      k.ball('#f6ead0', 0, 128, -8, 17, 15, 15); for (const s of sides) k.roll(wood, [[s * -20, 122, -6, 1.6], [s * 20, 140, -6, 1.6]], { m: 1 })
    },
    held(k) { k.roll(wood, [[0, -4, 0, 1.6], [-6, 26, 4, 1.2]], { m: 1 }); k.ball(wood, 0, -5, 0, 3, 3, 3, few(k)) },
    heldL(k) { k.roll(wood, [[0, -4, 0, 1.6], [6, 26, 4, 1.2]], { m: 1 }); k.ball(wood, 0, -5, 0, 3, 3, 3, few(k)) },
    idle(r, t) { r.armR.rotation.x += sin(t * 8) * .12; r.armL.rotation.x -= sin(t * 8) * .12 },
    act(r, u, q, t) { r.armR.rotation.x += sin(t * 26) * .4 * q; r.armL.rotation.x -= sin(t * 26) * .4 * q; r.torso.rotation.z += sin(t * 13) * .1 * q }
  },
  gus: {
    color: '#c7b27a', clay: { shape: 'dumpling', mouth: 'open' }, arms: [red, '#c7b27a'], legs: [navy, dark], pose: [-.8, .45],
    body(k) {
      k.shell((u, v) => (Math.floor(u * 14) + Math.floor(v * 4)) % 2 ? red : '#7d1f1f', 16, 46, 3.2, { m: m(k, 5, 3) })
      dome(k, moss, 88, 22, 15); k.set(0, 90, 0, 0, 0, 0, () => k.hoop(moss, 23, 20, 4, { n: m(k, 22, 8), m: m(k, 6, 3) }))
      k.near(() => k.ball(white, 0, 45, k.front(0, 45) + 2, 17, 5, 3))
    },
    held(k) { k.roll(wood, [[0, -30, 0, 2.2], [0, 64, 0, 2]], { m: 1 }); k.roll(silver, [[-19, 66, 0, 2], [19, 66, 0, 2]], { m: 2 }); for (let i = 0; i < m(k, 7, 4); i++) { const x = (i / (m(k, 7, 4) - 1) - .5) * 36; k.roll(silver, [[x, 66, 0, 1.4], [x * 1.15, 80, 5, 1.1]], { m: 1 }) } leaf(k, orange, 5, 74, 5, .9, .5) },
    act(r, u, q, t) { r.armR.rotation.x += sin(t * 9) * .6 * q; r.torso.rotation.y += sin(t * 4.5) * .3 * q; r.torso.rotation.x += q * .14 }
  },
  // His niece, who is dressed as a pile of leaves.
  nell: {
    color: '#f0a08a', scale: .66, clay: { shape: 'plain', mouth: 'teeth' }, arms: [rust, '#f0a08a'], legs: [moss, red], pose: [0, .7], poseL: [0, -.7],
    body(k) {
      const tones = [orange, gold, red, rust, moss]
      k.shell(rust, 16, 58, 6, { flare: 6 })
      for (let i = 0; i < m(k, 44, 12); i++) { const a = i * 2.4, y = 18 + i * 37 % 40, r = k.out(a, max(24, y)) + 9; k.set(0, y, 0, 0, a, 0, () => leaf(k, tones[i % 5], 0, 0, r, m(k, 1.2, 2), i * 1.7)) }
      for (let i = 0; i < m(k, 9, 4); i++) { const a = i * 2.4; leaf(k, tones[(i + 2) % 5], sin(a) * 16, 122, cos(a) * 14, 1.5, i * .9) }
    },
    trick(k) { for (let i = 0; i < 16; i++) { const a = i * 2.4; leaf(k, [orange, gold, red][i % 3], sin(a) * (30 + i * 3), 30 + i * 23 % 90, cos(a) * (30 + i * 3), 1.1, a) } },
    act(r, u, q, t) { r.pose.position.y += sin(u * PI) * .9; r.armR.rotation.z += q * 1.4; r.armL.rotation.z -= q * 1.4; r.trick.scale.setScalar(.5 + u); r.trick.rotation.y = u * 2; r.trick.position.y = sin(u * PI) * .4 }
  },
  // The people of the show, as clay fan versions. Each one is known by what they wear and hold.
  // Lorelai: a long red coat, big curls and a very big coffee.
  lorelai: {
    color: '#6fb6e8', clay: { shape: 'pear', mouth: 'open' }, arms: ['#c9283c', '#6fb6e8'], legs: ['#33406e', dark], pose: [-1.25, .15],
    body(k) { k.shell('#c9283c', 12, 60, 3.8, { flare: 9, skirt: 28 }); buttons(k, gold); scarf(k, '#f7c6d8'); curls(k, '#4a2a1c', 1) },
    held(k) { cup(k, white, 1.35) }, heldL(k) { k.ball(pink, 0, 0, 3, 11, 9, 5); k.set(0, 10, 3, 0, 0, 0, () => k.hoop(gold, 8, 8, 1.3, { n: m(k, 14, 6), m: m(k, 5, 3) })) },
    act(r, u, q, t) { r.armR.rotation.x -= q * (.7 + sin(t * 14) * .25); r.armL.rotation.z -= q * (1.2 + sin(t * 11) * .5); r.torso.rotation.y += sin(t * 9) * .3 * q; hop(r, u, 4, .1) }
  },
  // Rory: a school skirt, a hairband and a stack of books.
  rory: {
    color: '#a9d8f2', scale: .9, clay: { shape: 'egg', mouth: 'smile' }, arms: [navy, '#a9d8f2'], legs: [white, dark], pose: [-1.15, .2], poseL: [-.5, -.3],
    body(k) { k.shell(plaid('#2c4a86', '#5f86c4', cream), 14, 38, 4.4, { flare: 8, skirt: 28, m: m(k, 6, 3) }); k.shell(navy, 34, 60, 3.4); buttons(k, gold); long(k, '#7a4a2a'); k.set(0, 122, 0, .1, 0, 0, () => k.hoop(red, 29, 26, 2.6, { n: m(k, 22, 8), m: m(k, 5, 3) })) },
    held(k) { k.prop('book', 0, 2, 4, 1.1, -.2) },
    heldL(k) { for (const [i, c] of [teal, gold, plum].entries()) k.set(i, -8 + i * 6, 4, 0, i * .2, 0, () => k.pot(c, [[0, 0], [0, 14], [5, 14], [5, 0]], { n: 4, m: 3, deep: .7 })) },
    act(r, u, q, t) { r.armR.rotation.x -= q * .4; r.torso.rotation.x -= q * .16; r.armL.rotation.z -= q * (.6 + sin(t * 12) * .2); hop(r, u, 3, .12) }
  },
  // Luke: a plaid shirt, a blue cap on backward and a coffee pot.
  luke: {
    color: '#c99a6a', clay: { shape: 'block', mouth: 'smile' }, arms: ['#3f6a4a', '#c99a6a'], legs: ['#4a5f86', brown], pose: [-1, .1],
    body(k) {
      k.shell(plaid('#3f6a4a', '#264632', '#c8b25a'), 20, 62, 3.6, { from: .3, to: 2 * PI - .3, flare: 3, m: m(k, 8, 4) })
      const y = k.top(0, 0) - 9; k.set(0, y, 0, -.08, 0, 0, () => { dome(k, '#2f57b0', 0, 46, 21); k.ball('#24468f', 0, 1, -44, 26, 2.6, 17); k.near(() => k.ball(white, 0, 21, 0, 4, 2.4, 4, few(k))) })
      k.near(() => { for (let i = 0; i < 14; i++) k.ball('#5a3d28', (i - 6.5) * 3.6, 44 + abs(i - 6.5) * 1.6, k.front((i - 6.5) * 3.6, 46) + 1, 1.3, 1.3, .8, { n: 5, m: 3 }) })
    },
    held(k) { k.pot('#4a2a18', [[-13, 0], [-13, 12], [-2, 14], [-1, 0]], { n: m(k, 18, 8), m: 4 }); k.pot(silver, [[-2, 14], [6, 11], [13, 8], [14, 0]], { n: m(k, 18, 8), m: 4 }); k.roll(dark, [[12, 9, 0, 2.2], [23, 5, 0, 2.2], [22, -8, 0, 2.2], [13, -9, 0, 2.2]], { m: m(k, 8, 3) }) },
    act(r, u, q, t) { r.armR.rotation.x -= q * .5; r.armR.rotation.z -= q * .6; r.torso.rotation.y += sin(t * 5) * .22 * q; r.armL.rotation.z -= q * .9 }
  },
  // Sookie: a cook's hat, two red braids and a pan with a small fire in it.
  sookie: {
    color: '#f7b28f', clay: { shape: 'dumpling', mouth: 'open' }, arms: [white, '#f7b28f'], legs: ['#e88b9a', white], pose: [-1.15, .4],
    body(k) {
      k.shell(white, 16, 48, 3.4, { flare: 4 }); k.near(() => { for (const s of sides) for (const y of [24, 32, 40]) k.ball(red, s * 8, y, k.front(s * 8, y) + 4, 2.2, 2.2, 1.4, few(k)) })
      k.pot(white, [[88, 0], [88, 19], [102, 19], [106, 27], [118, 29], [126, 18], [127, 0]], { n: m(k, 20, 8), m: m(k, 10, 6) })
      for (const s of sides) for (let i = 0; i < m(k, 4, 2); i++) k.ball('#d9622b', s * (24 + i * 4), 86 - i * m(k, 9, 16), 6 + i * 2, 6.4, 6.4, 6.4, few(k))
    },
    held(k) { k.pot(dark, [[0, 0], [0, 15], [6, 18], [7, 16], [3, 0]], { n: m(k, 18, 8), m: 4, z: 14 }); k.roll(dark, [[0, 4, 0, 2.2], [0, 2, -16, 2.2]], { m: 1 }); for (const [x, h, c] of [[-5, 13, orange], [4, 18, red], [0, 10, gold]]) k.ball(c, x, 5 + h / 2, 14, 4.6, h * .6, 4.6, few(k)) },
    act(r, u, q, t) { r.armR.rotation.x -= q * (.5 + sin(t * 18) * .3); r.armL.rotation.z -= q * (1.5 + sin(t * 20) * .5); hop(r, u, 6, .1) }
  },
  // Jackson: a cap, dungarees and a squash called Leonard.
  jackson: {
    color: '#b5c46a', clay: { shape: 'drop', mouth: 'smile' }, arms: ['#c9583a', '#b5c46a'], legs: ['#4f6f9e', brown], pose: [-1.2, .1], poseL: [-1.2, -.1],
    body(k) {
      k.shell('#c9583a', 36, 58, 3); k.shell('#4f6f9e', 16, 40, 4.4, { flare: 3 }); k.shell('#4f6f9e', 38, 54, 5, { from: -.55, to: .55 })
      k.near(() => { for (const s of sides) k.ball(gold, s * 13, 51, k.front(13, 51) + 6, 2.8, 2.8, 1.4, few(k)) }); k.set(0, 108, 0, -.1, 0, 0, () => { dome(k, moss, 0, 28, 17); k.ball(moss, 0, 1, 27, 17, 2, 13) })
    },
    held(k) { k.set(-6, 6, 6, 0, 0, -.5, () => { k.ball('#e8b84a', 0, -4, 0, 12, 14, 12); k.roll('#e8b84a', [[0, 4, 0, 9], [2, 20, 0, 6.6], [9, 28, 0, 5]], { m: m(k, 7, 3) }); k.roll(green, [[9, 28, 0, 3], [14, 33, 0, 2]], { m: 1 }); k.near(() => { for (const s of sides) k.ball(dark, s * 4, 0, 11.6, 1.6, 2, 1, { n: 6, m: 3 }) }) }) },
    act(r, u, q, t) { r.armR.rotation.z += sin(t * 5) * .3 * q; r.armL.rotation.z += sin(t * 5) * .3 * q; r.torso.rotation.z += sin(t * 5) * .2 * q; r.torso.rotation.x += q * .12 }
  },
  // Miss Patty: a purple gown, a feather and a fan.
  patty: {
    color: '#e58ac0', clay: { shape: 'pear', mouth: 'open' }, arms: [plum, '#e58ac0'], legs: [plum, gold], pose: [-1.1, .5],
    body(k) {
      k.shell(plum, 8, 58, 4.2, { flare: 15, skirt: 30 }); k.shell('#e0a93a', 50, 66, 8, { flare: 8, m: 2 })
      k.near(() => { for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, r = k.out(a, 50) + 13; k.roll(gold, [[sin(a) * r, 51, cos(a) * r, 1], [sin(a) * (r + 2), 42, cos(a) * (r + 2), .8]], { m: 1, n: 4 }) } })
      k.ball(dark, 0, 128, -6, 27, 14, 23); k.ball(dark, 0, 144, -8, 14, 12, 13); k.roll(red, [[18, 134, 6, 2], [28, 158, 0, 5], [40, 168, -8, 1.6]], { m: m(k, 7, 3) }); k.near(() => { for (const s of sides) k.ball(gold, s * 27, 92, 8, 3, 5, 3, few(k)) })
    },
    held(k) { for (let i = 0; i < m(k, 9, 5); i++) { const a = (i / (m(k, 9, 5) - 1) - .5) * 2.1; k.set(0, 0, 2, 0, 0, a, () => k.ball(i % 2 ? red : gold, 0, 17, 0, 5.4, 15, 1.4, few(k))) } },
    act(r, u, q, t) { r.armR.rotation.z += sin(t * 18) * .4 * q; r.armL.rotation.z -= q * 1.5; r.torso.rotation.z += sin(t * 5) * .24 * q; whirl(r, u, 1) }
  },
  // Babette: small, yellow curls, a flowery coat and a garden gnome.
  babette: {
    color: '#f7a8b8', scale: .74, clay: { shape: 'ball', mouth: 'teeth' }, arms: ['#4fb8a8', '#f7a8b8'], legs: ['#4fb8a8', pink], pose: [-1.1, .3],
    body(k) {
      k.shell('#4fb8a8', 16, 54, 3.6, { flare: 6 }); k.near(() => { for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 22 + i * 17 % 28, r = k.out(a, max(24, y)) + 4.6; k.ball([pink, gold, white][i % 3], sin(a) * r, y, cos(a) * r, 4, 4, 4, few(k)) } })
      for (let i = 0; i < m(k, 16, 7); i++) { const a = i / m(k, 16, 7) * 2 * PI, up = i % 2; if (cos(a) > .5 && !up) continue; k.ball('#f7d860', sin(a) * (up ? 24 : 38), up ? 122 : 108, cos(a) * (up ? 20 : 33) - 4, 12, 11, 12, { n: m(k, 11, 5), m: m(k, 6, 3) }) }
    },
    held(k) { k.pot('#3f6da3', [[-8, 0], [-8, 9], [8, 6], [9, 0]], { n: m(k, 14, 7), m: 4 }); k.ball('#f0b48f', 0, 12, 0, 6, 6, 6, few(k)); k.ball(white, 0, 7, 4, 5.4, 7, 4, few(k)); k.pot(red, [[15, 0], [15, 7.4], [32, 0]], { n: m(k, 14, 7), m: 2 }) },
    act(r, u, q, t) { r.armL.rotation.z -= q * (1.7 + sin(t * 18) * .5); r.armR.rotation.z += q * .5; hop(r, u, 7, .13) }
  },
  // Kirk: a neat shirt and tie, a badge for every job, and a board that says he is open.
  kirk: {
    color: '#e6d27a', clay: { shape: 'noodle', mouth: 'smile' }, arms: ['#e8eef2', '#e6d27a'], legs: ['#8a7a5a', dark], pose: [-.6, .1], poseL: [0, -.12],
    body(k) {
      k.shell('#e8eef2', 82, 118, 3); k.near(() => { k.roll(red, [[0, 114, k.front(0, 114) + 3, 2.6], [0, 94, k.front(0, 94) + 4, 4]], { m: 2, flat: .4 }); for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1 : -1) * 11, y = 90 + Math.floor(i / 2) * 9; k.ball([gold, teal, orange, pink, green, plum][i], x, y, k.front(x, y) + 4, 3.6, 3.6, 1.4, few(k)) } })
      // Three jobs, three hats.
      k.set(0, 156, 0, 0, 0, .05, () => { dome(k, '#e0a030', 0, 26, 13); k.ball('#e0a030', 0, 1, 22, 15, 2, 12) }); k.set(1, 169, 0, 0, 0, -.1, () => { dome(k, '#3f6da3', 0, 21, 11); disc(k, '#3f6da3', 1, 28) }); k.set(-1, 181, 0, 0, 0, .14, () => dome(k, red, 0, 15, 12))
    },
    held(k) { k.roll(wood, [[0, -34, 0, 2], [0, 40, 0, 2]], { m: 1 }); k.set(0, 54, 0, 0, PI / 4, 0, () => k.pot(cream, [[-15, 0], [-15, 22], [15, 22], [15, 0]], { n: 4, m: 3, deep: .16 })); k.near(() => { for (const [y, w] of [[62, 10], [54, 7], [46, 9]]) k.roll(dark, [[-w, y, 4, 1.3], [w, y, 4, 1.3]], { m: 1, n: 5 }) }) },
    act(r, u, q, t) { r.armR.rotation.x -= q * .5; r.armR.rotation.z += sin(t * 16) * .24 * q; r.torso.rotation.y += sin(t * 8) * .5 * q; r.legs.forEach((l, i) => l.rotation.x = sin(t * 16 + i * PI) * .4 * q) }
  },
  // Taylor: a cardigan, a white beard and a list.
  taylor: {
    color: '#e8b49a', clay: { shape: 'egg', mouth: 'smile' }, arms: ['#7a8f4a', '#e8b49a'], legs: ['#6b5a45', dark], pose: [-1.2, .4],
    body(k) {
      k.shell(cream, 20, 60, 2.4); vest(k, '#7a8f4a'); k.near(() => { for (const s of sides) k.ball(red, s * 6, 56, k.front(6, 56) + 5, 5.4, 3.6, 2.4, few(k)) }); specs(k, silver)
      const n = m(k, 11, 5); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.6, x = sin(a) * 30, y = 62 + (1 - cos(a)) * 26; k.ball(white, x, y, k.front(x, y) + 1, 8, 8, 6, few(k)) }
      for (const s of sides) k.ball(white, s * 9, 76, k.front(9, 76) + 3, 10, 4, 4, few(k)); for (const s of sides) k.ball(white, s * 34, 112, -4, 12, 13, 16, few(k))
    },
    held(k) { k.set(0, 8, 4, -.2, PI / 4, 0, () => { k.pot(wood, [[-15, 0], [-15, 16], [17, 16], [17, 0]], { n: 4, m: 3, deep: .14 }) }); k.near(() => { k.ball(white, 0, 8, 6.4, 9, 12, 1); k.ball(silver, 0, 24, 5, 5, 2.4, 2.4, few(k)) }) },
    heldL(k) { k.roll(gold, [[0, -4, 0, 1.6], [0, 18, 0, 1.4]], { m: 1 }); k.ball(pink, 0, -6, 0, 2.4, 2.4, 2.4, few(k)) },
    act(r, u, q, t) { r.armL.rotation.x -= q * 1.5; r.armL.rotation.z += sin(t * 15) * .3 * q; r.torso.rotation.x += q * .1; hop(r, u, 5, .06) }
  },
  // Lane: a band shirt, glasses, headphones and two sticks.
  lane: {
    color: '#c5a3f0', scale: .92, clay: { shape: 'plain', mouth: 'open' }, arms: [dark, '#c5a3f0'], legs: ['#8c2f4a', white], pose: [-1.1, .1], poseL: [-1.1, -.1],
    body(k) { k.shell(dark, 18, 57, 3.4, { flare: 2 }); k.near(() => { const z = k.front(0, 42) + 5; for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; k.set(sin(a) * 6, 42 + cos(a) * 6, z, 0, 0, -a, () => k.ball(gold, 0, 0, 0, 3, 5.4, 1.2, few(k))) } }); specs(k, red); long(k, '#1d1a24'); k.prop('headphones', 0, 120, 0, 1.15) },
    held: stick, heldL: stick,
    idle(r, t) { r.armR.rotation.x += max(0, sin(t * 6)) * .2; r.armL.rotation.x += max(0, -sin(t * 6)) * .2 },
    act(r, u, q, t) { r.armR.rotation.x += sin(t * 24) * .55 * q; r.armL.rotation.x -= sin(t * 24) * .55 * q; r.torso.rotation.x += abs(sin(t * 12)) * .2 * q; r.torso.rotation.z += sin(t * 6) * .12 * q }
  },
  // Mrs. Kim: a grey bun, a long plain dress and a feather duster.
  mrskim: {
    color: '#d8c0a0', scale: .86, clay: { shape: 'block', mouth: 'smile' }, arms: ['#4a4f63', '#d8c0a0'], legs: ['#4a4f63', dark], pose: [-.9, .3],
    body(k) { k.shell('#4a4f63', 10, 62, 3.6, { flare: 6, skirt: 26 }); k.shell(white, 57, 65, 5, { m: 1 }); buttons(k, silver); const y = k.top(0, 0); k.ball('#3a3640', 0, y - 6, -5, 48, 15, 38); k.ball('#3a3640', 0, y + 13, -8, 15, 13, 14); k.roll(gold, [[-20, y + 8, -8, 1.4], [20, y + 18, -8, 1.4]], { m: 1 }) },
    held(k) { k.roll(wood, [[0, -14, 0, 2], [0, 14, 0, 2]], { m: 1 }); for (let i = 0; i < m(k, 10, 5); i++) { const a = i * 2.4; k.ball(i % 2 ? '#e9dcc4' : '#c9b48f', sin(a) * 5, 18 + i * m(k, 1.9, 3.8), cos(a) * 5, 6, 6, 6, few(k)) } },
    act(r, u, q, t) { r.armR.rotation.x += sin(t * 22) * .4 * q; r.armR.rotation.z += sin(t * 11) * .4 * q; r.torso.rotation.y += sin(t * 5) * .3 * q }
  },
  // Michel: a very good suit, a silk square and a small plate of blueberries.
  michel: {
    color: '#7a4a35', clay: { shape: 'longneck', mouth: 'smile' }, arms: ['#3d3560', '#7a4a35'], legs: ['#3d3560', dark], pose: [-1.3, .1], poseL: [-.3, -.6],
    body(k) { k.shell(white, 40, 64, 2.4); k.shell('#3d3560', 18, 62, 3.6, { from: .28, to: 2 * PI - .28, flare: 3 }); k.near(() => { k.roll('#e0679a', [[0, 62, k.front(0, 60) + 3, 3], [0, 40, k.front(0, 40) + 4, 4.6]], { m: 2, flat: .4 }); k.ball('#e0679a', 20, 54, k.front(20, 54) + 5, 5, 4, 2, few(k)) }); k.ball(dark, 5, 151, 0, 25, 7, 22) },
    held(k) { k.pot(white, [[2, 0], [2, 13], [5, 17], [5.6, 15], [4, 0]], { n: m(k, 18, 8), m: 4 }); for (let i = 0; i < m(k, 9, 4); i++) { const a = i * 2.4; k.ball('#3f4fae', sin(a) * i, 7, cos(a) * i, 2.8, 2.8, 2.8, few(k)) } },
    act(r, u, q, t) { r.torso.rotation.y += q * .8; r.torso.rotation.x -= q * .14; r.armL.rotation.z -= q * (1 + sin(t * 7) * .25) }
  },
  // The troubadour: a guitar as big as his front, and a brown hat.
  troubadour: {
    color: '#8fb3a0', clay: { shape: 'plain', mouth: 'smile', extra: 'fuzz' }, arms: ['#8a5a3a', '#8fb3a0'], legs: ['#54607a', brown], pose: [-.9, -.3], poseL: [-1.2, -.5],
    body(k) { vest(k, '#8a5a3a'); k.set(0, 112, 0, -.06, 0, .08, () => { dome(k, '#6d4a30', 4, 34, 18); disc(k, '#6d4a30', 4, 48); brim(k, red, 8, 34) }) },
    pin: [0, 44, 46], loose(k) {
      k.set(0, 0, 0, 0, 0, -1.15, () => { k.ball('#c8803a', 0, -10, 0, 19, 17, 6); k.ball('#c8803a', 0, 10, 0, 14, 13, 6); k.ball(dark, 0, 2, 5.4, 6, 6, 1.4, few(k)); k.roll('#5a3520', [[0, 18, 2, 2.8], [0, 58, 2, 2.6]], { m: 1 }); k.ball('#5a3520', 0, 62, 2, 5, 7, 2.4, few(k)); k.near(() => { for (const x of [-1.5, 0, 1.5]) k.roll(silver, [[x, -14, 7, .4], [x, 58, 5.4, .4]], { m: 1, n: 4 }) }) })
    },
    idle(r, t) { r.armR.rotation.x += sin(t * 7) * .12 },
    act(r, u, q, t) { r.armR.rotation.x += sin(t * 20) * .3 * q; r.torso.rotation.z += sin(t * 5) * .2 * q; r.torso.rotation.x -= q * .14; hop(r, u, 4, .07) }
  },
  // Dean: very tall, floppy hair, a shop apron and a full paper bag.
  dean: {
    color: '#8aa8e0', scale: 1.08, clay: { shape: 'noodle', mouth: 'smile' }, arms: ['#a8463a', '#8aa8e0'], legs: ['#3f527a', brown], pose: [-1.2, .1],
    body(k) { k.shell('#a8463a', 84, 118, 3); k.shell(green, 66, 110, 5, { from: -1, to: 1, flare: 3 }); mop(k, '#5a3a24', 160, 24) },
    held(k) { k.pot('#c79a62', [[-16, 0], [-16, 13], [16, 14], [16, 12], [6, 0]], { n: 4, m: 4 }); k.roll('#e3b06a', [[-4, 8, 0, 3.6], [-9, 34, 0, 3]], { m: 2 }); k.ball(green, 6, 20, 2, 7, 8, 6, few(k)); k.ball(red, 0, 18, 7, 5, 5, 5, few(k)) },
    act(r, u, q, t) { r.armL.rotation.z -= q * (2 + sin(t * 12) * .4); r.torso.rotation.z += sin(t * 6) * .1 * q; hop(r, u, 2, .1) }
  },
  // Jess: a dark jacket, hair that stands up, and a folded paperback.
  jess: {
    color: '#9fb08a', clay: { shape: 'egg', mouth: 'smile' }, arms: ['#2e2a35', '#9fb08a'], legs: ['#3a4a6a', dark], pose: [-1.05, .15], poseL: [.1, -.15],
    body(k) { k.shell('#d8d4cc', 20, 58, 2.2); k.shell('#2e2a35', 22, 61, 4, { from: .45, to: 2 * PI - .45 }); mop(k, '#231c1a', 126, 28, true) },
    held(k) { k.set(0, 4, 3, -.2, PI / 4, 0, () => k.pot('#e2c98a', [[-10, 0], [-10, 11], [12, 11], [12, 0]], { n: 4, m: 3, deep: .3 })); k.near(() => k.ball(red, 0, 7, 7, 5, 5, 1, few(k))) },
    act(r, u, q, t) { r.torso.rotation.x -= q * .18; r.torso.rotation.y += q * .5; r.armR.rotation.x -= q * .5; r.armL.rotation.z -= q * .5 }
  },
  // Emily: a pink suit, pearls, hair that does not move and a small hard handbag.
  emily: {
    color: '#f3cdb8', scale: .95, clay: { shape: 'pear', mouth: 'smile' }, arms: ['#d86a8f', '#f3cdb8'], legs: ['#f3cdb8', '#8a2f4f'], pose: [-.8, .2], poseL: [-1, -.3],
    body(k) { k.shell('#d86a8f', 14, 40, 4, { flare: 5, skirt: 28 }); k.shell('#d86a8f', 36, 60, 4.4, { flare: 3 }); buttons(k, gold); for (let i = 0; i < m(k, 13, 6); i++) { const a = (i / (m(k, 13, 6) - 1) - .5) * 2.8, r = k.out(a, 62) + 4; k.ball(white, sin(a) * r, 60 + (1 - cos(a)) * 6, cos(a) * r, 3, 3, 3, few(k)) } k.ball('#a8623a', 0, 126, -5, 33, 15, 27); for (const s of sides) k.ball('#a8623a', s * 27, 108, -5, 9, 17, 17, few(k)) },
    held(k) { k.ball('#8a2f4f', 0, -10, 2, 14, 10, 6); k.set(0, 0, 2, 0, 0, 0, () => k.hoop('#8a2f4f', 9, 11, 1.4, { n: m(k, 16, 7), m: m(k, 5, 3) })); k.near(() => k.ball(gold, 0, -4, 8, 2.6, 2.6, 1.6, few(k))) },
    act(r, u, q, t) { r.armL.rotation.z -= q * (.7 + sin(t * 16) * .15); r.torso.rotation.y += sin(t * 6) * .4 * q; r.torso.rotation.x -= q * .1 }
  },
  // Richard: a dark suit, a bow tie and the newspaper.
  richard: {
    color: '#d9b48f', scale: 1.06, clay: { shape: 'pear', mouth: 'smile' }, arms: ['#39415c', '#d9b48f'], legs: ['#39415c', dark], pose: [-1.25, 0], poseL: [-.2, -.2],
    body(k) { k.shell(white, 36, 62, 2.4); k.shell('#39415c', 18, 61, 4, { from: .34, to: 2 * PI - .34, flare: 3 }); for (const s of sides) k.ball(red, s * 7, 64, k.front(7, 64) + 4, 7, 5, 3, few(k)); specs(k, gold); for (const s of sides) k.ball('#b9b4ae', s * 27, 106, -4, 8, 13, 16, few(k)); k.ball('#b9b4ae', 0, 126, -7, 24, 8, 20) },
    held(k) { k.set(0, 8, 5, -.15, 0, 0, () => { for (const s of sides) k.set(s * 10, 0, 0, 0, s * .3, 0, () => k.set(0, 0, 0, 0, PI / 4, 0, () => k.pot('#eeeade', [[-16, 0], [-16, 14], [16, 14], [16, 0]], { n: 4, m: 3, deep: .12 }))) }) },
    act(r, u, q, t) { r.armR.rotation.x += q * .5; r.torso.scale.multiplyScalar(1 + abs(sin(t * 9)) * .04 * q); r.torso.rotation.x -= q * .14; r.armL.rotation.z -= q * .9 }
  },
  // Paul Anka, a shaggy dog with a great many worries.
  paulanka: {
    color: '#e8dcc4', scale: .7,
    beast: {
      lumps: [['pill', 0, .46, -.28, 0, .48, .2, .25, .26], ['ball', 0, .88, .32, .29, .28, .26], ['pill', 0, .8, .5, 0, .77, .7, .13, .1]],
      soft: .12, legs: [[-.14, .32, .2, , .1, '#fbf5e6'], [.14, .32, .2, , .1, '#fbf5e6'], [-.14, .32, -.34, , .1, '#8f8478'], [.14, .32, -.34, , .1, '#8f8478']], arms: null, eyes: [.97, .27, .1, .1], waist: .34,
      paint: (x, y, z) => z < -.1 || y > 1.04 ? '#8f8478' : null
    },
    body(k) {
      for (const s of sides) k.roll('#8f8478', [[s * 20, 108, 28, 7], [s * 34, 112, 26, 9], [s * 44, 96, 28, 5]], { m: m(k, 7, 3), flat: .7 })
      k.ball(dark, 0, 82, k.front(0, 80) + 1, 6, 5, 5); k.set(0, 66, 26, .5, 0, 0, () => k.hoop('#3f6da3', 25, 23, 3, { n: m(k, 20, 8), m: m(k, 5, 3) }))
      k.near(() => { for (const s of sides) k.roll('#6b6157', [[s * 7, 114, k.front(7, 108), 1.8], [s * 19, 108, k.front(18, 104), 1.8]], { m: 1 }) })
    },
    pin: [0, 58, -52], loose(k) { k.roll('#8f8478', [[0, 0, 0, 5], [0, 10, -14, 7], [0, 26, -18, 3]], { m: m(k, 7, 3) }) },
    idle(r, t) { r.loose.rotation.z = sin(t * 3) * .2 },
    act(r, u, q, t) { r.pose.position.z -= q * .25; r.torso.rotation.z += sin(t * 40) * .035 * q; r.loose.rotation.x += q * .8; r.torso.rotation.x -= q * .12 }
  }
}
// Shared pieces: a mug with steam, plaid cloth, drumsticks and three kinds of hair.
function cup(k, c, s = 1) {
  k.pot(c, [[-9 * s, 0], [-9 * s, 8 * s], [8 * s, 10 * s], [8.6 * s, 8.6 * s], [5 * s, 7.6 * s], [5 * s, 0]], { n: m(k, 18, 8), m: m(k, 7, 5) })
  k.pot('#4a2a18', [[5 * s, 8 * s], [6 * s, 0]], { n: m(k, 16, 8), m: 1 }); k.roll(c, [[9 * s, 5 * s, 0, 1.8], [16 * s, 2 * s, 0, 1.8], [8 * s, -5 * s, 0, 1.8]], { m: m(k, 7, 3) })
}
function plaid(a, b, line) { return (u, v) => { const x = Math.round(u * 30) % 4, y = Math.round(v * 8) % 3; return x === 0 && y === 0 ? line : x === 0 || y === 0 ? b : a } }
function stick(k) { k.roll('#e3bd7c', [[0, -8, 0, 1.8], [0, 34, 6, 1.4]], { m: 1 }); k.ball('#e3bd7c', 0, 35, 6, 2.4, 3.4, 2.4, few(k)) }
function curls(k, c) {
  k.ball(c, 0, 124, -8, 28, 13, 24)
  for (const s of sides) for (let i = 0; i < m(k, 5, 3); i++) { const f = i / (m(k, 5, 3) - 1); k.ball(c, s * (27 + sin(f * PI) * 8), 118 - f * 46, -9 - f * 4, 11, 11, 12, few(k)) }
  for (let i = 0; i < m(k, 4, 2); i++) k.ball(c, (i % 2 ? 9 : -9), 112 - i * m(k, 13, 26), -31, 15, 13, 9, few(k))
}
function long(k, c) {
  const y = k.top(0, 0); k.ball(c, 0, y - 5, -7, 34, 12, 30)
  for (const s of sides) k.roll(c, [[s * 24, y - 6, 0, 8], [s * (k.wide(y - 26) + 1), y - 26, -6, 8], [s * (k.wide(y - 46) + 1), y - 54, -10, 5]], { m: m(k, 8, 3) })
  k.roll(c, [[0, y - 6, -24, 16], [0, y - 30, k.back(0, y - 30) - 1, 16], [0, y - 58, k.back(0, y - 58) - 3, 9]], { m: m(k, 7, 3) })
}
function mop(k, c, y, w, up) { k.ball(c, 0, y, -5, w, 11, w * .9); for (let i = 0; i < m(k, 7, 4); i++) { const x = (i / (m(k, 7, 4) - 1) - .5) * w * 1.5; k.roll(c, up ? [[x * .7, y + 4, 4, 7], [x, y + 20 - abs(x) * .3, 6, 2]] : [[x * .5, y + 7, 4, 7], [x * 1.05, y - 5, w * .85 - abs(x) * .4, 3]], { m: m(k, 5, 2) }) } }
