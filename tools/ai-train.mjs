// Training der KI durch Selbstspiel: npm run ai:train   (GENS=40 LAMBDA=8, FIT=war oder eco, TEMPO=2 für die Stufe Meister)
// Evolutionsstrategie: Jede Generation erzeugt gespiegelte Varianten der Werte, lässt sie in denselben Welten gegen den
// Vergleich antreten (Zweikämpfe und ganze Welten, je Hin- und Rückspiel) und verschiebt die Werte zu den besten hin.
// Stand nach jeder Generation in tools/cache/ai-train.json; ein Neustart macht dort weiter.
import fs from 'node:fs';
import { bundle, pool } from './arena-pool.mjs';
const { AI_KEYS, AI_RANGES, DEFAULT_PARAMS, MASTER } = await import(await bundle('src/sim/ai-params.ts', 'ai-params.mjs') + `?${Date.now()}`);
const GENS = Number(process.env.GENS ?? 40), L = Number(process.env.LAMBDA ?? 8), FILE = process.env.OUT ?? 'tools/cache/ai-train.json';
const YEARS = Number(process.env.YEARS ?? 3), DAYS = Number(process.env.DAYS ?? 400);
// Krieg und Haushalt werden getrennt trainiert: Kriege entscheiden sich in Monaten, Investitionen zahlen sich erst nach Jahren aus
const FIT = process.env.FIT ?? 'war';
const ECO = ['armyPeace', 'armyDanger', 'reservePeace', 'saveMax', 'payback', 'res1', 'res2', 'taxHigh', 'wRes', 'wMan', 'wStab', 'wUnlock', 'wDmg', 'wDef'];
// Wann Bots Kriege beginnen, bleibt Handarbeit: Auf Sieg trainiert würden sie kaum noch angreifen, und die Welt schliefe ein
const HAND = ['warRatio', 'warBusy', 'warDist', 'warGain', 'warThreat'];
const on = AI_KEYS.map((k) => !HAND.includes(k) && ECO.includes(k) === (FIT === 'eco'));
// TEMPO=2: Werte für Meister, die ihre Truppen öfter führen
const START = process.env.TEMPO === '2' ? MASTER : DEFAULT_PARAMS;
const tempo = process.env.TEMPO ? { tempo: Number(process.env.TEMPO) } : {};
const hand = (o) => ({ ...o, ...tempo, ...Object.fromEntries(HAND.map((k) => [k, DEFAULT_PARAMS[k]])) });
// logarithmische Skala, wo der Bereich groß und positiv ist
const lg = AI_KEYS.map((k) => AI_RANGES[k][0] > 0 && AI_RANGES[k][1] / AI_RANGES[k][0] > 4);
const enc = (p) => AI_KEYS.map((k, i) => { const [a, b] = AI_RANGES[k]; return lg[i] ? Math.log(p[k] / a) / Math.log(b / a) : (p[k] - a) / (b - a); });
const clip = (x) => Math.max(0, Math.min(1, x));
const dec = (v) => hand(Object.fromEntries(AI_KEYS.map((k, i) => { const [a, b] = AI_RANGES[k], x = clip(v[i]); return [k, lg[i] ? a * (b / a) ** x : a + (b - a) * x]; })));
let st = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { gen: 0, mean: enc(START), sigma: AI_KEYS.map(() => 0.13), log: [] };
// Neue Stellschrauben kommen mit ihrem Startwert dazu, entfernte fallen weg
if (st.keys) { const at = (a, d) => AI_KEYS.map((k, i) => { const j = st.keys.indexOf(k); return j < 0 ? d[i] : a[j]; }); st.mean = at(st.mean, enc(DEFAULT_PARAMS)); st.sigma = at(st.sigma, AI_KEYS.map(() => 0.13)); }
st.keys = AI_KEYS;
const GENS_END = st.gen + GENS;
const CAPS = 0.7; // Hauptstädte zählen mit, sonst opfert das Training die eigene für mehr Land
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const p = await pool();
const weights = (k) => { const w = Array.from({ length: k }, (_, i) => Math.log(k + 0.5) - Math.log(i + 1)); const t = w.reduce((a, b) => a + b); return w.map((x) => x / t); };
/** Wertung mehrerer Kandidaten gegen `ref` in denselben Welten */
async function rate(cands, ref, seeds) {
  const jobs = [], who = [];
  cands.forEach((c, i) => {
    if (FIT === 'eco') {
      for (const seed of seeds) for (const flip of [0, 1]) { jobs.push({ a: c, b: ref, seed, flip, days: 365 * 12, mode: ['modern', 'equal', 'modern', 'future'][seed % 4], aggr: 0 }); who.push([i, 1]); }
      return;
    }
    for (const seed of seeds) for (const flip of [0, 1]) {
      jobs.push({ duel: true, a: c, b: ref, seed, flip, days: DAYS, mode: seed % 2 ? 'modern' : 'equal' }); who.push([i, 1]);
    }
    for (const flip of [0, 1]) { jobs.push({ a: c, b: ref, seed: seeds[0], flip, days: 365 * YEARS, mode: ['modern', 'equal', 'powder'][seeds[0] % 3], aggr: 1.6 }); who.push([i, 1.5]); }
  });
  const r = await p.run(jobs), sc = cands.map(() => 0), wt = cands.map(() => 0);
  r.forEach((x, j) => { const [i, w] = who[j]; sc[i] += w * (FIT === 'eco' ? x.eco : x.score + (x.capA !== undefined ? CAPS * (x.capA - x.capB) : 0)); wt[i] += w; });
  return sc.map((x, i) => x / wt[i]);
}
while (st.gen < GENS_END) {
  st.gen++;
  const g = st.gen, seeds = [g * 3 + 100, g * 3 + 101], t0 = Date.now();
  const z = [];
  for (let i = 0; i < L / 2; i++) { const e = on.map((x) => (x ? gauss() : 0)); z.push(e, e.map((x) => -x)); }
  const pop = z.map((e) => st.mean.map((m, i) => clip(m + st.sigma[i] * e[i])));
  // Gegner: abwechselnd die alte KI und der eigene Mittelwert, damit sie nicht nur eine Spielweise schlagen lernt
  const ref = FIT === 'war' && g % 3 === 0 ? null : dec(st.mean);
  const f = await rate(pop.map(dec), ref, seeds);
  const order = f.map((_, i) => i).sort((a, b) => f[b] - f[a]), mu = Math.floor(L / 2), w = weights(mu);
  const old = st.mean.slice();
  st.mean = old.map((m, i) => clip(m + order.slice(0, mu).reduce((a, k, q) => a + w[q] * (pop[k][i] - m), 0)));
  st.sigma = st.sigma.map((x, i) => { if (!on[i]) return x; const v = Math.sqrt(order.slice(0, mu).reduce((a, k, q) => a + w[q] * z[k][i] ** 2, 0)); return Math.max(0.03, Math.min(0.2, x * (0.9 + 0.1 * v) * 0.995)); });
  st.log.push({ g, ref: ref ? 'selbst' : 'alt', best: f[order[0]], mean: f.reduce((a, b) => a + b) / L });
  fs.writeFileSync(FILE, JSON.stringify({ ...st, params: dec(st.mean) }));
  console.log(`Gen ${g} gegen ${ref ? 'selbst' : 'alt'}: beste ${f[order[0]].toFixed(3)} Mittel ${(f.reduce((a, b) => a + b) / L).toFixed(3)} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
p.close();
