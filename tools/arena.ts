// Arena: neue gegen alte KI (oder zwei Parametersätze) in derselben Welt. Jedes Land wird einer Seite zugelost;
// im Rückspiel sind die Seiten vertauscht, damit die Startlage keine Rolle spielt.
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, type GameState, type StartMode } from '../src/sim';
import { setFallbackAi } from '../src/sim/ai';
import { cellDistance } from '../src/sim/grid';
import { landmass } from '../src/sim/ai-war';
import { openWar } from '../src/sim/diplomacy';
import { setParamSource, type AiParams } from '../src/sim/ai-params';
import { thinkV1 } from './legacy/ai-v1';

export type Side = AiParams | null; // null: eingefrorene alte KI
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
let scn: ReturnType<typeof buildScenario> | null = null;
export const scenario = () => (scn ??= buildScenario(read('modern'), read('modern-extras')));

const coin = (seed: number, id: number): number => { let h = Math.imul(seed * 7919 + id * 104729 + 13, 1274126177); h ^= h >>> 15; h = Math.imul(h, 668265263); return ((h ^ (h >>> 13)) >>> 0) & 1; };

export interface Result { score: number; land: number; income: number; army: number; alive: number; tech: number; eco: number; ms: number; wars: number }
function sums(s: GameState, side: Uint8Array) {
  const r = [{ land: 0, income: 0, army: 0, alive: 0, tech: 1 }, { land: 0, income: 0, army: 0, alive: 0, tech: 1 }];
  for (const c of s.countries) {
    if (!c.alive) continue;
    // Vasallen zählen halb für den Lehnsherrn
    const x = r[side[c.id]], o = c.overlord >= 0 ? r[side[c.overlord]] : x, st = s.stats[c.id];
    x.alive++;
    x.tech += c.techs?.length ?? 0;
    for (const [q, f] of [[x, 0.5], [o, 0.5]] as const) { q.land += Math.sqrt(st.pop) * f; q.income += st.income * f; q.army += st.armyStrength * c.tech * f; }
  }
  return r;
}
/** Ein Hinspiel: Seite A bekommt die Länder mit coin === flip. score > 0: A ist stärker gewachsen als B. */
export function match(A: Side, B: Side, seed: number, flip: number, days: number, mode: StartMode = 'modern', aggr = 1): Result {
  const s = createGame(scenario(), seed, { mode, aiAggression: aggr });
  const side = Uint8Array.from(s.countries.map((c) => (coin(seed, c.id) === flip ? 0 : 1)));
  setFallbackAi(thinkV1);
  setParamSource((c) => (side[c] === 0 ? A : B));
  const a0 = sums(s, side), t0 = performance.now();
  let wars = 0;
  try { for (let d = 0; d < days; d++) { tick(s); for (const e of s.events) if (e.type === 'war') wars++; } } finally { setParamSource(null); }
  const a1 = sums(s, side);
  const g = (k: 'land' | 'income' | 'army' | 'alive' | 'tech') => Math.log((Math.max(1e-6, a1[0][k]) / a0[0][k]) / (Math.max(1e-6, a1[1][k]) / a0[1][k]));
  const r = { land: g('land'), income: g('income'), army: g('army'), alive: g('alive'), tech: g('tech') };
  return { ...r, score: r.land + r.income + 0.25 * r.army + 0.5 * r.alive, eco: r.income + 0.3 * r.tech + 0.15 * r.army, ms: (performance.now() - t0) / days, wars };
}

/**
 * Duelle: benachbarte, ähnlich starke Länder werden zu Paaren, jedes Paar beginnt am ersten Tag einen Krieg, sonst herrscht Frieden.
 * Mit `sea` liegen beide auf verschiedenen Landmassen. Misst nur die Kriegführung. Ergebnis: mittlerer Gebietsgewinn von A (−1 … 1), Anteil gefallener Hauptstädte je Seite.
 */
export function duels(A: Side, B: Side, seed: number, flip: number, days: number, mode: StartMode = 'equal', sea = false) {
  const s = createGame(scenario(), seed, { mode, aiAggression: 0 });
  const used = new Set<number>(), pairs: [number, number][] = [];
  const order = s.countries.map((c) => c.id).sort((x, y) => ((x * 7919 + seed * 31) % 199) - ((y * 7919 + seed * 31) % 199));
  for (const a of order) {
    if (used.has(a) || s.stats[a].cells < (sea ? 1 : 12)) continue;
    let best = -1, bd = sea ? 2.5 : 1.2;
    const cap = s.countries[a].capital;
    const near = sea ? order.filter((b) => b !== a && cellDistance(cap, s.countries[b].capital, s.W) < 40 && landmass(s, cap) !== landmass(s, s.countries[b].capital)) : s.stats[a].neighbors;
    for (const b of near) {
      if (used.has(b) || s.stats[b].cells < (sea ? 1 : 12)) continue;
      const d = Math.abs(Math.log(s.stats[a].cells / s.stats[b].cells)) + Math.abs(Math.log(s.stats[a].income / s.stats[b].income));
      if (d < bd) { bd = d; best = b; }
    }
    if (best >= 0) { used.add(a); used.add(best); pairs.push([a, best]); }
  }
  const side = new Uint8Array(s.countries.length).fill(1);
  pairs.forEach(([a, b], i) => { side[(i + flip) % 2 ? a : b] = 0; });
  setFallbackAi(thinkV1);
  setParamSource((c) => (side[c] === 0 ? A : B));
  const caps = [0, 0];

  for (const [a, b] of pairs) openWar(s, a, b);
  const c0 = s.stats.map((x) => x.cells);
  try {
    for (let d = 0; d < days; d++) { tick(s); for (const e of s.events) if (e.type === 'capital') { caps[side[e.by]]++; } }
  } finally { setParamSource(null); }
  let score = 0;
  const detail: string[] = [];
  for (const [x, y] of pairs) {
    const a = side[x] === 0 ? x : y, b = a === x ? y : x;
    let t = 0;
    for (const i of s.landCells) { if (s.core[i] === b && s.owner[i] === a) t++; else if (s.core[i] === a && s.owner[i] === b) t--; }
    let v = Math.max(-1, Math.min(1, t / Math.min(c0[a], c0[b])));
    if (s.countries[b].overlord === a) v = 1; else if (s.countries[a].overlord === b) v = -1;
    score += v;
    detail.push(`${s.countries[a].tag}(${c0[a]})-${s.countries[b].tag}(${c0[b]}) ${v.toFixed(2)}`);
  }
  return { score: score / pairs.length, capA: caps[0] / pairs.length, capB: caps[1] / pairs.length, pairs: pairs.length, detail };
}
