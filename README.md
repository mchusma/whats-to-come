# What's to Come: text prototype

A small town where Jev makes the decisions and DeepSeek writes the words. It exists to answer one question before any 3D work: are these people interesting?

## Run it

Needs Node 24. There is nothing to install or build.

1. Copy `.env.example` to `.env` and paste in an OpenRouter key. Without a key everything still runs, but choices are rough guesses.
2. `npm run personalities` puts everyone in the same five situations and shows how differently they choose. Do this first.
3. `npm run play`, then open http://localhost:4286.

`npm run week -- the-bay 7` runs a week with nobody playing. `npm test` checks the rules and never contacts a model. A run stops calling models after about `MAX_SPEND` dollars (default $1).

## Make your own world

Press **New world** and describe it (needs a key), or copy a file in `worlds/` and edit it. One file is one complete world:

| Part | What it holds |
|---|---|
| `premise`, `tone` | What this world is, and how it should feel |
| `you` | The player's name, age, starting place and money. Write `{you}` anywhere to use the name |
| `places` | Where people go. Each has `things`, and each thing has a `use`, such as "plays the piano" |
| `residents` | Who lives there: personality from 0 to 10, a want, and later wants |
| `bonds` | How two people start out: closeness, spark, tension, and a status such as `family` or `exes` |
| `actions` | Optional things people can do only in this world. See `overtime.json` |

If something is wrong, the error lists every problem in plain words. Changing a world file affects new games, so press **Start over** to see it.

## How it works

- `src/world.ts` owns the facts: money, places, feelings, relationships, memories.
- `src/sim.ts` lists what each person is allowed to do, asks Jev for the odds, rolls, and applies the result.
- `src/models.ts` is the only file that talks to a model. Change models in `.env`.
- `src/grow.ts` turns your story into new places and people, and rejects anything that breaks the world.

Your key stays in `.env` and is only sent to OpenRouter. Prompts, including what you type, go to OpenRouter and the model's host.

For Unity, the files in `worlds/` and `content/` carry over as they are. The rules in `src/` would be rewritten in C#.
