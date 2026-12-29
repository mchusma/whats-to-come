// Remembers how this person's land was, and puts it back. It only ever touches worlds/<the land in .me>/.
//   node .claude/skills/undo-a-build/saves.mjs save "before the volcano"
//   node .claude/skills/undo-a-build/saves.mjs list
//   node .claude/skills/undo-a-build/saves.mjs back 1
// A save is a hidden git commit on refs/saves/<land>. It leaves branches and the staging area alone, and is never shared.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.env.ISLAND ?? join(import.meta.dirname, '../../..')
const { repo } = await import(pathToFileURL(join(root, 'sync.js')).href)
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const quiet = (...args) => { try { return git(...args) } catch { return '' } }

const land = existsSync(join(root, '.me')) ? readFileSync(join(root, '.me'), 'utf8').trim() : ''
if (!/^[a-z0-9-]+$/.test(land) || !existsSync(join(root, 'worlds', land))) stop('Whose land is this? Write their id in .me first.')
const ref = 'refs/saves/' + land, [what = 'list', ...words] = process.argv.slice(2)
function stop(text) { console.error(text); process.exit(1) }

async function save(name) {
  const { tree } = await repo(root).snapshot(land), last = quiet('rev-parse', '-q', '--verify', ref)
  // The same as the last save, so there is nothing new to keep.
  if (last && git('rev-parse', last + '^{tree}:worlds/' + land) === git('rev-parse', tree + ':worlds/' + land)) return last
  const made = git('commit-tree', tree, ...last ? ['-p', last] : [], '-m', name)
  git('update-ref', ref, made)
  return made
}
const list = () => quiet('log', '--first-parent', '-30', '--format=%H%x09%cr%x09%s', ref).split('\n').filter(Boolean).map(l => l.split('\t'))

if (what === 'save') {
  await save(words.join(' ').slice(0, 100) || 'a save')
  console.log(`Saved ${land}.`)
} else if (what === 'list') {
  const all = list()
  console.log(all.length ? all.map(([, when, name], i) => `${i + 1}  ${when}  ${name}`).join('\n') : 'There are no saves yet.')
} else if (what === 'back') {
  const one = list()[Number(words[0] ?? 1) - 1]
  if (!one) stop('There is no save with that number. Use list.')
  // Keep what is there now, so going back can be undone too.
  await save('before going back')
  await repo(root).restore(land, { tree: one[0] })
  console.log(`${land} is back to: ${one[2]} (${one[1]}).`)
} else stop('Use save, list or back.')
