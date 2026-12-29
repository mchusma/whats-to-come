#!/usr/bin/env node
// Draws the pictures in library/pictures/ again and refreshes the lists in library/README.md.
// Run it after adding or changing something that everyone shares:
//   npm start                              in one terminal, then in another:
//   node library/make.mjs                  everything, in a few minutes
//   node library/make.mjs hats materials   only these pictures, and all the lists
//
// This script needs Chrome, Edge or Chromium on the computer, because the pictures are drawn by the
// game's own code. It installs nothing. The game itself never needs this script.
// If it can't find your browser, start it with CHROME=/path/to/chrome.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const here = import.meta.dirname, out = join(here, 'pictures'), island = 'http://127.0.0.1:' + (process.env.PORT || 4288)
// Sheets of things on their own, and sheets of photographs taken inside the game.
const drawn = ['buildings', 'vehicles', 'fun', 'characters', 'street', 'nature', 'shapes', 'styles', 'hats', 'holding', 'colors', 'materials']
const photographed = ['grounds', 'weather', 'times']
const times = [['Early morning', '06:30'], ['Noon', '12:00'], ['Late afternoon', '17:00'], ['Sunset', '18:15'], ['Dusk', '19:30'], ['Night', '22:00']]
const asked = process.argv.slice(2), wrong = asked.filter(n => ![...drawn, ...photographed].includes(n))
const stop = text => { console.error(text); process.exit(1) }
if (wrong.length) stop(`There is no picture called ${wrong.join(', ')}. Pick from: ${[...drawn, ...photographed].join(', ')}`)
if (!await fetch(island + '/api/lands').then(r => r.ok, () => false)) stop(`The island is not running at ${island}. Run "npm start" in another terminal first.`)

const browser = [process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p))
if (!browser) stop('This script needs Chrome, Edge or Chromium. Install one, or start it with CHROME=/path/to/chrome.')

const profile = await mkdtemp(join(tmpdir(), 'library-'))
const chrome = spawn(browser, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars',
  ...process.platform === 'darwin' ? ['--use-angle=metal'] : [], 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const wait = ms => new Promise(done => setTimeout(done, ms))
const close = async () => { if (chrome.exitCode === null) { const gone = new Promise(done => chrome.once('exit', done)); chrome.kill(); await gone } await rm(profile, { recursive: true, force: true, maxRetries: 5 }) }

try {
  const address = await new Promise((done, fail) => {
    let text = ''
    chrome.stderr.on('data', d => { const found = (text += d).match(/ws:\/\/\S+/); if (found) done(found[0]) })
    chrome.once('exit', () => fail(new Error('The browser closed before it was ready.\n' + text)))
    setTimeout(() => fail(new Error('The browser took too long to start.')), 20000).unref()
  })
  const socket = new WebSocket(address), waiting = new Map(), photos = new Map()
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error('Could not talk to the browser.')) })
  let count = 0, session
  const send = (method, params = {}) => new Promise((done, fail) => { const id = ++count; waiting.set(id, { done, fail }); socket.send(JSON.stringify({ id, method, params, sessionId: session })) })
  const types = { html: 'text/html', js: 'text/javascript', webp: 'image/webp' }
  socket.onmessage = async ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(data)
    if (id) { const w = waiting.get(id); waiting.delete(id); return error ? w.fail(new Error(error.message)) : w.done(result) }
    if (method === 'Runtime.exceptionThrown') console.warn('  ' + (params.exceptionDetails.exception?.description ?? params.exceptionDetails.text))
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') console.warn('  ' + params.args.map(a => a.value ?? a.description).join(' '))
    if (method !== 'Fetch.requestPaused') return
    // The island does not serve this folder, so its files are handed to the browser here.
    const path = new URL(params.request.url).pathname, name = path.startsWith('/library/') ? path.slice(9) : 'scene.js'
    const body = photos.get(name) ?? await readFile(join(here, name)).catch(() => null)
    send('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: body ? 200 : 404, body: body?.toString('base64') ?? '',
      responseHeaders: [{ name: 'Content-Type', value: types[name.split('.').pop()] ?? 'text/plain' }] }).catch(() => {})
  }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId
  await send('Page.enable'); await send('Runtime.enable')
  await send('Fetch.enable', { patterns: [{ urlPattern: island + '/library/*' }, { urlPattern: island + '/worlds/chris/build.js*' }, { urlPattern: island + '/worlds/chris@*/build.js*' }] })
  const run = async code => {
    const { result, exceptionDetails: bad } = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true })
    if (bad) throw new Error(bad.exception?.description ?? bad.text)
    return result.value
  }
  const screen = (width, height, scale) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false })
  const until = async (code, what) => { for (let i = 0; i < 400; i++) { if (await run(code).catch(() => false)) return; await wait(250) } throw new Error(what + ' took too long.') }
  const picture = async quality => Buffer.from((await send('Page.captureScreenshot', { format: 'webp', quality })).data, 'base64')

  async function sheet(name, query = '') {
    await screen(1000, 800, 1.6)
    await send('Page.navigate', { url: `${island}/library/sheet.html?sheet=${name}${query}` })
    await until(`location.pathname==='/library/sheet.html'&&document.title==='done'`, name)
    await screen(1000, await run('Math.ceil(document.body.getBoundingClientRect().height)'), 1.6)
    await wait(300)
    const image = await picture(80)
    await writeFile(join(out, name + '.webp'), image)
    console.log(name.padEnd(11), Math.round(image.length / 1024) + ' KB')
  }
  // The real game, with library/scene.js standing where Chris Land is.
  async function visit(query) {
    await screen(640, 400, 1)
    await send('Page.navigate', { url: 'about:blank' })
    await send('Page.navigate', { url: `${island}/worlds/chris/web/?start=chris&${query}` })
    await until('!!globalThis.library&&document.getElementById("curtain")&&!document.getElementById("plaza").hidden', 'The game')
    await run(`document.head.append(Object.assign(document.createElement('style'),{textContent:'#hud,#points,#toast,#challenge,#overlay,#curtain{display:none!important}'}))`)
    await wait(5000)
  }

  await mkdir(out, { recursive: true })
  const wanted = asked.length ? asked : [...drawn, ...photographed]
  // The lists come from the same page as the pictures.
  await screen(1000, 800, 1)
  await send('Page.navigate', { url: `${island}/library/sheet.html?sheet=none` })
  await until(`location.pathname==='/library/sheet.html'&&document.title==='done'`, 'Reading the names')
  const lists = await run('window.lists')
  for (const name of drawn) if (wanted.includes(name)) await sheet(name)
  for (const name of photographed) if (wanted.includes(name)) {
    const cards = []
    const snap = async (label, note) => { const file = `${name}-${cards.length}.webp`; photos.set(file, await picture(92)); cards.push([label, file, note]) }
    if (name === 'grounds') {
      await visit('at=15:00&weather=fair')
      for (const kind of lists.grounds) { await run(`library.land.ground(${JSON.stringify(kind)})`); await wait(1500); await snap(kind) }
    }
    if (name === 'weather') for (const kind of lists.weather) { await visit('at=14:00&weather=' + kind); await snap(kind) }
    if (name === 'times') for (const [label, at] of times) { await visit(`weather=fair&at=${at}`); await snap(label, 'at=' + at) }
    await sheet(name, '&photos=' + encodeURIComponent(JSON.stringify(cards)))
  }

  // Only what is between a pair of markers in the README is replaced.
  const words = list => list.map(n => '`' + n + '`').join(' ')
  const table = group => {
    const list = lists.blocks.filter(b => b.group === group), cell = t => String(t).replaceAll('|', '\\|')
    const size = b => b.size.map(n => +n.toFixed(1)).join(' x ')
    return `<details>\n<summary>All ${list.length} ${group === 'characters' ? 'names' : 'names, sizes and options'}</summary>\n\n` + (group === 'characters'
      ? '| Name | What it is |\n|---|---|\n' + list.map(b => `| \`${b.name}\` | ${cell(b.about)} |`).join('\n')
      : '| Name | What it is | Width x height x depth | Options |\n|---|---|---|---|\n' + list.map(b => `| \`${b.name}\` | ${cell(b.about)} | ${size(b)} | ${Object.keys(b.options).join(', ')} |`).join('\n')) + '\n\n</details>'
  }
  const fresh = {
    ...Object.fromEntries(['buildings', 'vehicles', 'fun', 'characters', 'street', 'nature'].map(g => [g, table(g)])),
    ...Object.fromEntries(['shapes', 'styles', 'hats', 'holding', 'materials', 'grounds', 'trees', 'weather'].map(n => [n, words(lists[n])])),
    colors: Object.entries(lists.colors).map(([n, code]) => `\`${n}\` ${code}`).join(', '),
  }
  const file = join(here, 'README.md')
  let text = await readFile(file, 'utf8')
  for (const [name, list] of Object.entries(fresh)) {
    const spot = new RegExp(`(<!-- list ${name} -->)[^]*?(<!-- end -->)`)
    if (!spot.test(text)) console.warn(`README.md has no place for the list "${name}".`)
    text = text.replace(spot, (_, a, b) => `${a}\n${list}\n${b}`)
  }
  await writeFile(file, text)
  console.log('README.md lists are up to date.')
  socket.close()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally { await close() }
