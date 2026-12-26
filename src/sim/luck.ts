// Glückssterne (nur Spieler): Wer ein kleines Abenteuer mit Bestnote schafft, bekommt einen Stern. Ist die Reihe voll, sucht er sich einen von
// drei Vorteilen aus. So zählt Geschick auch auf der Karte. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import type { Fx } from './mods';
import { TRUST_MAX } from './realm';
import { atWar } from './state';
import type { GameState, LuckId } from './types';

export const LUCK_IDS: readonly LuckId[] = ['purse', 'men', 'trust', 'peers', 'mind', 'build', 'sword', 'wall'];
/** Vorteile auf Zeit; alle anderen wirken sofort */
export const LUCK_FX: Partial<Record<LuckId, Fx>> = { mind: { research: 0.15 }, build: { build: -0.15 }, sword: { dmg: 0.06 }, wall: { def: 0.1 } };
export const LUCK_FIRST = 3, LUCK_MOST = 5, LUCK_DAYS = 365, LUCK_PAY = 40, LUCK_MEN = 0.25, LUCK_TRUST = 5, LUCK_REL = 12;
/** Bestnote, wo sie nicht 3 ist */
const TOP: Record<string, number> = { quiz: 4, fake: 5 };
/** Melden auch „done“, sind aber kein Spiel mit Sternen */
const NOT = new Set(['loan', 'drill', 'talks', 'wall', 'feast', 'luck']);

/** So viele Sterne füllen die Reihe: erst drei, dann jedes Mal einer mehr, höchstens fünf */
export const luckNeed = (s: GameState): number => Math.min(LUCK_MOST, LUCK_FIRST + (s.luck?.times ?? 0));
export const luckOpen = (s: GameState): boolean => !!s.luck?.pick && !s.exile;
export const luckGold = (s: GameState): number => Math.max(2, s.stats[s.player].income * LUCK_PAY);
export const luckMen = (s: GameState): number => Math.round(s.stats[s.player].manpowerCap * LUCK_MEN);
export const luckNow = (s: GameState): { id: LuckId; until: number }[] => (s.luck?.fx ?? []).filter((x) => x.until > s.day);
export const luckFx = (s: GameState): Fx[] => luckNow(s).map((x) => LUCK_FX[x.id]!);

function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x51c3b, 0x9e3779b1) ^ Math.imul(b + 0x2d9, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
/** Nach einem Befehl des Spielers: neue Ereignisse ab `from` durchsehen */
export function noteLuck(s: GameState, from: number): void {
  if (!s.cities) return;
  for (const e of s.events.slice(from)) {
    if (NOT.has(e.type)) continue;
    const best = e.type === 'kick' ? e.how === 'won' : 'how' in e && e.how === 'done' && 'n' in e && e.n === (TOP[e.type] ?? 3);
    if (!best) continue;
    const x = (s.luck ??= { n: 0, times: 0 }), need = luckNeed(s);
    x.n = Math.min(need, x.n + 1);
    s.events.splice(from, 0, { type: 'luck', how: 'star', n: x.n, need }); // davor, das Ergebnis selbst bleibt das letzte Ereignis
    if (x.n < need || x.pick) continue;
    const near = s.stats[s.player].neighbors.length > 0, on = luckNow(s).map((o) => o.id);
    const pool = LUCK_IDS.filter((id) => (id !== 'peers' || near) && !on.includes(id)).sort((a, b) => odd(s.day, LUCK_IDS.indexOf(a)) - odd(s.day, LUCK_IDS.indexOf(b)));
    x.pick = pool.slice(0, 3);
  }
}
export function pickLuck(s: GameState, id: LuckId): boolean {
  const x = s.luck, p = s.player, k = s.countries[p];
  if (!x?.pick?.includes(id) || !luckOpen(s)) return false;
  if (id === 'purse') k.treasury += luckGold(s);
  else if (id === 'men') k.manpower += luckMen(s);
  else if (id === 'trust') { const o = (s.trust ??= { v: 0, told: 0 }); o.v = Math.min(TRUST_MAX, o.v + LUCK_TRUST); }
  else if (id === 'peers') { for (const n of s.stats[p].neighbors) if (!atWar(s, p, n)) addRelation(s, p, n, LUCK_REL); }
  else x.fx = [...luckNow(s), { id, until: s.day + LUCK_DAYS }];
  x.n = 0; x.times++; delete x.pick;
  s.events.push({ type: 'luck', how: 'pick', id });
  return true;
}
