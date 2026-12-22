// Turns numbers into plain words. Jev is reportedly weak at arithmetic and dates, so it never sees any.
import { type World, type Person, type Memory, SLOTS, feel, statusOf, here, placeOf, partnersOf } from './world.ts';

const level = (v: number, low: string, high: string) => v >= 8 ? `very ${high}` : v >= 6 ? high : v <= 2 ? `very ${low}` : v <= 4 ? low : '';
export function character(p: Person) {
  const t = p.traits;
  return [level(t.warmth, 'reserved', 'warm'), level(t.boldness, 'timid', 'bold'), level(t.jealousy, 'unbothered by jealousy', 'prone to jealousy'), level(t.playfulness, 'serious', 'playful'), level(t.restlessness, 'content to stay put', 'restless')].filter(Boolean).join(', ') || 'even-tempered';
}
export function ago(w: World, m: Memory) { const d = w.day - m.day; return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 5 ? 'a few days ago' : d < 10 ? 'about a week ago' : d < 30 ? 'weeks ago' : 'a long time ago'; }
export function feeling(w: World, a: string, b: string) {
  const f = feel(w, a, b), s = statusOf(w, a, b), out: string[] = [];
  if (s !== 'none') out.push(s === 'family' ? 'family' : s === 'exes' ? 'an ex' : s === 'dating' ? 'dating each other' : s === 'married' ? 'married to each other' : 'living together as a couple');
  out.push(f.closeness < 15 ? 'barely knows them' : f.closeness < 40 ? 'knows them a little' : f.closeness < 65 ? 'is fond of them' : f.closeness < 85 ? 'is very close to them' : 'would do anything for them');
  if (f.spark > 70) out.push('is in love with them'); else if (f.spark > 45) out.push('is falling for them'); else if (f.spark > 18) out.push('finds them attractive');
  if (f.tension > 55) out.push('is hurt and angry with them'); else if (f.tension > 24) out.push('is annoyed with them');
  return out.join(', ');
}
export const recall = (w: World, p: Person, about?: string, n = 6) => p.memories.filter(m => !about || m.who.includes(about)).map((m, i) => ({ m, s: m.weight * 4 - (w.day - m.day) * 1.2 + i * .01 })).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.m);

/** Everything one person knows right now, and nothing they don't. */
export function mind(w: World, id: string, about?: string) {
  const p = w.people[id], place = placeOf(w, p.place), near = here(w, id), mates = partnersOf(w, id);
  return [
    `World: ${w.spec.premise}`, w.traditions.length ? `Local traditions: ${w.traditions.join('; ')}.` : '',
    `${p.name} is ${p.age}. ${p.about}`, `Personality: ${character(p)}.`, `Mood: ${p.mood}. What ${p.name} wants most right now: ${p.want}.`,
    mates.length ? `${p.name} is in a relationship with ${mates.map(m => w.people[m].name).join(' and ')}.` : `${p.name} is single.`,
    `It is ${SLOTS[w.slot]}. ${p.name} is at ${place.name}: ${place.about}`,
    near.length ? `Also here: ${near.map(o => `${o.name} (${p.name} ${feeling(w, id, o.id)}${w.notes[`${[id, o.id].sort().join('|')}`] ? '; ' + w.notes[[id, o.id].sort().join('|')] : ''})`).join('; ')}.` : `Nobody else is here.`,
    p.recent.length ? `Most recently ${p.name}: ${p.recent.slice(-3).join('; ')}.` : '',
    `What ${p.name} remembers:\n${recall(w, p, about).map(m => `- ${ago(w, m)}${m.how === 'heard' ? ', heard' : ''}: ${m.text}`).join('\n') || '- nothing much yet'}`,
  ].filter(Boolean).join('\n');
}
