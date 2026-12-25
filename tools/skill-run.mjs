// Können der Bots im Vergleich: jede Stufe gegen Normal in Zweikämpfen (SEEDS)
import { bundle, pool } from './arena-pool.mjs';
const { SKILLS } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs'));
const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), p = await pool();
for (const k of SKILLS.keys()) {
  if (k === 1) continue;
  const jobs = seeds.flatMap((seed) => [0, 1].map((flip) => ({ duel: true, a: SKILLS[k], b: SKILLS[1], seed, flip, days: 500, mode: 'equal' })));
  const r = await p.run(jobs), m = (f) => (r.reduce((v, x) => v + x[f], 0) / r.length).toFixed(3);
  console.log(`Stufe ${k} gegen Normal: Gebiet ${m('score')} Hauptstädte ${m('capA')} / ${m('capB')}  (${r.map((x) => x.score.toFixed(2)).join(' ')})`);
}
p.close();
