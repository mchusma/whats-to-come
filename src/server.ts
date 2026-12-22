// Local page for playing. Listens on this computer only.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type World, SLOTS, open, save, reset, listWorlds, actionsOf, statusOf, placeOf } from './world.ts';
import { step, talk, act, answer, allowed } from './sim.ts';
import { tell, nudge, createWorld } from './grow.ts';
import { feeling, character, recall, ago } from './words.ts';
import { mode, usage, models } from './models.ts';

const PORT = Number(process.env.PORT ?? 4286);
let w: World = open(process.argv[2] ?? 'the-bay');
export function view(w: World) {
  const acts = Object.entries(actionsOf(w)).filter(([, a]) => a.target === 'person' && a.label);
  return {
    world: w.slug, name: w.spec.name, premise: w.spec.premise, worlds: listWorlds(), mode: mode(), models: models(), usage, day: w.day, slot: SLOTS[w.slot], traditions: w.traditions,
    you: { name: w.people.you.name, place: w.people.you.place, money: w.people.you.money }, places: w.spec.places.map(p => ({ id: p.id, name: p.name, about: p.about, people: Object.values(w.people).filter(x => x.place === p.id && x.id !== 'you').map(x => x.id) })),
    people: Object.fromEntries(Object.values(w.people).filter(p => p.id !== 'you').map(p => [p.id, { name: p.name, age: p.age, about: p.about, character: character(p), want: p.want, mood: p.mood, place: placeOf(w, p.place).name, here: p.place === w.people.you.place, status: statusOf(w, p.id, 'you'), feels: feeling(w, p.id, 'you'), remembers: recall(w, p, 'you', 5).map(m => `${ago(w, m)}: ${m.text}`), talk: p.talk, actions: acts.filter(([k]) => allowed(w, 'you', k, p.id)).map(([k, a]) => ({ id: k, label: a.label })) }])),
    pending: w.pending.map(q => ({ id: q.id, name: w.people[q.from].name, text: actionsOf(w)[q.action].say.replace('{a}', w.people[q.from].name).replace('{b}', w.people.you.name), here: w.people[q.from].place === w.people.you.place })),
    feed: w.feed.slice(-120).map(f => ({ ...f, slot: SLOTS[f.slot], placeName: w.spec.places.find(p => p.id === f.place)?.name ?? '' })),
  };
}
const routes: Record<string, (b: any) => Promise<unknown> | unknown> = {
  next: async () => { const d = w.day; await step(w); if (w.day !== d) await nudge(w); },
  go: b => { if (!w.spec.places.some(p => p.id === b.place)) throw new Error('There is no such place.'); w.people.you.place = b.place; },
  talk: b => talk(w, String(b.to), String(b.text ?? '')), act: b => act(w, String(b.action), String(b.to)), answer: b => answer(w, Number(b.id), !!b.yes),
  tell: b => tell(w, String(b.text ?? '')), world: b => { w = open(String(b.world)); }, reset: () => { w = reset(w.slug); }, create: async b => { w = open(await createWorld(String(b.text ?? ''))); },
};
let queue: Promise<unknown> = Promise.resolve();
const server = createServer((req, res) => {
  const send = (code: number, body: string, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(body); };
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')) return send(403, '{"error":"Local use only"}');
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  if (req.method === 'GET' && path === '/') return send(200, readFileSync(join(import.meta.dirname, 'page.html'), 'utf8'), 'text/html');
  if (req.method === 'GET' && path === '/state') return send(200, JSON.stringify(view(w)));
  const run = Object.hasOwn(routes, path.slice(1)) ? routes[path.slice(1)] : undefined;
  if (req.method !== 'POST' || !run) return send(404, '{"error":"Not found"}');
  if (!req.headers['content-type']?.startsWith('application/json')) return send(415, '{"error":"Send JSON"}');
  let raw = ''; req.on('data', c => { raw += c; if (raw.length > 20000) req.destroy(); });
  req.on('end', () => { queue = queue.then(async () => { try { await run(raw ? JSON.parse(raw) : {}); save(w); send(200, JSON.stringify(view(w))); } catch (e) { send(400, JSON.stringify({ error: (e as Error).message, state: view(w) })); } }); });
});
if (import.meta.main) server.listen(PORT, '127.0.0.1', () => console.log(`${w.spec.name} is running at http://localhost:${PORT} (${mode()})`));
