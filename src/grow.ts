// How worlds expand: a sentence becomes places, people and memories, checked before anything is added.
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { type World, type WorldSpec, WORLDS_DIR, TRAITS, problems, slugify, makePerson } from './world.ts';
import { write, live } from './models.ts';

const S = { type: 'string' }, N = { type: 'number' };
const obj = (properties: Record<string, object>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const list = (items: object) => ({ type: 'array', items });
const THING = obj({ id: S, about: S, use: S }), PLACE = obj({ id: S, name: S, about: S, things: list(THING) });
const RESIDENT = obj({ id: S, name: S, age: N, place: S, about: S, want: S, later: list(S), traits: obj(Object.fromEntries(TRAITS.map(t => [t, N]))) });
const PATCH = obj({ news: S, places: list(PLACE), residents: list(RESIDENT), traditions: list(S), wants: list(obj({ resident: S, want: S })), memories: list(obj({ resident: S, text: S })) });
const SPEC = obj({ name: S, premise: S, tone: S, you: obj({ name: S, age: N, about: S, place: S, money: N }), places: list(PLACE), residents: list(RESIDENT), bonds: list(obj({ a: S, b: S, closeness: N, spark: N, tension: N, note: S })) });
const HOW = `Ids are short lowercase_words, unique. Every resident is an adult (18+). Traits are 0 to 10 and should differ sharply between people. A thing's "use" finishes the sentence "Teo ..." in the present tense, e.g. "plays the piano badly". "want" finishes "wants to ...". Give people contradictions and wants that collide. No real people or existing characters.`;

export type Patch = { news: string; places: any[]; residents: any[]; traditions: string[]; wants: { resident: string; want: string }[]; memories: { resident: string; text: string }[] };
const asSpec = (w: World): WorldSpec => ({ ...w.spec, residents: Object.values(w.people).filter(p => p.id !== 'you').map(({ home, ...p }) => ({ ...p, place: home })) });

/** Adds a change only if the whole world is still valid afterwards. Existing facts are never overwritten. */
export function applyPatch(w: World, x: Patch, limit = { places: 2, residents: 3 }): string {
  const places = (x.places ?? []).slice(0, limit.places).map(p => ({ id: p.id, name: p.name, about: p.about, things: (p.things ?? []).slice(0, 4).map((t: any) => ({ id: t.id, about: t.about, use: t.use })) }));
  const residents = (x.residents ?? []).slice(0, limit.residents).map(r => ({ id: r.id, name: r.name, age: r.age, place: r.place, about: r.about, want: r.want, later: (r.later ?? []).slice(0, 4).map(String), traits: r.traits }));
  const next = asSpec(w); const bad = problems({ ...next, places: [...next.places, ...places], residents: [...next.residents, ...residents] });
  if (bad.length) throw new Error(`That change didn't fit the world: ${bad.slice(0, 3).join('; ')}`);
  w.spec.places.push(...places); for (const r of residents) w.people[r.id] = makePerson(r);
  w.traditions = [...new Set([...w.traditions, ...(x.traditions ?? []).slice(0, 2).map(t => String(t).slice(0, 160))])].slice(-10);
  for (const c of (x.wants ?? []).slice(0, 3)) if (c.resident !== 'you' && w.people[c.resident] && c.want) { w.people[c.resident].want = String(c.want).slice(0, 200); w.people[c.resident].progress = 0; }
  for (const m of (x.memories ?? []).slice(0, 8)) if (w.people[m.resident] && m.text) w.people[m.resident].memories.push({ day: w.day, slot: w.slot, text: String(m.text).slice(0, 240), weight: 3, who: [m.resident], how: 'lived' });
  const news = String(x.news || 'Something changed.').slice(0, 500);
  w.feed.push({ id: w.nextId++, day: w.day, slot: w.slot, place: places[0]?.id ?? w.people.you.place, text: news, weight: 5, who: [] }); return news;
}
const brief = (w: World) => `World: ${w.spec.name}. ${w.spec.premise}\nTone: ${w.spec.tone}\nPlaces: ${w.spec.places.map(p => `${p.id} (${p.name})`).join(', ')}\nPeople: ${Object.values(w.people).map(p => `${p.id} (${p.name}, ${p.age}, wants to ${p.want})`).join('; ')}\nTraditions: ${w.traditions.join('; ') || 'none'}\nRecent events:\n${w.feed.filter(f => f.weight >= 2).slice(-25).map(f => `- day ${f.day}: ${f.text}`).join('\n') || '- none'}`;
const need = () => { if (!live()) throw new Error('This needs a live model. Add your OpenRouter key to prototype/.env and restart.'); };
async function json(system: string, user: string, schema: object, max: number) { const t = await write(system, user, { schema, max, think: true }); if (!t) throw new Error('The storyteller did not answer. Try again.'); try { return JSON.parse(t); } catch { throw new Error('The storyteller sent something unreadable. Try again.'); } }

/** The player tells their story and the world grows to fit it. */
export async function tell(w: World, story: string) {
  need(); story = story.trim().slice(0, 1200); if (!story) throw new Error('Write a sentence or two first.');
  const x = await json(`You are the storyteller of a life simulation. Turn what the player says into a small, concrete change to the world. ${HOW} Add only what the story needs, at most 2 places and 3 residents. Not everyone should welcome the change: give somebody a mixed reaction as a memory. Never decide the player's feelings or force any resident to love anyone. "news" is one or two sentences, in the world's tone. Use existing ids when you mean existing places or people.`, `${brief(w)}\n\nThe player says: <story>${story.replace(/[<>]/g, '')}</story>`, PATCH, 5000);
  return applyPatch(w, x);
}
/** Once a day the storyteller nudges things along. It suggests wants and news, and never dictates actions. */
export async function nudge(w: World) {
  if (!live()) return null;
  try { return applyPatch(w, await json(`You are the storyteller of a life simulation. Look at what has happened and give the next day one gentle push: pay off something earlier, or make two people's wants collide. ${HOW} Usually add no places and no residents. Change at most 2 wants. "news" is one sentence about something small that happened overnight. Never decide the player's feelings.`, brief(w), PATCH, 4000), { places: 0, residents: w.day % 4 === 0 ? 1 : 0 }); } catch { return null; }
}
/** Makes a whole new world file from a description. */
export async function createWorld(idea: string): Promise<string> {
  need(); idea = idea.trim().slice(0, 1200); if (!idea) throw new Error('Describe the world first.');
  const x = await json(`You design worlds for a relationship-driven life simulation. ${HOW} Make 4 to 6 places with 1 to 2 things each, 5 to 7 residents, and 6 to 10 bonds (closeness, spark and tension 0 to 100). The player's id is "you"; give them an ordinary first name, write {you} wherever you mention them, and include bonds with them. Include at least one budding romance, one old hurt and one odd friendship.`, `Design a world from this idea: <idea>${idea.replace(/[<>]/g, '')}</idea>`, SPEC, 9000);
  const bad = problems(x); if (bad.length) throw new Error(`The new world had problems, so it wasn't saved: ${bad.slice(0, 4).join('; ')}`);
  let slug = slugify(x.name).replace(/_/g, '-'); const base = slug; for (let i = 2; existsSync(join(WORLDS_DIR, slug + '.json')); i++) slug = `${base}-${i}`;
  writeFileSync(join(WORLDS_DIR, slug + '.json'), JSON.stringify(x, null, 1)); return slug;
}
