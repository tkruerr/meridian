// Wie schneiden die Spielstile ab? 10 Jahre heutige Welt: node tools/style-run.mjs   (SEED, YEARS)
import { createGame, styleOf, tick } from '../src/sim';
import { STYLE_IDS } from '../src/sim/ai-style';
import { scenario } from './arena';
const seed = Number(process.env.SEED ?? 1), years = Number(process.env.YEARS ?? 10), s = createGame(scenario(), seed, { mode: 'modern' });
const inc = s.stats.map((x) => x.income), land = s.stats.map((x) => x.cells), wars: Record<string, number> = {}, spy: Record<string, number> = {};
for (let d = 0; d < years * 365; d++) { tick(s); for (const e of s.events) { if (e.type === 'war') { const k = styleOf(s, e.a); wars[k] = (wars[k] ?? 0) + 1; } if (e.type === 'spy') { const k = styleOf(s, e.by); spy[k] = (spy[k] ?? 0) + 1; } } }
for (const x of STYLE_IDS) {
  const l = s.countries.filter((c) => styleOf(s, c.id) === x), n = l.length, m = (f: (i: number) => number) => (l.reduce((v, c) => v + f(c.id), 0) / n).toFixed(2);
  console.log(`${seed} ${x}: ${n} Länder, frei ${m((i) => (s.countries[i].alive && s.countries[i].overlord < 0 ? 1 : 0))}, log Einkommen ${m((i) => Math.log(Math.max(0.05, s.stats[i].income / inc[i])))}, log Land ${m((i) => Math.log(Math.max(0.05, s.stats[i].cells / land[i])))}, Technik ${m((i) => s.countries[i].techs?.length ?? 0)}, Kriege je Land ${((wars[x] ?? 0) / n).toFixed(2)}, Spione ${((spy[x] ?? 0) / n).toFixed(2)}`);
}
console.log(seed, 'Kriege', Object.values(wars).reduce((a, b) => a + b, 0), 'lebend', s.countries.filter((c) => c.alive).length);
