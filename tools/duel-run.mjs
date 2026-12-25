// Nur Kriegführung: neue gegen alte KI in vielen gleichzeitigen Zweikämpfen (SEEDS, DAYS, WORLDS, VERBOSE=1)
import { bundle, pool } from './arena-pool.mjs';
const { DEFAULT_PARAMS } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs'));
const seeds = (process.env.SEEDS ?? '1,2,3').split(','), days = Number(process.env.DAYS ?? 500), worlds = (process.env.WORLDS ?? 'equal,modern').split(',');
const p = await pool(), jobs = [];
for (const mode of worlds) for (const seed of seeds) for (const flip of [0, 1]) jobs.push({ duel: true, a: DEFAULT_PARAMS, b: null, seed: Number(seed), flip, days, mode });
const r = await p.run(jobs); p.close();
const sum = {};
r.forEach((x, i) => {
  const m = (sum[jobs[i].mode] ??= []); m.push(x);
  if (process.env.VERBOSE) console.log(jobs[i].mode, jobs[i].seed, jobs[i].flip, x.detail.join(', '));
});
for (const [k, l] of Object.entries(sum)) { const m = (f) => (l.reduce((a, x) => a + x[f], 0) / l.length).toFixed(3); console.log(`${k}: Gebiet ${m('score')}  Hauptstädte neu ${m('capA')} alt ${m('capB')}  (${l[0].pairs} Paare × ${l.length})  je Lauf ${l.map((x) => x.score.toFixed(2)).join(' ')}`); }
