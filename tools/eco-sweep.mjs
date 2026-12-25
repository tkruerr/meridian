// Haushalt: einzelne Werte im Frieden gegen die Startwerte messen. node tools/eco-sweep.mjs "res1=20,res2=80" "payback=0.0001"  (SEEDS, YEARS, WORLDS)
import { bundle, pool } from './arena-pool.mjs';
const { DEFAULT_PARAMS } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs'));
const seeds = (process.env.SEEDS ?? '1').split(',').map(Number), days = 365 * Number(process.env.YEARS ?? 8), worlds = (process.env.WORLDS ?? 'modern').split(',');
const sets = process.argv.slice(2), p = await pool(), jobs = [];
for (const x of sets) for (const seed of seeds) for (const mode of worlds) for (const flip of [0, 1]) jobs.push({ x, a: x === 'alt' ? null : { ...DEFAULT_PARAMS, ...Object.fromEntries(x.split(',').filter((y) => y.includes('=')).map((y) => [y.split('=')[0], Number(y.split('=')[1])])) }, b: DEFAULT_PARAMS, seed, flip, days, mode, aggr: 0 });
const r = await p.run(jobs); p.close();
for (const x of sets) { const l = r.filter((_, i) => jobs[i].x === x), m = (f) => (l.reduce((a, y) => a + y[f], 0) / l.length).toFixed(3); console.log(`${x}: Einkommen ${m('income')} Forschung ${m('tech')} Heer ${m('army')} gesamt ${m('eco')}`); }
