---
name: undo-a-build
description: Save a land before changing it, and put it back when someone wants the old one. Use before every build, and for "undo", "put it back", "I liked it before", "make it like yesterday" or "I broke it".
---
# Undo a build

Before each build, from the top folder, save the land and name what is about to change:

    node .claude/skills/undo-a-build/saves.mjs save "before the candy volcano"

To undo:

1. If they want one thing gone, such as "take away the dragon", just remove that from the code. Everything else stays.
2. To go back to an earlier time, look at the saves, newest first, and pick the one they mean. Ask if two could fit:

       node .claude/skills/undo-a-build/saves.mjs list
       node .claude/skills/undo-a-build/saves.mjs back 1

3. Run the `check-my-land` skill, then tell them what their land is back to. The game shows it within a few seconds.

Going back saves the present land first, as number 1, so `back 1` brings it back if they change their mind.

This only touches the land in `.me`, with its neighborhoods and notes. The saves live on this computer. After undoing something that was already shared, share again if they want the others to see it.

Never undo with `git reset`, `git checkout`, `git restore`, `git clean` or `git stash`. Those can throw away work nobody saved, and other people's too.
