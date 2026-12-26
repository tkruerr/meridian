// Umsturz (nur Spieler): In einem fremden Land hilft er heimlich der Opposition an die Macht. Rückhalt wächst mit Geld, einem
// Radiosender und Offizieren, der Verdacht wächst mit. Losschlagen darf er ab UPSET_READY, jeder weitere Monat hebt die Chance.
// Wer auffliegt, entscheidet sofort: alles auf eine Karte, abziehen oder weitermachen. Gelingt es, wählt er die neue Regierung.
// Auswahl ohne Zufallsstrom der Simulation, damit KI und Kriege unverändert bleiben.

import { canVassalize, makePeace, vassalize } from './actions';
import { power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, addThreat, canAlly, formAlliance, linked, relation } from './diplomacy';
import { jitter } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import { pactBlock, makePact } from './trade';
import type { GameState, UpsetAct, UpsetStep } from './types';

/** days: Dauer; pay: Tage Einkommen; v: Rückhalt; sus: Verdacht; stab: Stabilität des Ziels; odds: Chance beim Losschlagen. */
export const UPSETS: Record<UpsetStep, { days: number; pay: number; v: number; sus: number; stab: number; odds: number; most: number }> = {
  fund: { days: 25, pay: 14, v: 12, sus: 14, stab: 0, odds: 0, most: 99 },
  radio: { days: 25, pay: 11, v: 7, sus: 11, stab: -8, odds: 0, most: 99 },
  guard: { days: 30, pay: 18, v: 0, sus: 18, stab: 0, odds: 0.12, most: 2 },
  hide: { days: 25, pay: 4, v: -3, sus: -24, stab: 0, odds: 0, most: 99 },
};
export const UPSET_STEPS = Object.keys(UPSETS) as UpsetStep[];
export const UPSET_FROM = 150, UPSET_PAY = 8, UPSET_START = 10, UPSET_READY = 40, UPSET_LORD = 80, UPSET_WEAK = 0.6;
export const UPSET_EDGE = 40, UPSET_SPAN = 40; // die geheime Schwelle, ab der das Ziel Bescheid weiß
export const UPSET_ASK = 20, UPSET_OPEN = 900, UPSET_PICK = 30, UPSET_REST = 540, UPSET_DROP = 120;
export const UPSET_OUT = { rel: -30, threat: 6, v: -15, odds: -0.15 }, UPSET_PULL_REL = -12;
export const UPSET_FAIL = { rel: -50, threat: 10, stab: -5, foe: 12 };
export const UPSET_WIN = { friend: 85, free: 40, lord: 10, threat: 8, calm: -12, stab: 6, foe: 45 };
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);

/** Große Länder kosten mehr und lassen sich schwerer bewegen. */
export const upsetPrice = (s: GameState, foe: number): number => inc(s, s.player) * clamp(Math.sqrt(inc(s, foe) / inc(s, s.player)), 0.7, 3);
export const upsetPull = (s: GameState, foe: number): number => clamp((inc(s, s.player) / inc(s, foe)) ** 0.4, 0.35, 1.05);
export const upsetCost = (s: GameState, id: UpsetStep): number => UPSETS[id].pay * upsetPrice(s, s.upset!.foe);

export type UpsetBlock = '' | 'none' | 'early' | 'busy' | 'wait' | 'friend' | 'vassal' | 'gold';
export function upsetBlock(s: GameState, foe: number): UpsetBlock {
  const p = s.player, k = s.countries[foe];
  if (!s.cities || p < 0 || foe === p || !k?.alive || !s.countries[p].alive || s.exile) return 'none';
  if (s.upset) return 'busy';
  if (linked(s, p, foe) || s.pals?.includes(foe)) return 'friend';
  if (k.overlord >= 0 || s.countries[p].overlord >= 0) return 'vassal';
  if (s.day < UPSET_FROM) return 'early';
  if ((s.upsetNext ?? 0) > s.day) return 'wait';
  return s.countries[p].treasury < UPSET_PAY * upsetPrice(s, foe) ? 'gold' : '';
}
export function startUpset(s: GameState, foe: number): boolean {
  if (upsetBlock(s, foe)) return false;
  s.countries[s.player].treasury -= UPSET_PAY * upsetPrice(s, foe);
  s.upset = { foe, since: s.day, v: UPSET_START, sus: 0, guards: 0 };
  s.events.push({ type: 'upset', how: 'start', foe });
  return true;
}
/** Was ein Schritt gerade bringt: Ein Land in Not ist leichter zu bewegen als ein zufriedenes. */
export function upsetGain(s: GameState, id: UpsetStep): { v: number; sus: number } {
  const { foe } = s.upset!, x = UPSETS[id], mood = clamp(1.6 - (s.countries[foe].stab ?? 60) / 100, 0.6, 1.4);
  return { v: x.v > 0 ? x.v * mood * upsetPull(s, foe) : x.v, sus: x.sus > 0 ? x.sus * clamp(0.75 + 0.3 * (power(s, foe) / Math.max(1, power(s, s.player))), 0.8, 1.3) : x.sus };
}
export function upsetStepBlock(s: GameState, id: UpsetStep): '' | 'none' | 'busy' | 'done' | 'out' | 'gold' {
  const x = s.upset;
  if (!x || x.won || x.ask || !UPSETS[id]) return 'none';
  if (id === 'guard' && x.guards >= UPSETS.guard.most) return 'done';
  if (id === 'hide' && x.out) return 'out';
  if (x.doing) return 'busy';
  return s.countries[s.player].treasury < upsetCost(s, id) ? 'gold' : '';
}
/** Von selbst: Unzufriedene laufen der Opposition zu, Zufriedene verlieren die Lust. */
export const upsetDrift = (s: GameState): number => clamp((58 - (s.countries[s.upset!.foe].stab ?? 60)) * 0.005, -0.06, 0.14);
/** Aussicht, wenn er jetzt losschlägt. */
export function upsetOdds(s: GameState): number {
  const x = s.upset!, stab = s.countries[x.foe].stab ?? 60;
  return clamp(0.02 + 0.006 * x.v + UPSETS.guard.odds * x.guards + 0.004 * (60 - stab) + (x.out ? UPSET_OUT.odds : 0), 0.05, 0.93);
}
export const upsetReady = (s: GameState): boolean => !!s.upset && !s.upset.won && s.upset.v >= UPSET_READY;
/** Offene Karte: aufgeflogen oder gewonnen. */
export const upsetAsk = (s: GameState): '' | 'out' | 'won' => (!s.upset || s.player < 0 || s.exile || !s.countries[s.player]?.alive ? '' : s.upset.won ? 'won' : s.upset.ask ? 'out' : '');
/** Als Vasall nur ein deutlich schwächeres Land und nur mit breitem Rückhalt. */
export const upsetLord = (s: GameState): boolean => { const x = s.upset; return !!x?.won && x.v >= UPSET_LORD && canVassalize(s, s.player, x.foe) && power(s, x.foe) <= UPSET_WEAK * power(s, s.player); };

function end(s: GameState, how: 'drop' | 'pull' | 'off' | 'stale' | 'lost' | 'friend' | 'lord' | 'free'): void {
  const { foe } = s.upset!;
  delete s.upset;
  s.upsetNext = s.day + (how === 'drop' || how === 'off' || how === 'pull' ? UPSET_DROP : UPSET_REST);
  s.events.push({ type: 'upset', how, foe });
}
function strike(s: GameState, odds: number): void {
  const x = s.upset!, p = s.player, { foe } = x;
  delete x.doing; delete x.ask;
  if (jitter(s, 31 + foe, 999) / 1000 >= odds) {
    addRelation(s, p, foe, UPSET_FAIL.rel); addThreat(s, p, UPSET_FAIL.threat);
    addStab(s, p, UPSET_FAIL.stab); addStab(s, foe, UPSET_FAIL.foe);
    end(s, 'lost');
    return;
  }
  x.won = s.day;
  const k = s.countries[foe];
  k.stab = UPSET_WIN.foe;
  if (k.rival === p) delete k.rival;
  if (k.plan?.target === p) delete k.plan;
  if (atWar(s, p, foe)) makePeace(s, p, foe);
  bump(s, 'upsets');
  s.events.push({ type: 'upset', how: 'won', foe });
}
function crown(s: GameState, how: 'friend' | 'lord' | 'free'): void {
  const { foe } = s.upset!, p = s.player;
  const rel = how === 'friend' ? UPSET_WIN.friend : how === 'free' ? UPSET_WIN.free : UPSET_WIN.lord;
  addRelation(s, p, foe, Math.max(0, rel - relation(s, p, foe)));
  if (how === 'friend') {
    (s.pals ??= []).push(foe);
    addThreat(s, p, UPSET_WIN.threat);
    if (canAlly(s, p, foe)) formAlliance(s, p, foe);
    if (pactBlock(s, p, foe) === '') makePact(s, p, foe);
  } else if (how === 'lord') { addThreat(s, p, UPSET_WIN.threat); vassalize(s, foe, p); }
  else { addThreat(s, p, UPSET_WIN.calm); addStab(s, p, UPSET_WIN.stab); addStab(s, foe, 20); }
  end(s, how);
}
export function doUpset(s: GameState, act: UpsetAct, foe = -1): boolean {
  if (act === 'start') return startUpset(s, foe);
  const x = s.upset;
  if (!x || s.exile) return false;
  if (act === 'friend' || act === 'lord' || act === 'free') {
    if (!x.won || (act === 'lord' && !upsetLord(s))) return false;
    crown(s, act);
    return true;
  }
  if (x.won) return false;
  if (act === 'rush') { // aufgeflogen, aber noch im selben Augenblick zuschlagen
    if (!x.ask || !upsetReady(s)) return false;
    strike(s, upsetOdds(s));
    return true;
  }
  if (act === 'pull') { if (!x.ask) return false; addRelation(s, s.player, x.foe, UPSET_PULL_REL); end(s, 'pull'); return true; }
  if (act === 'dare') { if (!x.ask) return false; expose(s); return true; }
  if (x.ask) return false;
  if (act === 'go') { if (!upsetReady(s)) return false; strike(s, upsetOdds(s)); return true; }
  if (act === 'drop') { end(s, 'drop'); return true; }
  if (upsetStepBlock(s, act)) return false;
  const g = upsetGain(s, act), d = UPSETS[act].days;
  s.countries[s.player].treasury -= upsetCost(s, act);
  x.doing = { id: act, until: s.day + d, v: g.v / d, sus: g.sus / d };
  return true;
}
function expose(s: GameState): void {
  const x = s.upset!, p = s.player;
  delete x.ask;
  x.out = s.day;
  x.v = Math.max(0, x.v + UPSET_OUT.v);
  if (x.doing?.id === 'hide') delete x.doing;
  addRelation(s, p, x.foe, UPSET_OUT.rel);
  addThreat(s, p, UPSET_OUT.threat);
}
/** Die geheime Schwelle dieses Vorhabens. */
export const upsetEdge = (s: GameState): number => UPSET_EDGE + jitter({ day: s.upset!.since, relSeed: s.relSeed } as GameState, 37 + s.upset!.foe, UPSET_SPAN);
export function upsetTick(s: GameState): void {
  const x = s.upset, p = s.player;
  if (s.pals?.length) { s.pals = s.pals.filter((c) => s.countries[c].alive && !atWar(s, p, c)); if (!s.pals.length) delete s.pals; } // wer gegeneinander kämpft, ist kein Freund mehr
  if (!x || p < 0) return;
  if (!s.countries[p].alive || !s.countries[x.foe].alive || s.exile || linked(s, p, x.foe) || s.countries[x.foe].overlord >= 0 || s.countries[p].overlord >= 0) { end(s, 'off'); return; }
  if (x.won) { if (s.day > x.won + UPSET_PICK) crown(s, 'free'); return; }
  if (x.ask) { if (s.day > x.ask) expose(s); return; }
  if (s.day - x.since > UPSET_OPEN) { end(s, 'stale'); return; }
  const was = x.v;
  x.v += upsetDrift(s);
  if (x.doing) {
    const m = x.doing, u = UPSETS[m.id];
    x.v += m.v;
    x.sus = clamp(x.sus + m.sus, 0, 100);
    if (s.day >= m.until) {
      delete x.doing;
      if (u.stab) addStab(s, x.foe, u.stab);
      if (m.id === 'guard') x.guards++;
      s.events.push({ type: 'upset', how: 'step', foe: x.foe, id: m.id });
    }
  }
  x.v = clamp(x.v, 0, 100);
  if (was < UPSET_READY && x.v >= UPSET_READY) s.events.push({ type: 'upset', how: 'ready', foe: x.foe });
  if (x.out || x.sus < upsetEdge(s)) return;
  x.ask = s.day + UPSET_ASK;
  s.events.push({ type: 'upset', how: 'out', foe: x.foe });
}
