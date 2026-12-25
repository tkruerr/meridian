// Trainierte Werte (tools/cache/ai-train.json) gegen die Vorgabe, auf Welten, die das Training nicht gesehen hat. (SEEDS, YEARS)
import fs from 'node:fs';
import { bundle, pool } from './arena-pool.mjs';
const { DEFAULT_PARAMS } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs'));
const st = JSON.parse(fs.readFileSync(process.env.OUT ?? 'tools/cache/ai-train.json', 'utf8')), a = { ...DEFAULT_PARAMS, ...st.params };
const seeds = (process.env.SEEDS ?? '1,2,3,4,5,6').split(',').map(Number), years = Number(process.env.YEARS ?? 0), p = await pool(), jobs = [];
for (const b of [DEFAULT_PARAMS, null]) for (const seed of seeds) for (const flip of [0, 1]) for (const mode of ['equal', 'modern']) jobs.push(years ? { b, a, seed, flip, days: 365 * years, mode, aggr: 1.6 } : { duel: true, b, a, seed, flip, days: 500, mode });
const r = await p.run(jobs); p.close();
for (const b of [DEFAULT_PARAMS, null]) { const l = r.filter((_, i) => jobs[i].b === b).map((x) => x.score), m = l.reduce((x, y) => x + y) / l.length; console.log(`Gen ${st.gen} gegen ${b ? 'Vorgabe' : 'alt'}: ${m.toFixed(3)} ± ${Math.sqrt(l.reduce((x, y) => x + (y - m) ** 2, 0) / l.length / (l.length - 1)).toFixed(3)}`); }
