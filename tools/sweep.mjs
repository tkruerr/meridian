// Einzelne Werte durchprobieren: node tools/sweep.mjs "burn=100" "burn=400,fleeRatio=0.8"   (SEEDS, DAYS, YEARS=0 lässt Welten weg)
import { bundle, pool } from './arena-pool.mjs';
const { DEFAULT_PARAMS } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs'));
const sets = ['', ...process.argv.slice(2)], seeds = (process.env.SEEDS ?? '1,2,3,4,5,6').split(',').map(Number), days = Number(process.env.DAYS ?? 400), years = Number(process.env.YEARS ?? 0);
const p = await pool(), jobs = [];
sets.forEach((o, k) => {
  const a = { ...DEFAULT_PARAMS };
  for (const x of o.split(',').filter(Boolean)) { const [n, v] = x.split('='); if (!(n in a)) throw new Error(n); a[n] = Number(v); }
  for (const seed of seeds) for (const flip of [0, 1]) jobs.push(years ? { k, a, b: null, seed, flip, days: 365 * years, mode: 'modern', aggr: 1.6 } : { k, duel: true, a, b: null, seed, flip, days, mode: seed % 2 ? 'modern' : 'equal' });
});
const r = await p.run(jobs); p.close();
sets.forEach((o, k) => { const l = r.filter((_, i) => jobs[i].k === k).map((x) => x.score), m = l.reduce((a, b) => a + b) / l.length, sd = Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length / (l.length - 1)); console.log(`${m.toFixed(3)} ± ${sd.toFixed(3)}  ${o || '(Vorgabe)'}`); });
