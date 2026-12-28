// Machtproben (nur Spieler): Etwa alle ein bis zwei Jahre gerät er mit einem Rivalen aneinander. Es geht um eine
// Grenzregion, um Marktanteile oder um Einfluss in einem dritten Land. Runde für Runde gibt man nach, handelt einen
// Kompromiss aus oder erhöht den Einsatz. Gibt nach der dritten Runde niemand nach, kann daraus Krieg werden.
// Auswahl ohne Zufallsstrom der Simulation, damit KI und Kriege der anderen unverändert bleiben.

import { borderLand } from './treaty';
import { declareWar } from './actions';
import { power } from './ai-diplomacy';
import { styleOf } from './ai-style';
import { bump } from './counters';
import { addRelation, addThreat, linked, relation } from './diplomacy';
import { weighty } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, hasTruce, nearness } from './state';
import type { GameState, Showdown, ShowdownStake, TellId } from './types';

export const SD_FIRST = 240, SD_GAP = 330, SD_SPREAD = 300, SD_DAYS = 30, SD_ROUNDS = 3;
export const SD_COST = [8, 18, 32]; // Tage Einkommen je Erhöhung
export const SD_SCOUT = 8;
export const SD_GOLD = 45; // Marktanteile: Gewinn in Tagen Einkommen
export const SD_CLAIM = 365;
const STYLE_NERVE = { balanced: 0, conqueror: 14, trader: -12, fortress: 4, shadow: -4 };

function mix(a: number, b: number): number {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
const mood = (s: GameState, d: number) => { const m = s.factions?.mood; if (m) m.army = Math.max(0, Math.min(100, m.army + d)); };

/** Wahrscheinlichkeit, dass der Rivale nach der nächsten Erhöhung nachgibt. */
export function sdChance(s: GameState, d: Showdown): number {
  const ratio = Math.max(0.25, Math.min(4, power(s, s.player) / Math.max(1, power(s, d.foe))));
  return Math.max(0.08, Math.min(0.9, 0.36 + 0.17 * Math.log2(ratio) + 0.06 * Math.min(3, enemiesOf(s, d.foe).length) - d.nerve / 100));
}
/** Was der Spieler sieht: ohne Kundschafter nur eine grobe Spanne, die den wahren Wert enthält. */
export function sdSeen(s: GameState, d: Showdown): [number, number] {
  const c = sdChance(s, d);
  if (d.scouted) return [c, c];
  const shift = (mix(d.since, d.foe) - 0.5) * 0.24;
  return [Math.max(0, c + shift - 0.15), Math.min(1, c + shift + 0.15)];
}
/** Zieht der Rivale nach der letzten Runde in den Krieg? */
export const sdFights = (s: GameState, d: Showdown): boolean => d.nerve > 0 && power(s, d.foe) > 0.6 * power(s, s.player) && !hasTruce(s, d.foe, s.player);
/** Verräterische Kleinigkeiten auf dem Bildschirm: die ersten vier wirken nervös, die anderen vier ruhig. */
export const TELLS: readonly TellId[] = ['sweat', 'gas', 'glass', 'notes', 'tea', 'nod', 'watch', 'cat'], TELL_TRUE = 0.8;
export const tellCalm = (x: TellId): boolean => TELLS.indexOf(x) >= 4;
/** Ab der zweiten Runde verrät sich der Rivale, in vier von fünf Fällen ehrlich; sonst spielt er Theater. */
export function sdTell(s: GameState, d: Showdown): TellId | null {
  if (!d.round) return null;
  const honest = mix(d.since * 13 + d.round, d.foe + 41) < TELL_TRUE, calm = sdFights(s, d) === honest;
  return TELLS[(calm ? 4 : 0) + ((Math.floor(mix(d.since, d.foe * 7 + 3) * 4) + d.round) % 4)];
}
/** Einen Kompromiss lehnt nur ab, wer sich sicher fühlt. */
export const sdDealOk = (s: GameState, d: Showdown): boolean => d.round > 0 && sdChance(s, d) > 0.22;

export type ShowdownAct = 'raise' | 'deal' | 'yield' | 'scout';
export function sdBlock(s: GameState, act: ShowdownAct): '' | 'none' | 'gold' | 'done' | 'early' {
  const d = s.showdown, k = s.countries[s.player];
  if (!d) return 'none';
  if (act === 'scout') return d.scouted ? 'done' : k.treasury < SD_SCOUT * inc(s, s.player) ? 'gold' : '';
  if (act === 'raise') return k.treasury < SD_COST[d.round] * inc(s, s.player) ? 'gold' : '';
  return act === 'deal' && d.round === 0 ? 'early' : '';
}
function end(s: GameState, d: Showdown, how: 'won' | 'lost' | 'deal' | 'war' | 'off'): void {
  const p = s.player;
  s.showdown = undefined;
  s.nextShowdown = s.day + SD_GAP + Math.floor(mix(s.day, p + 7) * SD_SPREAD);
  const sign = how === 'won' ? 1 : how === 'lost' ? -1 : 0;
  if (sign) {
    if (d.stake === 'border') { const [a, b] = sign > 0 ? [p, d.foe] : [d.foe, p]; (s.claims ??= []).push({ a, b, until: s.day + SD_CLAIM }); }
    else if (d.stake === 'market') s.countries[p].treasury += sign > 0 ? SD_GOLD * inc(s, p) : -Math.min(Math.max(0, s.countries[p].treasury), 0.5 * SD_GOLD * inc(s, p));
    else if (s.countries[d.third]?.alive) { addRelation(s, p, d.third, 35 * sign); addRelation(s, d.foe, d.third, -35 * sign); }
    addRelation(s, p, d.foe, sign > 0 ? -20 : 8);
    addStab(s, p, sign > 0 ? 5 : -4 - 2 * d.round); // wer spät einknickt, verliert mehr Gesicht
    mood(s, sign > 0 ? 8 : -6 - 3 * d.round);
    if (sign > 0) bump(s, 'showdowns');
  } else if (how === 'deal') {
    addRelation(s, p, d.foe, 12);
    if (d.stake === 'market') s.countries[p].treasury += 0.3 * SD_GOLD * inc(s, p);
    else addStab(s, p, 2);
  }
  s.events.push({ type: 'showdown', how, foe: d.foe, third: d.third, stake: d.stake });
}
export function showdownAct(s: GameState, act: ShowdownAct): boolean {
  const d = s.showdown, p = s.player;
  if (!d || sdBlock(s, act) !== '') return false;
  if (act === 'scout') { s.countries[p].treasury -= SD_SCOUT * inc(s, p); d.scouted = true; return true; }
  if (act === 'yield') { end(s, d, 'lost'); return true; }
  if (act === 'deal') {
    if (sdDealOk(s, d)) end(s, d, 'deal');
    else { d.noDeal = true; s.events.push({ type: 'showdown', how: 'noDeal', foe: d.foe, third: d.third, stake: d.stake }); }
    return true;
  }
  s.countries[p].treasury -= SD_COST[d.round] * inc(s, p);
  addThreat(s, p, 2);
  const falls = mix(d.since * 31 + d.round, d.foe * 17 + (s.relSeed ?? 0)) < sdChance(s, d);
  if (falls) { end(s, d, 'won'); return true; }
  d.round++;
  if (d.round < SD_ROUNDS) { d.until = s.day + SD_DAYS; d.noDeal = false; s.events.push({ type: 'showdown', how: 'raised', foe: d.foe, third: d.third, stake: d.stake }); return true; }
  // Letzte Runde: Der Rivale schlägt los oder lenkt doch noch ein
  if (sdFights(s, d) && declareWar(s, d.foe, p)) end(s, d, 'war');
  else end(s, d, 'won');
  return true;
}
// ---------- Blickduell: Wer zuerst blinzelt ----------
export const STARE_SHUT = 0.8, STARE_NEAR = 0.45, STARE_NERVE = [4, -5, -14] as const;
export const stareHit = (v: number): 0 | 1 | 2 => (v >= STARE_SHUT ? 2 : v >= STARE_NEAR ? 1 : 0);
/** Nur in der Szene, ab der zweiten Runde und nur einmal je Machtprobe */
export const stareOpen = (s: GameState): boolean => !!s.showdown && s.showdown.round > 0 && s.showdown.stare === undefined;
export function showdownStare(s: GameState, v: number): boolean {
  if (!stareOpen(s) || !(v === -1 || (v >= 0 && v <= 1))) return false;
  const d = s.showdown!; d.stare = v; if (v >= 0) d.nerve += STARE_NERVE[stareHit(v)]; return true;
}
const RIVAL_NEAR = 0.03; // Chile ringt nicht mit Tschechien
const THIRD_NEAR = 0.15; // um Ruanda streitet Schweden nicht
/** Rivale für die nächste Machtprobe: Nachbar oder Land vergleichbarer Stärke, kein Freund. */
function rival(s: GameState): number {
  const p = s.player, me = power(s, p), near = new Set(s.stats[p].neighbors);
  const list: { c: number; w: number }[] = [];
  for (const c of s.countries) {
    if (!c.alive || c.id === p || c.overlord >= 0 || atWar(s, p, c.id) || linked(s, p, c.id) || hasTruce(s, p, c.id) || c.neutral !== undefined) continue;
    const r = power(s, c.id) / Math.max(1, me), rel = relation(s, p, c.id);
    if (s.stats[c.id].pop < 0.05 * s.stats[p].pop) continue; // kein Kräftemessen mit Zwergstaaten
    if (r < 0.4 || r > 2.5 || rel > 35 || (!near.has(c.id) && r < 0.8)) continue;
    if (!near.has(c.id) && nearness(s, p, c.id) < RIVAL_NEAR) continue;
    list.push({ c: c.id, w: (near.has(c.id) ? 3 : nearness(s, p, c.id)) * (1 + Math.max(0, 20 - rel) / 40) });
  }
  let x = mix(s.day, p + 31 + (s.relSeed ?? 0)) * list.reduce((n, e) => n + e.w, 0);
  for (const e of list) if ((x -= e.w) <= 0) return e.c;
  return -1;
}
function start(s: GameState): void {
  const p = s.player, foe = rival(s);
  if (foe < 0) { s.nextShowdown = s.day + 60; return; }
  const near = s.stats[p].neighbors.includes(foe) && borderLand(s, p, foe).length > 0;
  // Drittes Land: klein, frei, Nachbar von einem der beiden
  const thirds = [...new Set([...s.stats[p].neighbors, ...s.stats[foe].neighbors])].filter((c) => c !== p && c !== foe && s.countries[c].alive && s.countries[c].overlord < 0 && power(s, c) < power(s, p) && nearness(s, p, c) >= THIRD_NEAR && nearness(s, foe, c) >= THIRD_NEAR);
  const pool: ShowdownStake[] = [...(near ? (['border'] as const) : []), 'market', ...(thirds.length ? (['sphere'] as const) : [])];
  const stake = pool[Math.floor(mix(s.day + 3, foe) * pool.length)];
  const nerve = Math.round((mix(s.day + 11, foe * 3 + (s.relSeed ?? 0)) - 0.5) * 36) + STYLE_NERVE[styleOf(s, foe)];
  s.showdown = { foe, stake, third: stake === 'sphere' ? thirds[Math.floor(mix(s.day + 5, foe) * thirds.length)] : -1, round: 0, nerve, since: s.day, until: s.day + SD_DAYS };
  s.events.push({ type: 'showdown', how: 'start', foe, third: s.showdown.third, stake });
}
export function showdownStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p]?.alive) { s.showdown = undefined; return; }
  const d = s.showdown;
  if (d) {
    if (!s.countries[d.foe].alive || atWar(s, p, d.foe) || linked(s, p, d.foe)) end(s, d, 'off');
    else if (s.day > d.until) end(s, d, 'lost');
    return;
  }
  s.nextShowdown ??= s.day + SD_FIRST + Math.floor(mix(s.day + 1, p + (s.relSeed ?? 0)) * SD_SPREAD);
  if (s.day < s.nextShowdown || !weighty(s) || s.exile || s.dilemma || s.countries[p].overlord >= 0 || s.countries[p].neutral !== undefined || enemiesOf(s, p).length || s.ultimata?.some((u) => u.to === p)) return;
  start(s);
}
