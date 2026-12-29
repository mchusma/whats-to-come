# Chris Land, and the game

`build.js` and `city/` make Chris Land, the techno solarpunk city. `web/` is the game that every land runs in, so a change there reaches everybody.

| To change | Look in `web/` |
|---|---|
| Starting up, travel between lands, saving | `game.js`, `world.js`, `play.js` |
| The helpers a land's `build.js` gets | `land-host.js` and the other `land-*.js` files |
| Ready blocks | `blocks.js` lists them. `kit-*.js` makes them |
| Clay creatures | `../../../shared/clay.js`, `cast.js`, `ensemble.js`, `kit-characters*.js` |
| Real materials | `land-real.js`, `surfaces.js`, `gather.js` |
| Sun, sky, water, weather | `daylight.js`, `sky.js`, `sun.js`, `water.js`, `weather.js`, `rain.js`, `moods.js` |
| The island map | `island-*.js`, `chart.js` |
| Balboa and its harbor | `newport.js`, `balboa*.js`, `harbor.js`, `marina.js`, `street-life.js` |
| Pictures and prebaked creatures | `art/`. After changing `people.js`, run `node bake-people.js` |

Links for trying things: `http://127.0.0.1:4288/worlds/chris/web/?start=chris&view=walk&at=18:30&weather=rain`. Add `&x=0&z=-20` to start at a spot

- `start` is a land (`chris`, `harrison`), `newport`, or a neighborhood (`brooke/stars-hollow`)
- `view` is `walk`, `build` or `island`
- `weather` is any kind in `AGENTS.md`
- `&speed` lists the heaviest things

Run `npm test` here after changing the game. `old/` holds the earlier versions (the Godot island and the text game) on Chris's computer only.
