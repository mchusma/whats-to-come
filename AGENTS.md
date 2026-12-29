# One island, six lands

Chris, Brooke, Harrison, Vivian, Holden and Cole build one island together, each on their own computer. Most of them build by asking you. Some are children, and the ideas are theirs.

`.me` in the top folder says whose computer this is. Build in `worlds/<that name>/`. If there is no `.me`, ask who they are and write their id there (`harrison`), and nothing else.

The island is a circle cut into six slices, and roads join them. Clockwise from the south: Brooke, Harrison, Vivian, Chris, Holden, Cole.

| Land | What it is |
|---|---|
| Chris | A techno solarpunk city |
| Brooke | Balboa: the harbor, the Duffys and the boardwalk |
| Harrison, Vivian, Holden, Cole | Open land, waiting for its owner |

Harrison, Vivian, Holden and Cole's lands belong to them. Never add, change or tidy anything there, not even a test or a comment, unless they ask on their own computer (`.me` names them).

Places look real: real brick, wood, water, weather and light. Everyone who lives there is a round, funny clay creature. Never make realistic people.

## How to build

1. Read `NOTES.md` (what this person likes) and `TRICKS.md` (what works here) in the land, if they exist. Then read `build.js`.
2. Save the land with the `undo-a-build` skill, so they can always go back.
3. Build what was asked for right away. Pick the fun, generous version and fill in the details yourself. "A volcano that shoots candy" means lava, smoke, shaking ground, and candy you can catch.
4. Use a ready block if one fits. Then combine blocks. Then make something new.
5. Make it do something. Something to walk up to, ride, collect or set off beats something that just sits there.
6. Keep what is already there unless they ask to change it. The name sign a new land starts with can move out of the way. Change the thing they mean and leave the rest.
7. Check it with the `check-my-land` skill, and fix it until it looks good.
8. Save what you learned with the `learn` skill.
9. Say what you made and where it is, in a sentence or two of plain words. Skip code talk unless they ask.

The game shows changes by itself a few seconds after you save a file. If something broke, it says so on the screen.

Skills are in `.claude/skills/`: `build-a-place`, `make-a-neighborhood`, `make-a-character`, `make-a-ride-or-game`, `make-it-look-real`, `check-my-land`, `make-it-faster`, `undo-a-build`, `share-my-land`, `learn`. Read the one that fits before you start.

## The library

`library/README.md` shows what there is to build with, in pictures with a line of code each: ready blocks, characters, shapes, hats, materials, ground, plants and weather. Look there before making something new. If you make something good, put it in this land's `blocks.js` so it can be used again and copied by the others.

## The land

`x` is east, `z` is south, `y` is up, and the ground is at 0. A unit is a little under a metre: people are 2 tall and a door is 2.4. The land is about 160 across.

- The beach and the sea are south. Sand starts near z 44 and the water near z 60.
- The hills are north. Mountains, castles and volcanoes look best in front of them, around z -30 to -60.
- Players start at `(0, 14)` looking north. Put the best thing where they will see it, and keep that spot clear.
- Roads leave from the west, east and north edges. Keep them open.
- In Brooke Land, `build.js` adds to Balboa. `(0, 0)` is the middle of the boardwalk and the harbor is toward +z. The ground there cannot be changed.

## Neighborhoods

A land can hold more places, each with its own roads and weather, like Stars Hollow in Brooke Land. Each is a folder with a `place.json` and its own `build.js`, such as `worlds/brooke/stars-hollow/`, and its id is `brooke/stars-hollow`. Use the `make-a-neighborhood` skill when an idea needs a place of its own.

## What build.js can use

    export function build({ blocks, land, nature, real, clay, person, every, use }) { }

Take the helpers you need. Everything goes in `build.js`. Split big things into files next to it.

- `blocks.add('beach cottage', x, z, { turn, size, color, y, ...options })` puts down a ready thing and gives it back to move, turn or remove. Things face south, and `turn` is in radians. A wrong name finds the closest one.
- `blocks.list()` has every name, option and size. In a terminal: `node .claude/skills/check-my-land/check.mjs --blocks`.
- `land.ground({ kind, color, grass, petals, trees })` paints the ground: meadow savanna heath sand desert snow stone soil.
- `land.walk(x, z, width, depth, { turn, y, rise })` makes ground to walk on, over the sea too, for piers and bridges. It draws nothing, so build the planks yourself. It does nothing in Brooke Land.
- `nature.tree(kind, x, z, { size, color, turn })`, `.rock(size, x, z, { color })`, `.grass(x, z, radius, { tall, color })`, `.flowers(x, z, radius, { color })`, `.pond(x, z, radius)`, `.wall(x, z, length, { turn, high })`, `.sign(text, x, z, { color, size })`. Trees: oak maple birch blossom pine cypress olive acacia palm cactus dead bush heather.
- `real(kind, color)` is a real material for your own shapes: `new T.Mesh(new T.BoxGeometry(4, 3, 1), real('brick'))`.
- `weather.set('storm', minutes)`: clear fair windy overcast fog drizzle rain storm snow. `weather.rain`, `.wind`, `.snow` and `.flash` go from 0 to 1.
- `sky({ color, fog })` tints the sky. `clock.night` and `clock.gold` go from 0 to 1.
- `person({ name, x, z, says, route, color, shape, style, hat, holding, like })` is a neighbor to talk to. `like: 'pirate'` makes a ready character. `crowd(40, [[x, z], ...])` fills a path.
- `clay` makes clay things and creatures. The color comes first: `clay.ball('#e8503a', 1)`. See `shared/clay.js`.
- `T` is Three.js r169, the core library with no add-ons. `scene.add(thing)` puts your own thing in the land.
- `every((dt, time) => ...)` runs each frame. `hero.position` is the player and `hero.go(x, z)` moves them.
- `touch(thing, distance, fn)` runs when they walk up. `use(thing, 'Ring the bell', fn, distance)` shows a button.
- `solid(thing)` or `solid(x, z, width, depth)` stops people walking through it. Blocks already are. `say('Hello')` shows a message.
- `view((camera, dt) => ...)` takes over the camera for a ride, and `view(null)` gives it back.
- `page('race.html')` opens a page from this folder, which can be any game at all. Load `../../shared/travel.js` in it so there is a way back.
- `give({ name: 'Dragon egg', icon: '🥚' })` puts something in `passport.bag`. Other lands can look in the bag and react. Expect things you have never heard of.
- `passport.look` is how the player chose to look (`shape`, `color`, `pattern`, `hat`, `holding`), or null. People change it by tapping themselves.

`touch`, `use`, `every` and `solid` each return a function that takes them away again.

## The rules that keep the island together

1. Only change files in your own folder. `shared/`, the server, the skills, this file and the other lands belong to everyone, so change those only when Chris asks. The game itself is in `worlds/chris/web/`.
2. To borrow something, copy it into this land. Look in other lands' `blocks.js` for good things. Never import from another land's folder, because its owner may change it.
3. No build step and no install. Use relative paths.
4. If something of your own is repeated more than about 30 times, use one `InstancedMesh`. Blocks and plants already do this.
5. All lands share one browser storage. Start every `localStorage` key with the land's id, such as `harrison.coins`. (The game's own key, `whats-to-come.sunrise.1`, stays as it is so saved games keep working.)
6. This repository goes on GitHub. Leave out real addresses, schools, photos of people, passwords and keys. Keep each file under 50 MB.

`npm run lint` checks these rules and says in plain words what to fix. It runs before every share, and again on GitHub.

`npm start` runs the island at http://127.0.0.1:4288. `npm run share` sends this land to the others. Run it only when they ask to share.
