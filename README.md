# What’s to Come

One island with six lands, built by six people on their own computers. The places look real, and everyone who lives there is made of clay. Each land has its own beach and hills. Walk down a road to visit someone else's.

| Land | What's there |
|---|---|
| Chris Land | A techno solarpunk city, across the island from Balboa |
| Brooke Land | Balboa: the harbor, the Duffys and the boardwalk |
| Harrison Land | Open. Harrison decides |
| Vivian Land | Open. Vivian decides |
| Holden Land | Open. Holden decides |
| Cole Land | Open. Cole decides |

## Set up a computer

You need [Node 24](https://nodejs.org), git signed in to GitHub with access to this repository, and [Claude Code](https://claude.com/claude-code) signed in.

    git clone https://github.com/mchusma/whats-to-come.git
    cd whats-to-come
    npm start

Open http://127.0.0.1:4288 to play. There is nothing to install. Then open a second terminal in the same folder, run `claude`, and say who you are: "I'm Harrison." It remembers whose computer this is.

## Build

Tell Claude what you want while the game is open. Your land changes by itself a few seconds after Claude saves, and you stay where you are.

- "Make a volcano that shoots candy." "Make it twice as tall." "Now add a dragon."
- "Make a new neighborhood where it always snows."
- "What can I build with?" The [library](library/README.md) has pictures of every ready block, character and material.
- "Undo that" or "put it back how it was this morning." Claude saves your land before each build and only ever puts back your own.
- If something breaks, the game says so in red. Say "fix it".
- "Share it" sends your land to the others. Their computers pick it up about a minute later while the game is running. `npm run share` does the same.

Each land keeps short notes on what its owner likes and what works there, so builds get better over time.

To change your own character, tap yourself while walking.

The island map draws each land from what is really built there, so it updates by itself.

## The rules

Your folder is yours, and you can change anything in it. [AGENTS.md](AGENTS.md) has the short list that keeps the island together. `npm run lint` checks it, and runs before every share.

## How it fits together

- `worlds/<name>/build.js` makes one land. `shared/lands.js` lists the lands and where they sit. The island has six slices, so a seventh land also needs room made for it on the map.
- `worlds/chris/web/` is the game: the map, walking, people, time of day, weather and Balboa. [Its guide](worlds/chris/README.md) says which file does what.
- `library/` shows everything there is to build with. `worlds/chris/web/kit-*.js` makes the ready blocks.
- `.claude/skills/` teaches Claude how to build here.
- A folder with a `place.json` inside a land, such as `worlds/brooke/stars-hollow/`, is a neighborhood with its own roads and weather.
- `shared/clay.js` makes clay creatures. `shared/travel.js` carries the player's bag around and notices when a land changes.
- `server.js` serves the island and picks up the others' lands. `sync.js` handles sharing.
- To play on a phone, start with `HOST` set to the computer's LAN address. Phones can visit every land.
- `npm test` checks the server and sharing.
