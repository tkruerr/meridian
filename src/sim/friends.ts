// Freunde finden, bevor der starke Nachbar kommt: Wer schließt jetzt ein Bündnis, wer schützt gegen Geld, um wen lohnt es
// sich zu werben? Im Krieg: welcher Ausweg jetzt offensteht. Für „Lage“ und den Außenminister. Ohne Zufallsstrom.

import { canImproveRelations, capitalBesieged, improveCost, warScore, type Command } from './actions';
import { FRIEND_NEAR, neighborRisk, type Risk } from './advice';
import { power } from './ai-diplomacy';
import { ALLIANCE_MIN_REL, DIPLO_INTERVAL, IMPROVE_COOLDOWN_DAYS, REL_DECAY, REL_IMPROVE, THREAT_COALITION } from './balance';
import { alliesOf, canAlly, linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { pleaBlock } from './plea';
import { shieldCost, shieldOffers, shieldsOf } from './shield';
import { atWar, enemiesOf, findWar } from './state';
import { isGive, pickClauses, treatyBudget, treatyRest, type Clause } from './treaty';
import type { GameState } from './types';
import { cheapPeace, foeRatio, homePeace, inTrouble, lostShare, STRONG, STRONG_LOST, sueList, sueBlock, worstFoe, helpersOf, sideRatio } from './ways';

export const WOO_VISITS = 4; // mehr Besuche dauern zu lange, um noch zu schützen
export const SUE_LOST = 0.1; // ab so viel verlorenem Kernland bittet der Außenminister um Frieden

/** Um wen lohnt es sich zu werben? Stark, nah und mit wenigen Besuchen zu gewinnen. */
export function wooTarget(s: GameState, p: number, foe: number): { c: number; n: number } | null {
  if (s.countries[p].threat >= THREAT_COALITION) return null;
  const mine = power(s, p), top = power(s, foe), step = REL_IMPROVE - (REL_DECAY * IMPROVE_COOLDOWN_DAYS) / DIPLO_INTERVAL;
  let best: { c: number; n: number } | null = null, max = 0;
  for (const x of s.countries) {
    if (x.id === foe || !canAlly(s, p, x.id) || linked(s, x.id, foe)) continue;
    const v = power(s, x.id), near = s.stats[p].neighbors.includes(x.id);
    if (v < 0.25 * mine || (!near && cellDistance(x.capital, s.countries[p].capital, s.W) > FRIEND_NEAR)) continue;
    const gap = ALLIANCE_MIN_REL - relation(s, p, x.id), n = gap <= 0 ? 0 : 1 + Math.max(0, Math.ceil((gap - REL_IMPROVE) / Math.max(1, step)));
    if (!n || n > WOO_VISITS) continue; // 0: steht schon für ein Bündnis bereit
    const w = (Math.min(v, top) / n) * (near ? 1.2 : 1);
    if (w > max) { max = w; best = { c: x.id, n }; }
  }
  return best;
}
export interface FriendStep { act: 'ally' | 'shield' | 'woo'; c: number; cmds: Command[]; cost: number; n: number; risk: Risk }
/** Der nächste Schritt zu mehr Sicherheit, solange ein Nachbar gefährlich ist: Bündnis, Schutzmacht oder ein Besuch. */
export function* friendSteps(s: GameState, p: number): Generator<FriendStep> {
  const risk = neighborRisk(s, p);
  if (!risk) return;
  if (risk.ally >= 0) yield { act: 'ally', c: risk.ally, cmds: [{ t: 'proposeAlliance', target: risk.ally }], cost: 0, n: 0, risk };
  if (!shieldsOf(s, p).length) {
    const by = shieldOffers(s, p).find((x) => x.why === 'ok' && x.id !== risk.c && !linked(s, x.id, risk.c));
    if (by) yield { act: 'shield', c: by.id, cmds: [{ t: 'protect', target: by.id }], cost: shieldCost(s, p), n: 0, risk };
  }
  const woo = s.countries[p].nextImprove <= s.day ? wooTarget(s, p, risk.c) : null;
  if (woo && canImproveRelations(s, p, woo.c)) yield { act: 'woo', c: woo.c, cmds: [{ t: 'improveRelations', target: woo.c }], cost: improveCost(s, p), n: woo.n, risk };
}
export interface PeaceStep { act: 'peace' | 'plea' | 'sue'; c: number; cmds: Command[] }
/** Was der Außenminister in einem Krieg tut, der schlecht läuft oder den man nicht gewinnen kann. */
const FIRM = 0.9, FIRM_DAYS = 365, STALE_DAYS = 240, REAP_LONG = 540, REAP_WEARY = 0.35, HELP_DAYS = 120, OWN_WAR = 60;
/** Kämpfen Verbündete mit uns und reicht es zusammen? Dann zahlt niemand für einen Frieden: Früher gab der General nach drei Wochen
 *  ein Viertel des Landes her, während die Hilfe schon an der Grenze stand. Gemessen in 20 Kriegen: Durchhalten war nie schlechter und fünfmal viel besser. */
export const BACKED_RATIO = 2, BACKED_LOST = 0.5;
export function backed(s: GameState): boolean {
  return lostShare(s) < BACKED_LOST && helpersOf(s).length > 0 && sideRatio(s) <= BACKED_RATIO;
}
/** Solange der Feind nicht doppelt so stark ist, holt man verlorenes Land in den ersten Monaten oft zurück: Ein Friede gäbe es für immer her, auch
 *  wenn gerade jemand vor der Hauptstadt steht. Zusammen mit der freigegebenen Kriegskasse (muster.ts) gemessen in 72 Angriffen über je ein Jahr:
 *  nach dem alten Verhalten gleich viel Land wie zuvor, so rund ein Achtel mehr. */
export const HOPE_RATIO = 2, HOPE_LOST = 0.6, HOPE_DAYS = 150, HOPE_FREE = 0.02;
const hopeful = (s: GameState, start: number): boolean => foeRatio(s) < HOPE_RATIO && lostShare(s) < HOPE_LOST && s.day - start < HOPE_DAYS;
/** Der billigste Frieden; bliebe dabei Heimat beim Gegner, lieber einer, der sie zurückbringt. */
const homely = (s: GameState, foe: number): Clause[] | null => { const l = cheapPeace(s, foe); return l && !l.includes('back') && !l.some(isGive) ? homePeace(s, foe) ?? l : l; };
export function* peaceSteps(s: GameState): Generator<PeaceStep> {
  const p = s.player, foes = enemiesOf(s, p), bad = inTrouble(s);
  // Festgefahren: Nach langer Zeit gehört uns kein Feld des Gegners, und er lässt uns ohne Bedingungen gehen
  for (const e of foes) if (atWar(s, p, e) && s.day - findWar(s, p, e)!.start >= STALE_DAYS && !s.owner.some((o, c) => o === p && s.core[c] === e) && cheapPeace(s, e)?.some(isGive) === false) yield { act: 'peace', c: e, cmds: [{ t: 'treaty', target: e, list: homely(s, e)! }] };
  // Gewonnen und nichts geht mehr voran: Der Minister erntet, statt noch Jahre zu belagern. Wem wir halfen, der hat vielleicht längst Frieden
  if (!bad) for (const e of foes) {
    if (!atWar(s, p, e)) continue;
    const w = findWar(s, p, e)!, age = s.day - w.start, score = warScore(s, w, p), alone = w.help !== undefined && !findWar(s, w.help, e);
    if (score <= 0 || !(alone ? age >= HELP_DAYS : age >= REAP_LONG || (age >= STALE_DAYS && (s.countries[p].weary ?? 0) >= REAP_WEARY))) continue;
    const list = pickClauses(s, p, e, treatyBudget(s, p, e) * 0.95);
    if (treatyRest(s, p, e, list) >= 0) yield { act: 'peace', c: e, cmds: [{ t: 'treaty', target: e, list }] };
  }
  if (!foes.length || (!bad && foeRatio(s) < 1.5)) return;
  // Wer noch stärker ist und kaum Land verloren hat, hat den Krieg nicht verloren: Er bezahlt nicht für den Frieden, und einen
  // eigenen Angriff bricht er nach ein paar verlorenen Feldern nicht ab
  const held = backed(s), firm = held || foeRatio(s) < FIRM && lostShare(s) < (foeRatio(s) < STRONG ? STRONG_LOST : SUE_LOST) && !capitalBesieged(s, p);
  for (const e of [...foes].sort((a, b) => power(s, b) - power(s, a) || a - b)) {
    if (!atWar(s, p, e)) continue;
    const list = homely(s, e);
    const w = findWar(s, p, e)!;
    if (hopeful(s, w.start) && (list?.some(isGive) || lostShare(s) > HOPE_FREE)) continue;
    if (firm && (list?.some(isGive) || (w.a === p && s.day - w.start < FIRM_DAYS))) continue;
    // Den Krieg wollte der Spieler selbst: Solange daheim nichts brennt, bekommt er Zeit, bevor der Minister ihn beendet
    if (!bad && w.a === p && w.help === undefined && s.day - w.start < OWN_WAR) continue;
    if (list && (bad || !list.includes('land'))) yield { act: 'peace', c: e, cmds: [{ t: 'treaty', target: e, list }] };
  }
  for (const a of alliesOf(s, p)) for (const e of foes) if (pleaBlock(s, p, a, e) === '') yield { act: 'plea', c: a, cmds: [{ t: 'plea', target: a, foe: e }] };
  // Lieber früh Gold und Waffen geben als später das ganze Land verlieren
  const worst = worstFoe(s);
  if (held || worst < 0 || hopeful(s, findWar(s, p, worst)?.start ?? s.day) || !(lostShare(s) >= SUE_LOST || capitalBesieged(s, p)) || foeRatio(s) < 1.2 || sueBlock(s, worst) !== '') return;
  for (const kind of ['gold', 'arms', 'land'] as const) if (sueList(s, worst, kind)) yield { act: 'sue', c: worst, cmds: [{ t: 'sue', target: worst, kind }] };
}
