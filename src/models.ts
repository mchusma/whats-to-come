// The only file that talks to models. Jev decides, DeepSeek speaks. Both go through OpenRouter.
import { join } from 'node:path';
try { process.loadEnvFile(join(import.meta.dirname, '../.env')); } catch { /* no .env: run on stand-ins */ }

export type Question = { type: 'choice'; instructions: string; criteria: Record<string, string>; lean?: Record<string, number> } | { type: 'noul'; instructions: string; lean?: number };
export type Answer = { p: Record<string, number>; standIn: boolean };
export const usage = { spent: 0, decisions: 0, words: 0, standIns: 0, lastError: '' };
const BASE = 'https://openrouter.ai/api/v1';
const key = () => process.env.OPENROUTER_API_KEY?.trim() ?? '';
const cap = () => { const n = Number(process.env.MAX_SPEND ?? 1); return Number.isFinite(n) && n >= 0 ? n : 1; };
export const models = () => ({ jev: process.env.JEV_MODEL || 'typesafe/jev-1.16', talk: process.env.TALK_MODEL || 'deepseek/deepseek-v4.1-flash-1214', story: process.env.STORY_MODEL || 'deepseek/deepseek-v4.1-flash-1214' });
export const live = () => !!key() && usage.spent < cap();
export const mode = () => !key() ? 'stand-in' : live() ? 'live' : 'budget reached';

async function post(path: string, body: unknown, ms: number): Promise<any> {
  for (let attempt = 0; ; attempt++) {
    let res: Response | undefined, note = '';
    try { res = await fetch(BASE + path, { method: 'POST', headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) }); }
    catch (e) { note = (e as Error).name === 'TimeoutError' ? 'timed out' : 'network error'; }
    if (res?.ok) { const j: any = await res.json(); if (j.error) throw new Error(String(j.error.message ?? 'model error').slice(0, 200)); usage.spent += Number(j.usage?.cost) || 0; return j; }
    if (res) note = `${res.status} ${(await res.text()).slice(0, 200)}`;
    if (attempt >= 2 || (res && res.status !== 429 && res.status < 500)) throw new Error(note);
    await new Promise(r => setTimeout(r, 400 * 2 ** attempt));
  }
}

/** Crude trait-weighted guesses so the game runs with no key. They prove the plumbing, not the personalities. */
function standIn(q: Question): Answer {
  if (q.type === 'noul') { const p = 1 / (1 + Math.exp(-(q.lean ?? 0))); return { p: { yes: p, no: 1 - p }, standIn: true }; }
  const e = Object.keys(q.criteria).map(k => [k, Math.exp(q.lean?.[k] ?? 0)] as const), sum = e.reduce((s, x) => s + x[1], 0);
  return { p: Object.fromEntries(e.map(([k, v]) => [k, v / sum])), standIn: true };
}
export async function decide(state: string, questions: Record<string, Question>): Promise<Record<string, Answer>> {
  const out: Record<string, Answer> = {}; let answers: any = {};
  if (live()) {
    const clean = Object.fromEntries(Object.entries(questions).map(([k, { lean, ...q }]) => [k, q]));
    try { answers = (await post('/decisions', { model: models().jev, state, questions: clean }, 15000)).answers ?? {}; } catch (e) { usage.lastError = `Jev: ${(e as Error).message}`; }
  }
  for (const [k, q] of Object.entries(questions)) {
    const a = answers[k];
    if (q.type === 'noul' && a?.type === 'noul' && Number.isFinite(a.noul)) out[k] = { p: { yes: a.noul, no: 1 - a.noul }, standIn: false };
    else if (q.type === 'choice' && a?.type === 'choice') {
      const p = Object.fromEntries(Object.keys(q.criteria).map(o => [o, Math.max(0, Number(a.probabilities?.[o]) || 0)])), sum = Object.values(p).reduce((s, v) => s + v, 0);
      out[k] = sum > 0 ? { p: Object.fromEntries(Object.entries(p).map(([o, v]) => [o, v / sum])), standIn: false } : standIn(q);
    } else out[k] = standIn(q); // refused, missing, or offline
    if (out[k].standIn) usage.standIns++; else usage.decisions++;
  }
  return out;
}
export function pick(p: Record<string, number>, roll: number): string {
  const all = Object.entries(p).sort((a, b) => b[1] - a[1]), e = all.filter(x => x[1] >= .02), use = e.length ? e : all; let r = roll * use.reduce((s, x) => s + x[1], 0);
  for (const [k, v] of use) { r -= v; if (r <= 0) return k; } return use[0][0];
}
export async function write(system: string, user: string, opts: { schema?: object; max?: number; think?: boolean } = {}): Promise<string | null> {
  if (!live()) return null;
  try {
    const j = await post('/chat/completions', {
      model: opts.schema ? models().story : models().talk, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: opts.max ?? 220, temperature: .9,
      reasoning: { enabled: !!opts.think }, provider: { data_collection: 'deny', ...(opts.schema ? { require_parameters: true } : {}) },
      ...(opts.schema ? { response_format: { type: 'json_schema', json_schema: { name: 'world_change', strict: true, schema: opts.schema } } } : {}),
    }, opts.schema ? 120000 : 30000);
    const c = j.choices?.[0]; if (c?.finish_reason === 'length' && opts.schema) throw new Error('the answer was cut off');
    usage.words++; return c?.message?.content?.trim() || null;
  } catch (e) { usage.lastError = `Writer: ${(e as Error).message}`; return null; }
}
