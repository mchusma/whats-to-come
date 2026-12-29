---
name: share-my-land
description: Send this person's land to everyone else on the island, or find out why a land has not arrived. Use only when they ask to share, send, publish or show the others.
---
# Share my land

1. Run the `check-my-land` skill. Do not share a land that is broken unless they still want to.
2. Look through what changed in the land's folder, `NOTES.md` and `TRICKS.md` too. This goes on GitHub, where strangers may read it. Take out real addresses, schools, surnames, photos of people, passwords and keys. Keep every file under 50 MB.
3. Run `npm run share` from the top folder. It sends only this person's land. It checks the island's rules first (`npm run lint`). If it stops, fix what it lists and run it again.
4. Tell them it is on its way. The others get it about a minute later, while their game is running.

If it does not work, read the message. Usually this computer is offline or not signed in to GitHub, or it is not on the `main` branch. Say which, in plain words. Never force a push, throw away someone's work or change another land to make it go through.
