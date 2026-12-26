// Geleitzüge im Seekrieg (nur Spieler): Mal soll eigene Fracht an feindlichen Schiffen vorbei, mal verrät ein Funkspruch
// einen feindlichen Geleitzug. Dann heißt es aus widersprüchlichen Meldungen schließen, welchen Seeweg er nimmt.

import { jitter } from './pace';
import { harborCell } from './cities';
import { bump } from './counters';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { Army, ConvoyAct, GameState } from './types';

export const CONVOY_OWN: readonly ConvoyAct[] = ['direct', 'detour', 'escort', 'decoy', 'home'];
export const CONVOY_FOE: readonly ConvoyAct[] = ['lane0', 'lane1', 'lane2', 'split'];
export const CONVOY_ASK = 20, CONVOY_REST = 130, CONVOY_BUSY = 55, CONVOY_AGE = 15, CONVOY_GAP = 4, CARGO_DAYS = 15, HAUL_DAYS = 14, SPLIT_SHARE = 0.4;
export const DETOUR_PAY = 0.7, DETOUR_RISK = 0.35, ESCORT_PAY = 0.85, ESCORT_RISK = 0.3, HOME_PAY = 0.4, DECOY_HIT = 0.4, LOST_STAB = -3;
/** So oft nennen Funk und Fischer den richtigen Seeweg. */
export const RADIO_TRUE = 0.65, BOAT_TRUE = 0.5;
const SAIL = 12, SAIL_LONG = 30, HUNT = 10, WEARY = 0.04, FEE_FLEET = 0.1;

const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
const fleets = (s: GameState, c: number): Army[] => s.armies.filter((a) => a.owner === c && a.kind === 'fleet' && !a.retreating && a.strength > 0);
const might = (s: GameState, c: number): number => fleets(s, c).reduce((n, a) => n + a.strength, 0);
const best = (s: GameState, c: number): Army | undefined => fleets(s, c).sort((a, b) => b.strength - a.strength || a.id - b.id)[0];
const ports = (s: GameState, c: number): boolean => s.cities!.some((x, i) => s.owner[x.cell] === c && harborCell(s, i) >= 0);
/** Zahl von 0 bis 1 aus Tag und Land, ohne den Zufall der Welt zu verbrauchen. */
function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x3c6ef3, 0x9e3779b1) ^ Math.imul(b + 0x1b56c, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
export const convoyOpen = (s: GameState): boolean => !!s.convoy && !s.convoy.act && s.player >= 0 && s.countries[s.player].alive && !s.exile;
/** Eigene Flotten, die mitfahren oder lauern können. */
export const convoyFleets = (s: GameState): number => fleets(s, s.player).length;
/** Gefahr für einen ungeschützten Frachter: Stärke der feindlichen Flotten gegen die eigenen. */
export function convoyRisk(s: GameState, act: ConvoyAct = 'direct'): number {
  const a = might(s, s.convoy!.foe), b = might(s, s.player), v = a ? Math.max(0.25, Math.min(0.8, 0.2 + (0.7 * a) / (a + b))) : 0;
  return act === 'home' ? 0 : v * (act === 'detour' ? DETOUR_RISK : act === 'escort' ? ESCORT_RISK : 1);
}
/** Erlös, wenn alles gut geht. */
export const convoyPay = (s: GameState, act: ConvoyAct): number => s.convoy!.gold * (act === 'detour' ? DETOUR_PAY : act === 'escort' ? ESCORT_PAY : act === 'home' || act === 'decoy' ? HOME_PAY : act === 'split' ? SPLIT_SHARE : 1);
export const convoyBlock = (s: GameState, act: ConvoyAct): boolean => convoyFleets(s) < (act === 'decoy' || act === 'split' ? 2 : act === 'escort' || act.startsWith('lane') ? 1 : 0);
/** Wie wahrscheinlich der Zug jeden Seeweg nimmt, wenn man alle Meldungen richtig verrechnet. */
export function laneOdds(s: GameState): number[] {
  const x = s.convoy!, w = [0, 1, 2].map((l) => (l === x.storm ? 0 : (l === x.radio ? RADIO_TRUE : (1 - RADIO_TRUE) / 2) * (l === x.boat ? BOAT_TRUE : (1 - BOAT_TRUE) / 2)));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((v) => v / sum);
}
// ---------- Selbst jagen: drei Frachter fahren hintereinander auf einem der drei Wege zu je sechs Feldern, fünf Salven müssen reichen ----------
export const HUNT_SHOTS = 5, HUNT_COLS = 6, HUNT_SHIPS = 3;
export const huntOpen = (s: GameState): boolean => convoyOpen(s) && s.convoy!.side === 'foe' && !convoyBlock(s, 'lane0');
export const huntFrom = (s: GameState): number => Math.floor(odd(s.convoy!.until * 3 + 1, s.convoy!.foe * 23 + 5) * (HUNT_COLS - HUNT_SHIPS + 1));
export const huntHit = (s: GameState, at: number): boolean => { const f = huntFrom(s), k = at % HUNT_COLS; return Math.floor(at / HUNT_COLS) === s.convoy!.lane && k >= f && k < f + HUNT_SHIPS; };
export const huntHits = (s: GameState): number => (s.convoy!.shots ?? []).filter((v) => huntHit(s, v)).length;
export function huntShoot(s: GameState, at: number): boolean {
  if (!huntOpen(s) || !Number.isInteger(at) || at < 0 || at >= 3 * HUNT_COLS || Math.floor(at / HUNT_COLS) === s.convoy!.storm || s.convoy!.shots?.includes(at)) return false;
  const l = (s.convoy!.shots ??= []); l.push(at);
  if (l.length >= HUNT_SHOTS || huntHits(s) >= HUNT_SHIPS) endHunt(s);
  return true;
}
/** Jedes versenkte Schiff bringt ein Drittel der Ladung. */
function endHunt(s: GameState): void {
  const x = s.convoy!, k = s.countries[s.player], f = s.countries[x.foe], n = huntHits(s), gold = (x.gold * n) / HUNT_SHIPS, by: ConvoyAct = `lane${x.lane as 0 | 1 | 2}`;
  delete s.convoy;
  if (!n) { s.events.push({ type: 'convoy', how: 'missed', by, foe: x.foe }); return; }
  k.treasury += gold;
  f.treasury = Math.max(0, f.treasury - gold);
  f.weary = Math.min(1, (f.weary ?? 0) + (WEARY * n) / HUNT_SHIPS);
  if (n === HUNT_SHIPS) bump(s, 'convoys');
  s.events.push({ type: 'convoy', how: 'caught', by, foe: x.foe, gold });
}
export function meetConvoy(s: GameState, act: ConvoyAct | 'none'): boolean {
  if (!convoyOpen(s)) return false;
  const x = s.convoy!;
  if (x.shots) return false; // die Jagd läuft schon
  if (act === 'none') { if (x.side !== 'foe') return false; delete s.convoy; return true; }
  if (!(x.side === 'own' ? CONVOY_OWN : CONVOY_FOE).includes(act) || convoyBlock(s, act)) return false;
  if (act === 'home' || act === 'decoy') s.countries[s.player].treasury += convoyPay(s, act);
  if (act === 'home') { s.events.push({ type: 'convoy', how: 'home', foe: x.foe, gold: convoyPay(s, act) }); delete s.convoy; return true; }
  x.risk = x.side === 'own' ? convoyRisk(s, act) : 0;
  x.act = act;
  x.until = s.day + (x.side === 'foe' ? HUNT : act === 'detour' ? SAIL_LONG : SAIL);
  s.events.push({ type: 'convoy', how: 'sail', by: act, foe: x.foe });
  return true;
}
function hurt(a: Army | undefined, share: number): void { if (a) a.strength *= 1 - share; }
function finish(s: GameState): void {
  const x = s.convoy!, p = s.player, act = x.act!, gold = convoyPay(s, act), k = s.countries[p];
  const done = (how: 'home' | 'lost' | 'fought' | 'trap' | 'calm' | 'caught' | 'missed', g?: number) => s.events.push({ type: 'convoy', how, by: act, foe: x.foe, ...(g ? { gold: g } : {}) });
  delete s.convoy;
  if (x.side === 'foe') {
    // Die Flotte, die lauern sollte, kann inzwischen gesunken sein
    if (!fleets(s, p).length || (act !== 'split' && act !== `lane${x.lane}`)) { done('missed'); return; }
    k.treasury += gold;
    s.countries[x.foe].treasury = Math.max(0, s.countries[x.foe].treasury - gold);
    s.countries[x.foe].weary = Math.min(1, (s.countries[x.foe].weary ?? 0) + WEARY);
    if (act === 'split') { hurt(best(s, p), FEE_FLEET); bump(s, 'convoysplit'); }
    bump(s, 'convoys');
    done('caught', gold);
    return;
  }
  const mine = best(s, p), foe = best(s, x.foe), raw = act === 'escort' ? x.risk! / ESCORT_RISK : x.risk!, r = odd(x.until, x.foe * 31 + 7);
  if (act === 'decoy') {
    if (!foe || !mine || r >= raw) { done('calm'); return; }
    hurt(foe, DECOY_HIT);
    hurt(mine, FEE_FLEET);
    bump(s, 'convoys');
    done('trap');
    return;
  }
  const guarded = act === 'escort' && mine, sunk = foe && r < (guarded ? x.risk! : raw);
  if (guarded && foe && r < raw) { hurt(mine, sunk ? 2 * FEE_FLEET : FEE_FLEET); hurt(foe, sunk ? FEE_FLEET : 2 * FEE_FLEET); }
  if (sunk) { addStab(s, p, LOST_STAB); done('lost'); return; }
  k.treasury += gold;
  bump(s, 'convoys');
  done(guarded && foe && r < raw ? 'fought' : 'home', gold);
}
export function convoyStep(s: GameState): void {
  const p = s.player, x = s.convoy;
  if (!s.cities || p < 0) return;
  if (x) {
    if (!s.countries[p].alive || s.exile) { delete s.convoy; return; }
    if (!atWar(s, p, x.foe)) {
      // Friede: Eigene Fracht kommt ungestört an, die Jagd ist vorbei
      if (x.act && x.act !== 'decoy' && x.side === 'own') { const g = convoyPay(s, x.act); s.countries[p].treasury += g; s.events.push({ type: 'convoy', how: 'home', foe: x.foe, gold: g }); }
      delete s.convoy;
      return;
    }
    // Lauert niemand mehr auf die Fracht, übernimmt ein anderer Feind, oder sie fährt ohne Frage und ohne Ruhm
    if (!x.act && x.side === 'own' && !best(s, x.foe)) {
      const e = enemiesOf(s, p).filter((c) => s.countries[c].alive && best(s, c)).sort((a, b) => might(s, b) - might(s, a) || a - b)[0];
      if (e === undefined) { s.countries[p].treasury += x.gold; s.events.push({ type: 'convoy', how: 'home', foe: x.foe, gold: x.gold }); delete s.convoy; return; }
      x.foe = e;
    }
    if (s.day < x.until) return;
    if (x.act) finish(s);
    else if (x.shots) endHunt(s);
    else if (x.side === 'own') meetConvoy(s, 'home');
    else delete s.convoy;
    return;
  }
  if (s.day % 5 !== 2 || s.day < (s.convoyNext ?? 0) || !s.countries[p].alive || s.exile || s.need || s.day - (s.asked ?? 0) < CONVOY_GAP) return;
  const foes = enemiesOf(s, p).filter((e) => s.countries[e].alive && s.wars.some((w) => ((w.a === p && w.b === e) || (w.b === p && w.a === e)) && s.day - w.start >= CONVOY_AGE));
  if (!foes.length || !ports(s, p)) return;
  const hunter = foes.filter((e) => fleets(s, e).length).sort((a, b) => might(s, b) - might(s, a) || a - b)[0];
  const prey = convoyFleets(s) ? foes.filter((e) => inc(s, e) >= 0.2 * inc(s, p) && ports(s, e)).sort((a, b) => inc(s, b) - inc(s, a) || a - b)[0] : undefined;
  const side = hunter !== undefined && (prey === undefined || s.convoySide !== 'own') ? 'own' : 'foe', foe = side === 'own' ? hunter : prey;
  if (foe === undefined) return;
  s.convoySide = side;
  s.convoyNext = s.day + (s.settings.victory.id === 'lifeline' ? CONVOY_BUSY : CONVOY_REST + jitter(s, 2, 90));
  if (side === 'own') s.convoy = { side, foe, gold: CARGO_DAYS * inc(s, p), until: s.day + CONVOY_ASK };
  else {
    const q = foe * 17 + p, lane = Math.floor(odd(s.day, q) * 3), other = (n: number) => (lane + 1 + Math.floor(odd(s.day + n, q) * 2)) % 3;
    s.convoy = {
      side, foe, gold: Math.min(HAUL_DAYS * inc(s, foe), CARGO_DAYS * inc(s, p)), until: s.day + CONVOY_ASK, lane, storm: other(1),
      radio: odd(s.day + 2, q) < RADIO_TRUE ? lane : other(3), boat: odd(s.day + 4, q) < BOAT_TRUE ? lane : other(5),
    };
  }
  s.events.push({ type: 'convoy', how: side === 'own' ? 'start' : 'spotted', foe });
}
