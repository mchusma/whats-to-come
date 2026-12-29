---
name: check-my-land
description: Check that a land works and looks good after changing it - run it, look at a picture, read errors, check speed, and walk to the new thing. Use after every build, before sharing, and for "it's broken", "nothing shows up" or "is it working?".
---
# Check my land

Do this after every build. Keep going until it works and you would be proud to show it.

1. **Run it.** From the top folder, with the land's id:

       node .claude/skills/check-my-land/check.mjs harrison

   It takes a second. It runs `build()`, plays ten seconds, walks around and presses every button. Fix every `BROKEN` line, and read the notes. A neighborhood has a longer id, such as `brooke/stars-hollow`. Then run `npm run lint harrison`, which checks the island's rules, and fix every error.
2. **Look at it.** The island runs at http://127.0.0.1:4288 (start it with `npm start` if it isn't, and use the port it prints if that is different). With whatever browser tool you have, open:

       http://127.0.0.1:4288/worlds/chris/web/?start=harrison&view=walk&at=12:00

   A neighborhood is `?start=brooke/stars-hollow`. Wait about 10 seconds, read the console, and take a picture. An open game shows your changes by itself a few seconds after you save them, and says so in red if something broke. To start next to the new thing, add `&x=0&z=-20` to the address. Take a picture there and walk around it with `W A S D`. Look again with `at=21:00`, and once at phone size (390 x 844).
3. **Be honest about the picture.** Can you tell what it is at once? Is it the right size next to the player? Does anything float, sink, flicker or poke through? Is it too plain, too dark, too crowded? Does it look like what they asked for?
4. **Check it moves smoothly.** Paste this in the console. Under 20 is smooth, and over 30 needs the `make-it-faster` skill:

       await new Promise(r => { let n = 0; const t = performance.now(), f = () => ++n < 60 ? requestAnimationFrame(f) : r((performance.now() - t) / 60); f() })

   If it is slow, add `&speed` to the address to see the heaviest things and where they are.

5. **Use it.** Press the button, take the ride, talk to them. Make sure the ride ends and gives the camera back.
6. Fix the worst thing you saw and start again at 1.

With no browser tool, do step 1, reread your sizes and positions, and tell them what you have not seen.

## When something is wrong

| What you see | Usual cause |
|---|---|
| The land is empty | `build()` stopped part way, so all of it was removed. Step 1 names the line |
| One thing is missing | No `scene.add`, a size of 0, under the ground, or behind a hill |
| It is half in the ground | Shapes are centred on their middle. Lift them by half their height |
| It is black | Its normals are missing: `geometry.computeVertexNormals()` |
| It vanishes when you turn | Moving `InstancedMesh` or changed points: set `frustumCulled = false` |
| You cannot walk somewhere | `solid()` on something big or invisible. Use `solid(x, z, width, depth)` |
| You walk through it | Call `solid(thing)` after placing it and adding it to the scene |
| The wrong block appeared | The name did not exist. `check.mjs --blocks` lists them all |

`check.mjs --recipes` tries all the code in these skills. Run it when the game's helpers change.
