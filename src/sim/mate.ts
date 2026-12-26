// Mitstreiter für den Kriegsplan (nur Spieler): Ein Land, das dem Gegner nicht wohlgesinnt ist, greift am selben Tag mit an.
// Es will dafür Gold im Voraus oder einen Anteil nach dem Sieg. Wer das Versprechen bricht, dem glaubt lange niemand mehr.

import { power } from './ai-diplomacy';
import { addRelation, addThreat, linked, openWar, relation } from './diplomacy';
import { cellDistance } from './grid';
import { atWar, enemiesOf, hasTruce, lacks } from './state';
import type { GameState, MateAct, MateDeal } from './types';

export const MATE_PAY: Record<MateDeal, number> = { gold: 20, promise: 35 }; // Tage Einkommen des Mitstreiters
export const MATE_SUS = 12, MATE_REL = -20, MATE_LIKES = 20; // Verdacht; so kühl darf es zu uns, so warm zum Gegner stehen
export const MATE_FIGHT = 40, MATE_WIN = 0.03, MATE_DUE = 60; // Kriegstage für den Anteil, nötiger Landverlust, Zahlungsfrist
export const MATE_LIE_REL = -45, MATE_LIE_THREAT = 8, MATE_LIE_DAYS = 5 * 365, MATE_THANKS = 15;
export const MATE_HOLD: Record<MateDeal, number> = { gold: 180, promise: 365 }; // so lange schließt er keinen Sonderfrieden
export const MATE_CAP = 90; // höchstens so viele eigene Tageseinkommen kostet der Anteil
export const MATE_LOSS = -0.4; // wer so schwer verliert, darf früher aufhören
const NEAR = 45, WEARY = 0.4, WEAK = 0.15;

export type MateBlock = '' | 'none' | 'have' | 'far' | 'friend' | 'truce' | 'busy' | 'cold' | 'likes' | 'gold' | 'liar';
/** Nachbarn des Gegners; liegt er allein auf einer Insel, zählt die Entfernung. */
function within(s: GameState, c: number, foe: number): boolean {
  if (s.stats[c].neighbors.includes(foe)) return true;
  return !s.stats[foe].neighbors.some((n) => n !== s.player) && cellDistance(s.countries[c].capital, s.countries[foe].capital, s.W) <= NEAR;
}
/** Hält sich der Mitstreiter noch an die Abmachung, nicht allein Frieden zu schließen? */
export function mateHolds(s: GameState, a: number, b: number): boolean {
  const m = s.mate;
  return m?.on !== undefined && m.c === a && m.foe === b && s.day - m.on < MATE_HOLD[m.deal] && atWar(s, s.player, b);
}
/** Würde `c` beim geplanten Angriff mitmachen? '' heißt ja, sonst der Grund. */
export function mateBlock(s: GameState, c: number, deal?: MateDeal): MateBlock {
  const p = s.player, x = s.scheme, k = s.countries[c];
  if (!x || x.hit || p < 0 || !k?.alive || c === p || c === x.foe || k.overlord >= 0 || k.neutral !== undefined) return 'none';
  if (s.mate) return 'have';
  if (power(s, c) < WEAK * power(s, x.foe) || !within(s, c, x.foe)) return 'far';
  if (linked(s, c, x.foe)) return 'friend';
  if (hasTruce(s, c, x.foe) || atWar(s, c, p)) return 'truce';
  if (enemiesOf(s, c).length || (k.weary ?? 0) > WEARY) return 'busy';
  if (relation(s, c, p) < MATE_REL) return 'cold';
  if (relation(s, c, x.foe) > MATE_LIKES && k.rival !== x.foe) return 'likes';
  if (deal === 'promise' && (s.mateLied ?? -Infinity) + MATE_LIE_DAYS > s.day) return 'liar';
  return deal === 'gold' && lacks(s, p, mateCost(s, c, deal)) ? 'gold' : '';
}
/** Preis eines Mitstreiters. Der Anteil nach dem Sieg bleibt für kleine Länder bezahlbar, sonst wäre das Versprechen immer gelogen. */
export function mateCost(s: GameState, c: number, deal: MateDeal): number {
  const v = Math.max(0.05, s.stats[c].income) * MATE_PAY[deal];
  return deal === 'gold' ? v : Math.min(v, MATE_CAP * Math.max(0.05, s.stats[s.player].income));
}
/** Wer mitmachen würde, die Stärksten zuerst. */
export function mateList(s: GameState, n = 3): number[] {
  return s.countries.filter((k) => mateBlock(s, k.id) === '').map((k) => k.id).sort((a, b) => power(s, b) - power(s, a) || a - b).slice(0, n);
}
export function askMate(s: GameState, c: number, deal: MateDeal): boolean {
  if (!(deal in MATE_PAY) || mateBlock(s, c, deal) !== '') return false;
  const x = s.scheme!, cost = mateCost(s, c, deal);
  if (deal === 'gold') { s.countries[s.player].treasury -= cost; s.countries[c].treasury += cost; }
  if (!x.out) x.sus = Math.min(100, x.sus + MATE_SUS);
  s.mate = { c, foe: x.foe, deal, gold: cost }; // der vereinbarte Preis gilt
  s.events.push({ type: 'mate', how: 'ask', c, foe: x.foe });
  return true;
}
function end(s: GameState, how: 'off' | 'none' | 'paid' | 'lied'): void {
  const { c, foe } = s.mate!;
  delete s.mate;
  s.events.push({ type: 'mate', how, c, foe });
}
export const mateDue = (s: GameState): boolean => s.mate?.due !== undefined && !s.exile;
export function settleMate(s: GameState, act: MateAct): boolean {
  const m = s.mate, p = s.player;
  if (!m?.due) return false;
  if (act === 'pay') {
    if (lacks(s, p, m.due.gold)) return false;
    s.countries[p].treasury -= m.due.gold;
    s.countries[m.c].treasury += m.due.gold;
    addRelation(s, p, m.c, MATE_THANKS);
    end(s, 'paid');
    return true;
  }
  if (act !== 'lie') return false;
  addRelation(s, p, m.c, MATE_LIE_REL);
  addThreat(s, p, MATE_LIE_THREAT);
  s.mateLied = s.day;
  end(s, 'lied');
  return true;
}
/** Täglich: mit in den Krieg ziehen, nach dem Krieg den Anteil fordern. */
export function mateStep(s: GameState): void {
  const m = s.mate, p = s.player;
  if (!m) return;
  if (p < 0 || !s.countries[p].alive || !s.countries[m.c].alive) { delete s.mate; return; }
  const war = atWar(s, p, m.foe), foe = s.countries[m.foe];
  if (m.due) { if (s.day > m.due.until) settleMate(s, 'lie'); return; }
  if (m.on === undefined) {
    if (war) {
      if (linked(s, m.c, m.foe) || hasTruce(s, m.c, m.foe) || atWar(s, m.c, p) || s.countries[m.c].overlord >= 0) { end(s, 'off'); return; }
      m.on = s.day;
      m.size = s.stats[m.foe].cells;
      if (!atWar(s, m.c, m.foe)) openWar(s, m.c, m.foe).help = p;
      s.events.push({ type: 'mate', how: 'join', c: m.c, foe: m.foe });
    } else if (s.scheme?.foe !== m.foe) end(s, 'off');
    return;
  }
  if (m.left === undefined && !atWar(s, m.c, m.foe)) m.left = s.day;
  if (war) return;
  // Einen Anteil gibt es nur nach einem Sieg, und nur, wenn der Mitstreiter wirklich gekämpft hat
  const won = !foe.alive || foe.overlord === p || s.stats[m.foe].cells < (m.size ?? 0) * (1 - MATE_WIN), fought = m.left === undefined || m.left >= s.day - 1 || m.left - m.on >= MATE_FIGHT;
  if (m.deal === 'gold' || !won || !fought) { end(s, 'none'); return; }
  m.due = { gold: m.gold, until: s.day + MATE_DUE };
  s.events.push({ type: 'mate', how: 'due', c: m.c, foe: m.foe });
}
