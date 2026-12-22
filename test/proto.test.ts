import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
process.env.SAVES_DIR = mkdtempSync(join(tmpdir(), 'wtc-'));
const W = await import('../src/world.ts'), Sim = await import('../src/sim.ts'), M = await import('../src/models.ts'), G = await import('../src/grow.ts'), V = await import('../src/server.ts');
process.env.OPENROUTER_API_KEY = ''; process.env.MAX_SPEND = '1';
const realFetch = globalThis.fetch; afterEach(() => { globalThis.fetch = realFetch; process.env.OPENROUTER_API_KEY = ''; process.env.MAX_SPEND = '1'; });
const empty = { news: 'n', places: [], residents: [], traditions: [], wants: [], memories: [] };
const mock = (over: (body: any, url: string) => any) => { const calls: any[] = []; globalThis.fetch = (async (url: any, init: any) => { const b = JSON.parse(init.body); calls.push({ url: String(url), b, h: init.headers }); return Response.json(over(b, String(url))); }) as any; process.env.OPENROUTER_API_KEY = 'test-secret-key'; return calls; };
const jev = (choose: (k: string, q: any) => string) => (b: any, url: string) => url.endsWith('/decisions') ? { answers: Object.fromEntries(Object.entries<any>(b.questions).map(([k, q]) => [k, q.type === 'noul' ? { type: 'noul', noul: .01 } : { type: 'choice', choice: choose(k, q), probabilities: { [choose(k, q)]: 1 } }])), usage: { cost: .0001 } } : { choices: [{ message: { content: 'Hello you.' }, finish_reason: 'stop' }], usage: { cost: .0002 } };

for (const slug of ['the-bay', 'overtime']) test(`${slug}: three weeks stay consistent across seeds`, async () => {
  for (const seed of [1, 2, 3]) {
    const spec = W.readSpec(slug), w = W.start(slug, spec, seed), family = Object.entries(w.status).filter(([, s]) => s === 'family').map(([k]) => k);
    while (w.day <= 21) { const n = w.day * 10 + w.slot; await Sim.step(w); assert.ok(w.day * 10 + w.slot > n); }
    for (const p of Object.values(w.people)) { assert.ok(p.money >= 0); assert.ok(w.spec.places.some(x => x.id === p.place)); assert.ok(p.memories.length <= 60); }
    for (const f of Object.values(w.feelings)) for (const v of Object.values(f)) assert.ok(v >= 0 && v <= 100);
    for (const k of family) { assert.equal(w.status[k], 'family'); const [a, b] = k.split('|'); assert.equal(W.feel(w, a, b).spark, 0); }
    for (const [k, s] of Object.entries(w.status)) if (k.split('|').includes('you')) assert.ok(!W.COUPLE.includes(s), 'nobody couples up with the player without asking');
  }
});
test('a broken world explains every problem', () => {
  const s: any = W.readSpec('the-bay'); s.residents[0].age = 12; s.residents[1].place = 'atlantis'; s.places[1].id = s.places[0].id;
  const p = W.problems(s).join('\n'); assert.match(p, /Nell must be an adult/); assert.match(p, /"atlantis", which is not a place/); assert.match(p, /share the id/);
  assert.throws(() => W.readSpec('../package'), /no world called/);
});
test('Jev request matches the documented shape, and its answer is obeyed', async () => {
  const w = W.start('the-bay', W.readSpec('the-bay')), calls = mock(jev((_k, q) => Object.keys(q.criteria).find(k => k === 'rest') ?? Object.keys(q.criteria)[0]));
  const feed = await Sim.step(w); assert.equal(feed.length, 6); assert.ok(feed.every(f => /nothing in particular/.test(f.text) && !f.standIn));
  const c = calls[0]; assert.equal(c.url, 'https://openrouter.ai/api/v1/decisions'); assert.deepEqual(Object.keys(c.b).sort(), ['model', 'questions', 'state']); assert.equal(typeof c.b.state, 'string');
  assert.deepEqual(Object.keys(c.b.questions.act).sort(), ['criteria', 'instructions', 'type']); assert.ok(Object.keys(c.b.questions.act.criteria).length <= 24); assert.equal(c.h.Authorization, 'Bearer test-secret-key');
});
test('a no from Jev stays a no, however charming the writing', async () => {
  const w = W.start('the-bay', W.readSpec('the-bay')); w.people.you.place = 'second_cup'; w.feelings['you>odessa'] = { closeness: 90, spark: 90, tension: 0 };
  const calls = mock(jev((k, q) => k === 'intent' ? 'couple' : k === 'reply' ? 'no' : Object.keys(q.criteria)[0]));
  await Sim.talk(w, 'odessa', 'Be with me?'); assert.equal(W.statusOf(w, 'you', 'odessa'), 'none');
  const writer = calls.find(c => c.url.endsWith('/chat/completions')); assert.match(JSON.stringify(writer.b.messages), /does NOT agree/); assert.equal(writer.b.reasoning.enabled, false);
});
test('refused or broken answers fall back instead of stopping the game', async () => {
  const w = W.start('the-bay', W.readSpec('the-bay')); mock(b => ({ answers: Object.fromEntries(Object.keys(b.questions ?? {}).map(k => [k, { type: 'refusal' }])), usage: { cost: 0 } }));
  assert.ok((await Sim.step(w)).every(f => f.standIn));
});
test('spending stops at the limit', async () => {
  const w = W.start('the-bay', W.readSpec('the-bay')); process.env.MAX_SPEND = '0'; const calls = mock(() => ({})); await Sim.step(w); assert.equal(calls.length, 0); assert.equal(M.mode(), 'budget reached');
});
test('residents must ask the player, and the player decides', async () => {
  for (const yes of [true, false]) {
    const w = W.start('the-bay', W.readSpec('the-bay')); w.people.you.place = 'second_cup'; w.feelings['odessa>you'] = { closeness: 80, spark: 80, tension: 0 };
    await Sim.perform(w, 'odessa', 'couple', 'you'); assert.equal(W.statusOf(w, 'you', 'odessa'), 'none'); assert.equal(w.pending.length, 1);
    await Sim.answer(w, w.pending[0].id, yes); assert.equal(W.statusOf(w, 'you', 'odessa'), yes ? 'dating' : 'none');
  }
});
test('family can never be romanced', async () => {
  const w = W.start('the-bay', W.readSpec('the-bay')); w.people.you.place = 'nells_porch'; w.feelings['you>nell'] = { closeness: 99, spark: 99, tension: 0 };
  for (const a of ['flirt', 'date', 'kiss', 'couple']) await assert.rejects(Sim.act(w, a, 'nell'));
});
test('a partner who hears about a kiss is hurt', async () => {
  const w = W.start('the-bay', W.readSpec('the-bay')); w.status[W.pair('odessa', 'teo')] = 'dating'; w.people.bo.place = 'second_cup'; w.feelings['odessa>bo'] = { closeness: 90, spark: 90, tension: 0 };
  mock(jev((_k, q) => 'yes' in q.criteria ? 'yes' : Object.keys(q.criteria)[0])); const before = W.feel(w, 'teo', 'odessa').tension; await Sim.perform(w, 'odessa', 'kiss', 'bo'); assert.ok(W.feel(w, 'teo', 'odessa').tension > before + 15);
});
test('worlds grow safely, all or nothing', () => {
  const w = W.start('the-bay', W.readSpec('the-bay')), r = { id: 'aria', name: 'Aria', age: 40, place: 'song_town', about: 'Sings.', want: 'hold one note', later: [], traits: { warmth: 5, boldness: 9, jealousy: 2, playfulness: 7, restlessness: 5 } }, p = { id: 'song_town', name: 'Song Town', about: 'Nobody talks.', things: [] };
  assert.throws(() => G.applyPatch(w, { ...empty, places: [p], residents: [{ ...r, age: 15 }] }), /adult/); assert.equal(w.spec.places.length, 6);
  assert.throws(() => G.applyPatch(w, { ...empty, residents: [{ ...r, id: 'nell', place: 'deep_end' }] }), /already used/);
  G.applyPatch(w, { ...empty, places: [p], residents: [r] }); assert.equal(w.people.aria.place, 'song_town'); assert.ok(Sim.allowed(w, 'nell', 'go', 'song_town'));
});
test('the page never receives the key', () => { process.env.OPENROUTER_API_KEY = 'test-secret-key'; assert.ok(!JSON.stringify(V.view(W.start('the-bay', W.readSpec('the-bay')))).includes('test-secret-key')); });
