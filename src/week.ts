// Runs days with nobody playing, and prints the notable moments. node src/week.ts [world] [days] [seed]
import { start, readSpec, SLOTS, partnersOf } from './world.ts';
import { step } from './sim.ts';
import { nudge } from './grow.ts';
import { mode, usage } from './models.ts';
const [slug = 'the-bay', days = '7', seed = '7'] = process.argv.slice(2);
const w = start(slug, readSpec(slug), Number(seed)); console.log(`${w.spec.name}, ${days} days, ${mode()}\n`);
if (mode() === 'stand-in') console.log('No key found, so choices are rough guesses from traits. Not a test of the AI.\n');
while (w.day <= Number(days)) {
  const d = w.day, s = SLOTS[w.slot];
  for (const f of await step(w)) if (f.weight >= 2) { console.log(`Day ${d} ${s.padEnd(9)} ${f.text}`); if (f.scene) console.log(f.scene.split('\n').map(l => '      ' + l).join('\n')); }
  if (w.day !== d) { const n = await nudge(w); if (n) console.log(`\n* ${n}`); console.log(''); }
}
for (const p of Object.values(w.people)) if (p.id !== 'you') console.log(`${p.name}: ${partnersOf(w, p.id).length ? 'with ' + partnersOf(w, p.id).map(x => w.people[x].name).join(', ') : 'single'}, ${p.mood}, wants to ${p.want}`);
console.log(`\n${usage.decisions} Jev decisions, ${usage.words} written pieces, ${usage.standIns} stand-in guesses, $${usage.spent.toFixed(4)}${usage.lastError ? `\nLast problem: ${usage.lastError}` : ''}`);
