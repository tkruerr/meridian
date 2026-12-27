// Selbst befehligen (nur Spieler): In einer großen Schlacht (clash.ts) stellt er seine Truppen dreimal auf drei Abschnitte auf: morgens, mittags, abends.
// Panzer überrollen Soldaten, Soldaten stürmen Geschütze, Geschütze stoppen Panzer; dazu hilft das Gelände. Späher zeigen, wie viele Feinde
// wo stehen, und bei einem Teil auch, was es ist. Zusammensetzung wie bei den echten Armeen vor Ort. Ohne Zufallsstrom.

import { styleOf, type StyleId } from './ai-style';
import { clashOpen, clashSides } from './clash';
import { generalLevel } from './units';
import type { Army, GameState, LeadGround, LeadLane } from './types';

export const LEAD_ROUNDS = 3, LEAD_LANES = 3, LEAD_TEAMS = 6, LEAD_SPOT = 3, LEAD_BASE = 2, LEAD_GROUND = 1, LEAD_BEAT = 1.5, LEAD_WIN = 2, LEAD_GREAT = 6;
export const LEAD_FOE_MORALE = 0.045, LEAD_OWN_MORALE = 0.03, LEAD_LOSS = 0.015;
/** Arten: 0 Soldaten, 1 Panzer, 2 Geschütze. Jede schlägt genau eine andere und mag ein Gelände. */
export const LEAD_BEATS = [2, 0, 1] as const, LEAD_GROUNDS: readonly LeadGround[] = ['wood', 'plain', 'hill'];

function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 157 + s.clash!.cell, 0x9e3779b1) ^ Math.imul(s.clash!.lead!.seed * 47 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Verbände je Art: wenigstens einer von jeder, der Rest wie bei den Armeen vor Ort */
function teams(list: readonly Army[], n: number): LeadLane {
  const w = [0, 0, 0]; for (const a of list) w[a.kind === 'tank' ? 1 : a.kind === 'art' ? 2 : 0] += a.strength;
  const sum = Math.max(1, w[0] + w[1] + w[2]), out: LeadLane = [1, 1, 1];
  for (let i = 3; i < n; i++) { let best = 0, gap = -Infinity; for (let k = 0; k < 3; k++) { const g = (w[k] / sum) * n - out[k]; if (g > gap + 1e-9) { gap = g; best = k; } } out[best]++; }
  return out;
}
export const leadOpen = (s: GameState): boolean => clashOpen(s) && !!s.clash!.lead;
/** Der General drüben hat Gewohnheiten, passend zum Spielstil seines Landes: Wer sie kennt, weiß mehr als die Späher. */
export type LeadChief = 'bull' | 'badger' | 'hamster' | 'fox' | 'parrot';
const CHIEF: Record<StyleId, LeadChief> = { conqueror: 'bull', fortress: 'badger', trader: 'hamster', shadow: 'fox', balanced: 'parrot' };
export const leadChief = (s: GameState, foe: number): LeadChief => CHIEF[styleOf(s, foe)];
const HABIT = 0.8; // so oft folgt ein Verband der Gewohnheit, sonst steht er irgendwo
/** Wohin stellt der General den i-ten Verband der Art k? -1: keine Meinung */
function habit(s: GameState, chief: LeadChief, k: number, main: number, lanes: LeadLane[]): number {
  const l = s.clash!.lead!, last = l.log.at(-1)?.mine;
  if (chief === 'bull') return main; // alles auf einen Fleck, und der wandert jede Runde eins weiter
  if (chief === 'badger') return l.ground.indexOf(LEAD_GROUNDS[k]);
  if (chief === 'hamster') { const n = lanes.map((x) => x[0] + x[1] + x[2]), low = Math.min(...n); return n.indexOf(low); }
  if (!last) return -1;
  // Fuchs: dorthin, wo eben die stand, die er schlägt. Papagei: macht die letzte Aufstellung nach.
  const want = last.map((x, at) => (chief === 'fox' ? x[LEAD_BEATS[k]] : x[k]) - lanes[at][k]), best = Math.max(...want);
  return best > 0 ? want.indexOf(best) : -1;
}
/** Aufstellung des Feindes für diese Runde und was die Späher davon erkennen */
function deploy(s: GameState): void {
  const l = s.clash!.lead!, lanes: LeadLane[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], seen: LeadLane[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], all: [number, number][] = [];
  let key = 100 * (l.round + 1);
  const chief = leadChief(s, s.clash!.foe), main = (Math.floor(odd(s, 99) * 3) + l.round) % 3;
  l.foe.forEach((n, k) => { for (let i = 0; i < n; i++) { const r = odd(s, key++), any = Math.floor(odd(s, key++) * 3), h = habit(s, chief, k, main, lanes), at = h >= 0 && r < HABIT ? h : any; lanes[at][k]++; all.push([at, k]); } });
  for (let i = 0; i < l.spot && all.length; i++) { const [at, k] = all.splice(Math.floor(odd(s, key++) * all.length), 1)[0]; seen[at][k]++; }
  l.plan = lanes; l.seen = seen;
}
export function startLead(s: GameState): boolean {
  if (!clashOpen(s) || s.clash!.lead) return false;
  const c = s.clash!, x = clashSides(s, c.cell, c.foe), r = x.their / Math.max(1, x.own);
  const gen = Math.max(0, ...x.mine.map((a) => (a.gen ? 1 + generalLevel(a.gen.xp) : 0)));
  c.lead = { seed: s.day, round: 0, score: 0, ground: ['wood', 'plain', 'hill'], mine: teams(x.mine, LEAD_TEAMS), foe: teams(x.foes, Math.max(LEAD_TEAMS - 1, Math.min(LEAD_TEAMS + 1, Math.round(LEAD_TEAMS * r)))), spot: Math.min(5, LEAD_SPOT + (gen >= 2 ? 1 : 0) + (gen >= 4 ? 1 : 0)), plan: [], seen: [], log: [] };
  const g = c.lead.ground; for (let i = 2; i > 0; i--) { const j = Math.floor(odd(s, i) * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; }
  c.until = s.day + 12;
  deploy(s); return true;
}
/** Kraft eines Abschnitts gegen den anderen */
export function lanePower(a: LeadLane, b: LeadLane, ground: LeadGround): number {
  let v = 0;
  for (let k = 0; k < 3; k++) v += a[k] * (LEAD_BASE + (LEAD_GROUNDS[k] === ground ? LEAD_GROUND : 0)) + Math.min(a[k], b[LEAD_BEATS[k]]) * LEAD_BEAT;
  return v;
}
export const laneResult = (a: LeadLane, b: LeadLane, ground: LeadGround): -1 | 0 | 1 => { const d = lanePower(a, b, ground) - lanePower(b, a, ground); return d > 0.01 ? 1 : d < -0.01 ? -1 : 0; };
export function fightLead(s: GameState, lanes: readonly LeadLane[]): boolean {
  if (!leadOpen(s)) return false;
  const c = s.clash!, l = c.lead!;
  if (!Array.isArray(lanes) || lanes.length !== LEAD_LANES || lanes.some((x) => x.length !== 3 || x.some((v: number) => !Number.isInteger(v) || v < 0))) return false;
  if ([0, 1, 2].some((k) => lanes[0][k] + lanes[1][k] + lanes[2][k] !== l.mine[k])) return false;
  const res = l.ground.map((g, i) => laneResult(lanes[i], l.plan[i], g));
  l.log.push({ mine: lanes.map((x) => [...x] as LeadLane), foe: l.plan, res }); l.score += res.reduce<number>((n, v) => n + v, 0); l.round++;
  if (l.round < LEAD_ROUNDS) { deploy(s); return true; }
  l.plan = []; l.seen = []; l.done = true; c.until = s.day + 6;
  const x = clashSides(s, c.cell, c.foe), n = l.score, up = Math.max(0, n), low = Math.max(0, -n);
  for (const a of x.foes) { a.morale = Math.max(0, a.morale - up * LEAD_FOE_MORALE); a.strength *= 1 - up * LEAD_LOSS; }
  for (const a of x.mine) { a.morale = Math.max(0, Math.min(1, a.morale - low * LEAD_OWN_MORALE + (n >= LEAD_WIN ? 0.08 : 0))); a.strength *= 1 - low * LEAD_LOSS; }
  s.events.push({ type: 'clash', how: n >= LEAD_WIN ? 'leadWin' : n <= -LEAD_WIN ? 'leadLose' : 'leadEven', foe: c.foe, cell: c.cell });
  return true;
}
export function endLead(s: GameState): boolean { if (!leadOpen(s) || !s.clash!.lead!.done) return false; delete s.clash; return true; }
