// Runs every world on this computer, and tells the game when a land's files change.
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { repo } from './sync.js'

const types = {
  html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', wasm: 'application/wasm',
  webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', svg: 'image/svg+xml', ico: 'image/x-icon',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', ttf: 'font/ttf', woff2: 'font/woff2',
  glb: 'model/gltf-binary', gltf: 'model/gltf+json', bin: 'application/octet-stream', hdr: 'application/octet-stream', webmanifest: 'application/manifest+json',
}

// Folders in a land that hold the game itself, not what is built there.
const skipped = new Set(['web', 'test', 'saves', 'screenshots', 'concepts', 'old'])

export function serve({ root = import.meta.dirname, git = repo(root) } = {}) {
  const who = async () => (await readFile(join(root, '.me'), 'utf8').catch(() => '')).trim() || null
  const ids = async () => JSON.parse(await readFile(join(root, 'worlds/worlds.json'), 'utf8'))
  // One short code per land that changes when any of its files does, notes aside. The game and its map redraw it then.
  // A folder with a place.json is a neighborhood. It is listed under its land, with a code of its own.
  const lands = async () => {
    const print = async (folder, leave) => {
      const list = await readdir(folder, { withFileTypes: true }).catch(() => [])
      const parts = await Promise.all(list.filter(f => !/^\.|\.md$/.test(f.name) && !leave?.has(f.name)).map(async f => {
        const path = join(folder, f.name)
        if (f.isDirectory()) return f.name + '/' + await print(path)
        const s = await stat(path).catch(() => null)
        return f.name + ':' + s?.size + ':' + s?.mtimeMs
      }))
      return createHash('sha1').update(parts.sort().join('\n')).digest('hex').slice(0, 12)
    }
    const place = async (folder, slug) => {
      const text = await readFile(join(folder, 'place.json'), 'utf8').catch(() => null)
      if (text === null) return
      let info = {}
      // Half-written is fine. It goes by the name of its folder until then.
      try { info = Object(JSON.parse(text)) } catch {}
      const { name, about, at, weather, color, roads, coast } = info
      return { slug, name, about, at, weather, color, roads, coast, hash: await print(folder) }
    }
    return Object.fromEntries(await Promise.all((await ids()).map(async id => {
      const folder = join(root, 'worlds', id), inside = await readdir(folder, { withFileTypes: true }).catch(() => [])
      const places = (await Promise.all(inside.filter(f => f.isDirectory() && !skipped.has(f.name) && /^[a-z0-9][a-z0-9-]*$/.test(f.name))
        .map(f => place(join(folder, f.name), f.name)))).filter(Boolean)
      return [id, {
        hash: await print(folder, new Set([...skipped, ...places.map(p => p.slug)])),
        mini: await stat(join(folder, 'mini.js')).then(() => true, () => false),
        places,
      }]
    })))
  }
  // Only a browser on this computer, on a page this server sent, may ask.
  function local(req) {
    const host = req.headers.host ?? ''
    return /^(::1|(::ffff:)?127\.0\.0\.1)$/.test(req.socket.remoteAddress) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
  }
  async function api(req, res, name) {
    const reply = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body))
    if (!local(req)) return reply(403, { error: 'Only the computer running the game can ask that.' })
    try {
      if (req.method === 'GET' && name === 'me') reply(200, { me: await who() })
      else if (req.method === 'GET' && name === 'lands') reply(200, { lands: await lands() })
      else reply(404, { error: 'There is nothing here.' })
    } catch (error) {
      reply(500, { error: error.message })
    }
  }

  async function page(req, res) {
    const url = new URL(req.url, 'http://localhost')
    let path
    try { path = decodeURIComponent(url.pathname) } catch { return res.writeHead(400).end() }
    // worlds/brooke@4f2a/build.js is worlds/brooke/build.js. A new code makes the browser read a changed land again,
    // with every file it imports.
    const fresh = /^\/worlds\/[a-z0-9-]+@[a-z0-9]+\//.test(path)
    path = path.replace(/^(\/worlds\/[a-z0-9-]+)@[a-z0-9]+(?=\/)/, '$1')
    const file = join(root, path)
    // Only the front page, the shared files and the worlds are public. Hidden files never are.
    const open = path === '/' || /^\/(shared|worlds)\//.test(path)
    if (!open || !(file + sep).startsWith(root + sep) || path.includes('\0') || /[\\/]\./.test(path)) return res.writeHead(404).end()
    try {
      if ((await stat(file)).isDirectory()) {
        if (!path.endsWith('/')) return res.writeHead(302, { Location: url.pathname + '/' + url.search }).end()
        return await send(req, res, join(file, 'index.html'))
      }
      await send(req, res, file, fresh)
    } catch { res.writeHead(404).end() }
  }
  async function send(req, res, file, fresh) {
    const type = types[file.split('.').pop().toLowerCase()]
    if (!type) return res.writeHead(404).end()
    let data = await readFile(file)
    // Chris Land uses parts of the game itself. There must only ever be one copy of those.
    if (fresh && type === types.js) data = String(data).replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(?:\.\.?\/)+web\//g, '$1$2/worlds/chris/web/')
    // Browsers always ask, and only download what has changed.
    const tag = `"${createHash('sha1').update(data).digest('base64url')}"`, headers = { 'Content-Type': type, 'Cache-Control': 'no-cache', ETag: tag }
    if (req.headers['if-none-match'] === tag) return res.writeHead(304, headers).end()
    res.writeHead(200, headers).end(data)
  }

  const server = createServer((req, res) => {
    const action = /^\/api\/(\w+)$/.exec(req.url)?.[1]
    return action ? api(req, res, action) : page(req, res)
  })
  // Quietly bring in what everyone else has shared, one at a time.
  let updating = false
  server.update = async () => {
    if (updating) return
    updating = true
    await git.update().catch(() => {})
    updating = false
  }
  return server
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4288)
  const host = process.env.HOST ?? '127.0.0.1'
  const server = serve()
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Port ${port} is busy. The game may already be running at http://127.0.0.1:${port}` : error.message)
    process.exit(1)
  })
  server.listen(port, host, () => {
    console.log(`The island is open at http://${host}:${port}`)
    server.update()
    setInterval(server.update, 60_000)
  })
  for (const name of ['SIGINT', 'SIGTERM']) process.on(name, () => { server.close(); server.closeAllConnections(); process.exit() })
}
