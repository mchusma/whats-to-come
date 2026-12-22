// World data: loading, checking, and the plain facts the game owns.
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export type Status = 'none' | 'family' | 'dating' | 'living together' | 'married' | 'exes';
export type Feeling = { closeness: number; spark: number; tension: number };
export type Effect = Partial<Feeling> & { mood?: string; status?: Status; want?: number };
export type Outcome = { say: string; effect?: Effect };
export type Action = {
  target: 'none' | 'thing' | 'place' | 'person'; about: string; say: string; label?: string; romance?: boolean;
  base?: number; lean?: Record<string, number>; cost?: number; weight?: number; effect?: Effect; self?: Effect;
  needs?: { closeness?: number; spark?: number; tension?: number; anyTension?: number; status?: Status[]; news?: boolean };
  asks?: string; yes?: Outcome; no?: Outcome;
};
export type Thing = { id: string; about: string; use: string };
export type Place = { id: string; name: string; about: string; things: Thing[] };
export type Traits = { warmth: number; boldness: number; jealousy: number; playfulness: number; restlessness: number };
export type ResidentSpec = { id: string; name: string; age: number; place: string; about: string; want: string; later?: string[]; traits: Traits; romance?: boolean };
export type Bond = { a: string; b: string; status?: Status; note?: string; back?: Partial<Feeling> } & Partial<Feeling>;
export type WorldSpec = {
  name: string; premise: string; tone: string; you: { name: string; age: number; about: string; place: string; money: number };
  places: Place[]; actions?: Record<string, Action>; residents: ResidentSpec[]; bonds?: Bond[]; traditions?: string[];
};
export type Memory = { day: number; slot: number; text: string; weight: number; who: string[]; how: 'lived' | 'saw' | 'heard'; romance?: [string, string] };
export type Person = ResidentSpec & { home: string; mood: string; money: number; progress: number; recent: string[]; memories: Memory[]; talk: { me: boolean; text: string }[] };
export type FeedItem = { id: number; day: number; slot: number; place: string; text: string; scene?: string; weight: number; who: string[]; odds?: { label: string; p: number }[]; reply?: { label: string; p: number }[]; standIn?: boolean };
export type World = {
  slug: string; spec: Omit<WorldSpec, 'residents' | 'bonds'>; day: number; slot: number; rng: number; nextId: number;
  people: Record<string, Person>; feelings: Record<string, Feeling>; status: Record<string, Status>; notes: Record<string, string>;
  feed: FeedItem[]; pending: { id: number; from: string; action: string }[]; traditions: string[];
};

export const SLOTS = ['morning', 'midday', 'afternoon', 'evening', 'night'];
export const TRAITS = ['warmth', 'boldness', 'jealousy', 'playfulness', 'restlessness'] as const;
export const COUPLE: Status[] = ['dating', 'living together', 'married'];
const STATUSES: Status[] = ['none', 'family', 'exes', ...COUPLE];
const root = join(import.meta.dirname, '..');
export const WORLDS_DIR = join(root, 'worlds');
const SAVES = process.env.SAVES_DIR ?? join(root, 'saves');
export const BASE_ACTIONS: Record<string, Action> = JSON.parse(readFileSync(join(root, 'content/actions.json'), 'utf8'));

const ID = /^[a-z][a-z0-9_]{0,39}$/;
export const slugify = (s: string) => (s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '_').replace(/^[^a-z]+|_+$/g, '').slice(0, 36)) || 'new';

/** Returns every problem in plain words, so someone writing a world by hand can fix it. */
export function problems(w: any): string[] {
  const out: string[] = [];
  const str = (v: any, at: string, max = 700) => { if (typeof v !== 'string' || !v.trim()) out.push(`${at} is missing`); else if (v.length > max) out.push(`${at} is longer than ${max} characters`); };
  if (!w || typeof w !== 'object') return ['The world file is not a JSON object'];
  str(w.name, 'name', 80); str(w.premise, 'premise', 1500); str(w.tone, 'tone', 800);
  const places = Array.isArray(w.places) ? w.places : []; const people = Array.isArray(w.residents) ? w.residents : [];
  if (!places.length) out.push('A world needs at least one place');
  if (people.length < 2) out.push('A world needs at least two residents');
  const placeIds = new Set<string>(), thingIds = new Set<string>(), ids = new Set<string>(['you']);
  for (const p of places) {
    if (!ID.test(p?.id ?? '')) out.push(`Place id "${p?.id}" must be lowercase letters, numbers and underscores`);
    if (placeIds.has(p.id)) out.push(`Two places share the id "${p.id}"`); placeIds.add(p.id);
    str(p.name, `Name of place "${p.id}"`, 80); str(p.about, `About for place "${p.id}"`);
    for (const t of p.things ?? []) { if (!ID.test(t?.id ?? '')) out.push(`Thing id "${t?.id}" in "${p.id}" is not valid`); if (thingIds.has(t.id)) out.push(`Two things share the id "${t.id}"`); thingIds.add(t.id); str(t.about, `About for thing "${t.id}"`); str(t.use, `Use for thing "${t.id}"`); }
  }
  for (const r of people) {
    if (!ID.test(r?.id ?? '')) out.push(`Resident id "${r?.id}" must be lowercase letters, numbers and underscores`);
    if (ids.has(r.id)) out.push(`Resident id "${r.id}" is already used`); ids.add(r.id);
    str(r.name, `Name of resident "${r.id}"`, 60); str(r.about, `About for "${r.id}"`); str(r.want, `Want for "${r.id}"`, 200);
    if (!Number.isFinite(r.age) || r.age < 18) out.push(`${r.name ?? r.id} must be an adult (18 or older)`);
    if (!placeIds.has(r.place)) out.push(`${r.name ?? r.id} lives in "${r.place}", which is not a place`);
    for (const t of TRAITS) { const v = r.traits?.[t]; if (!Number.isFinite(v) || v < 0 || v > 10) out.push(`${r.name ?? r.id} needs ${t} from 0 to 10`); }
  }
  if (!w.you || !placeIds.has(w.you.place)) out.push('"you" needs a starting place that exists');
  if (w.you) str(w.you.name, 'Name of "you"', 60);
  if (w.you && (!Number.isFinite(w.you.age) || w.you.age < 18)) out.push('"you" must be an adult (18 or older)');
  if (w.you && (!Number.isFinite(w.you.money) || w.you.money < 0)) out.push('"you" needs money of 0 or more');
  for (const b of w.bonds ?? []) {
    if (!ids.has(b.a) || !ids.has(b.b) || b.a === b.b) out.push(`Bond between "${b.a}" and "${b.b}" does not match two residents`);
    if (b.status && !STATUSES.includes(b.status)) out.push(`Bond status "${b.status}" is not known`);
    for (const f of [b, b.back ?? {}] as any[]) for (const k of ['closeness', 'spark', 'tension']) if (f[k] !== undefined && !(f[k] >= 0 && f[k] <= 100)) out.push(`${k} between ${b.a} and ${b.b} must be 0 to 100`);
  }
  for (const [k, a] of Object.entries<any>(w.actions ?? {})) {
    if (!ID.test(k)) out.push(`Action id "${k}" is not valid`);
    if (!['none', 'thing', 'place', 'person'].includes(a?.target)) out.push(`Action "${k}" needs a target of none, thing, place or person`);
    str(a?.about, `About for action "${k}"`); str(a?.say, `Say for action "${k}"`);
    if (a?.asks && (!a.yes?.say || !a.no?.say)) out.push(`Action "${k}" asks a question, so it needs yes and no outcomes`);
  }
  return out;
}

export const listWorlds = () => readdirSync(WORLDS_DIR).filter(f => /^[a-z0-9-]+\.json$/.test(f)).map(f => f.slice(0, -5)).sort();
export function readSpec(slug: string): WorldSpec {
  if (!listWorlds().includes(slug)) throw new Error(`There is no world called "${slug}". Available: ${listWorlds().join(', ')}`);
  let spec: any; try { spec = JSON.parse(readFileSync(join(WORLDS_DIR, slug + '.json'), 'utf8')); } catch (e) { throw new Error(`worlds/${slug}.json is not valid JSON: ${(e as Error).message}`); }
  const bad = problems(spec); if (bad.length) throw new Error(`worlds/${slug}.json has problems:\n- ${bad.join('\n- ')}`);
  return spec;
}

export const pair = (a: string, b: string) => [a, b].sort().join('|');
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
export function feel(w: World, a: string, b: string): Feeling { return w.feelings[`${a}>${b}`] ??= { closeness: 8, spark: 0, tension: 0 }; }
export function shift(w: World, a: string, b: string, e: Effect = {}, scale = 1) {
  const f = feel(w, a, b);
  for (const k of ['closeness', 'spark', 'tension'] as const) if (e[k]) f[k] = clamp(f[k] + e[k]! * scale);
  if (!canRomance(w, a, b)) f.spark = 0;
}
export const statusOf = (w: World, a: string, b: string): Status => w.status[pair(a, b)] ?? 'none';
export const canRomance = (w: World, a: string, b: string) => statusOf(w, a, b) !== 'family' && w.people[a]?.romance !== false && w.people[b]?.romance !== false && a !== b;
export const partnersOf = (w: World, id: string) => Object.keys(w.people).filter(o => o !== id && COUPLE.includes(statusOf(w, id, o)));
export const here = (w: World, id: string) => Object.values(w.people).filter(p => p.id !== id && p.place === w.people[id].place);
export const placeOf = (w: World, id: string) => w.spec.places.find(p => p.id === id)!;
export const actionsOf = (w: World): Record<string, Action> => ({ ...BASE_ACTIONS, ...(w.spec.actions ?? {}) });

export function rand(w: World) { w.rng = (w.rng + 0x6d2b79f5) | 0; let t = Math.imul(w.rng ^ (w.rng >>> 15), 1 | w.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

export function makePerson(r: ResidentSpec, money = 200): Person { return { ...r, home: r.place, mood: 'content', money, progress: 0, recent: [], memories: [], talk: [] }; }
export function start(slug: string, spec: WorldSpec, seed = 7): World {
  // {you} in a world file becomes the player's name, so models never see an ambiguous "you".
  const { residents, bonds = [], ...rest }: WorldSpec = JSON.parse(JSON.stringify(spec).replaceAll('{you}', JSON.stringify(spec.you.name).slice(1, -1)));
  const w: World = { slug, spec: rest, day: 1, slot: 0, rng: seed, nextId: 1, people: {}, feelings: {}, status: {}, notes: {}, feed: [], pending: [], traditions: rest.traditions ?? [] };
  w.people.you = makePerson({ id: 'you', want: 'work out what to do with a life like this', traits: { warmth: 5, boldness: 5, jealousy: 5, playfulness: 5, restlessness: 5 }, ...rest.you }, rest.you.money);
  for (const r of residents) w.people[r.id] = makePerson(r);
  for (const b of bonds) {
    if (b.status) w.status[pair(b.a, b.b)] = b.status; if (b.note) w.notes[pair(b.a, b.b)] = b.note;
    const f = { closeness: b.closeness ?? 8, spark: b.spark ?? 0, tension: b.tension ?? 0 };
    w.feelings[`${b.a}>${b.b}`] = { ...f }; w.feelings[`${b.b}>${b.a}`] = { ...f, ...b.back };
  }
  return w;
}
const savePath = (slug: string) => join(SAVES, slug + '.json');
export function save(w: World) { mkdirSync(SAVES, { recursive: true }); writeFileSync(savePath(w.slug), JSON.stringify(w)); }
export function open(slug: string): World { const spec = readSpec(slug); return existsSync(savePath(slug)) ? JSON.parse(readFileSync(savePath(slug), 'utf8')) : start(slug, spec, Date.now() | 0); }
export function reset(slug: string): World { readSpec(slug); rmSync(savePath(slug), { force: true }); return open(slug); }
