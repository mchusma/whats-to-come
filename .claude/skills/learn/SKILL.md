---
name: learn
description: Remember what was learned so the next build in this land is better. Use at the end of a build, when someone corrects you or says what they like or don't like, and when something took more than one try.
---
# Learn

Each land has two short files. Both are read before every build and shared with the island.

- `worlds/<land>/NOTES.md`: what this person likes. "Wants things huge." "No scary faces." "The red castle is home. Never move it."
- `worlds/<land>/TRICKS.md`: what works here and what to avoid. A trick that can be used again, or a trap with its way out.

After a build or a correction, ask: would knowing this have made the build better or quicker? If not, write nothing. Most builds teach nothing new.

If so:

1. Read the file first. If the lesson is already there, make that line better instead of adding one.
2. Write one line. Say what to do, and why if it isn't plain. "Lift lathe shapes by .1, or the ground shows through."
3. If a new line disagrees with an old one, the newest wish wins. Remove the old one.
4. Keep each file under 25 lines. Merge lines that say nearly the same thing, and drop ones about things that are gone.

Write down what they said, not a guess about them. One "make it blue" is about that boat. Asking for blue three times is taste.

Leave out names of friends, schools, addresses, ages, health and anything else private. These files go on GitHub.

If you made something others would want, tidy it into `worlds/<land>/blocks.js` as a function that takes the helpers and a place, with a line on top about what it does:

    // A volcano that throws candy when you come near. volcano(kit, x, z)
    export function volcano({ T, scene, real, every }, x, z) { }

If a lesson would help every land, or a rule in `AGENTS.md` or a skill is wrong, tell them it is worth asking Chris to change. Those files belong to everyone.
