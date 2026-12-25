// Neue gegen alte KI: npm run ai:arena   (SEEDS=1,2,3 YEARS=6 WORLDS=modern,equal)
import { bundle, pool } from './arena-pool.mjs';
const { DEFAULT_PARAMS } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs'));
const seeds = (process.env.SEEDS ?? '1,2').split(','), years = Number(process.env.YEARS ?? 4), worlds = (process.env.WORLDS ?? 'modern').split(',');
const p = await pool(), jobs = [];
for (const mode of worlds) for (const seed of seeds) for (const flip of [0, 1]) jobs.push({ a: DEFAULT_PARAMS, b: null, seed: Number(seed), flip, days: Math.round(365 * years), mode });
const r = await p.run(jobs); p.close();
const f = (x) => (x >= 0 ? '+' : '') + x.toFixed(3);
r.forEach((x, i) => console.log(`${jobs[i].mode} ${jobs[i].seed}/${jobs[i].flip}: Wertung ${f(x.score)}  Einwohner ${f(x.land)}  Einkommen ${f(x.income)}  Heer ${f(x.army)}  lebend ${f(x.alive)}  Kriege ${x.wars}  ${x.ms.toFixed(1)} ms/Tag`));
const m = (k) => f(r.reduce((a, x) => a + x[k], 0) / r.length);
console.log(`Mittel: Wertung ${m('score')}  Einwohner ${m('land')}  Einkommen ${m('income')}  Heer ${m('army')}  lebend ${m('alive')}`);
