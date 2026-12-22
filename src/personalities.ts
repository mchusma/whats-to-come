// The first question: do different people make different choices in the same situation? node src/personalities.ts [world]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { start, readSpec } from './world.ts';
import { character } from './words.ts';
import { decide, mode, usage } from './models.ts';
const slug = process.argv[2] ?? 'the-bay', w = start(slug, readSpec(slug));
const cases: { name: string; state: string; ask: string; options: Record<string, string> }[] = JSON.parse(readFileSync(join(import.meta.dirname, '../content/situations.json'), 'utf8'));
const people = Object.values(w.people).filter(p => p.id !== 'you');
if (mode() === 'stand-in') { console.log('This test only means something with a live Jev. Add OPENROUTER_API_KEY to prototype/.env first.'); process.exit(1); }
const apart = (a: Record<string, number>, b: Record<string, number>) => Object.keys(a).reduce((s, k) => s + Math.abs(a[k] - b[k]), 0) / 2;
let total = 0;
for (const c of cases) {
  const rows = await Promise.all([{ name: 'Nobody in particular', who: 'An ordinary adult.' }, ...people.map(p => ({ name: p.name, who: `${p.name} is ${p.age}. ${p.about} Personality: ${character(p)}. Wants to ${p.want}.` }))].map(async r => {
    const n = r.name === 'Nobody in particular' ? 'this person' : r.name, f = (s: string) => s.replaceAll('{name}', n);
    return { name: r.name, a: (await decide(`${r.who}\n${f(c.state)}`, { q: { type: 'choice', instructions: f(c.ask) + ' Choose what this particular person would really do.', criteria: c.options } })).q };
  }));
  console.log(`\n${c.name}`);
  for (const r of rows) { const top = Object.entries(r.a.p).sort((x, y) => y[1] - x[1]).slice(0, 3); console.log(`  ${r.name.padEnd(21)} ${top.map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(', ')}${r.a.standIn ? '  (stand-in)' : ''}`); }
  const ps = rows.slice(1); let s = 0, n = 0; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { s += apart(ps[i].a.p, ps[j].a.p); n++; }
  const first = new Set(ps.map(r => Object.entries(r.a.p).sort((x, y) => y[1] - x[1])[0][0])).size; total += s / n;
  console.log(`  ${first} different first choices among ${ps.length} people. Average difference ${Math.round(s / n * 100)}%.`);
}
console.log(`\nOverall difference between people: ${Math.round(total / cases.length * 100)}% (0% means everyone is the same person).\n${usage.decisions} live, ${usage.standIns} stand-in, $${usage.spent.toFixed(5)}${usage.lastError ? `\nLast problem: ${usage.lastError}` : ''}`);
