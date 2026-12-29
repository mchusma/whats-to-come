// Moves worlds between computers through GitHub, and remembers versions for Undo.
// Each person only ever commits their own folder, so nobody can overwrite anybody else.
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { lint, show } from './lint.js'

const run = promisify(execFile)

export function repo(root = import.meta.dirname) {
  const git = async (args, env = {}) => (await run('git', args, {
    cwd: root, maxBuffer: 1e8, timeout: 300_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...env },
  })).stdout.trim()
  const onMain = async () => await git(['branch', '--show-current']) === 'main'

  // Snapshots use their own index, so they never disturb a normal commit.
  async function snapshot(id) {
    const env = { GIT_INDEX_FILE: join(resolve(root, await git(['rev-parse', '--git-dir'])), 'undo-index-' + id) }
    await git(['add', '-A', '--', 'worlds/' + id], env)
    return { tree: await git(['write-tree'], env), env }
  }

  return {
    snapshot,
    async restore(id, { tree }) {
      const { env } = await snapshot(id)
      await git(['restore', '--source=' + tree, '--staged', '--worktree', '--', 'worlds/' + id], env)
    },
    // Fast-forward only: unfinished work on this computer always stays as it is.
    async update() {
      if (!await onMain()) return
      await git(['fetch', 'origin', 'main'])
      await git(['merge', '--ff-only', 'FETCH_HEAD'])
    },
    async share(id, name = id) {
      if (!await onMain()) throw new Error('Sharing works from the main branch. This copy is on another one.')
      const folder = 'worlds/' + id
      await git(['add', '-A', '--', folder])
      if (await git(['diff', '--cached', '--name-only', '--', folder])) {
        await git(['commit', '-m', 'Update ' + name, '--', folder])
      }
      for (let tries = 3; ; tries--) {
        await git(['fetch', 'origin', 'main'])
        try {
          await git(['merge', '--no-edit', 'FETCH_HEAD'])
        } catch {
          await git(['merge', '--abort']).catch(() => {})
          throw new Error('The same files were changed on two computers. Your work is safe here. Ask Claude Code to merge origin/main.')
        }
        try {
          await git(['push', 'origin', 'HEAD:main'])
          return
        } catch (error) {
          // Someone else shared a moment ago. Pick theirs up and try again.
          if (tries > 1 && /rejected|fetch first|cannot lock ref/.test(error.stderr)) continue
          throw new Error('GitHub did not accept it. Check the internet connection and that this computer is signed in to GitHub.')
        }
      }
    },
  }
}

if (import.meta.main) {
  try {
    const id = (await readFile(join(import.meta.dirname, '.me'), 'utf8').catch(() => '')).trim()
    if (!id) throw new Error('Tell Claude whose land this is first.')
    const { errors } = lint({ land: id })
    if (errors.length) throw new Error(`Not shared yet. Fix ${errors.length > 1 ? 'these' : 'this'} first, then share again:\n\n${errors.map(show).join('\n')}`)
    await repo().share(id, JSON.parse(await readFile(join(import.meta.dirname, 'worlds', id, 'world.json'), 'utf8')).name)
    console.log('Shared.')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
