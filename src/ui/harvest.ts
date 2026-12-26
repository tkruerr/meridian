// Den Sieg einfahren: Welcher Feind würde jetzt unterschreiben, was gibt er höchstens her, und warum lohnt es sich gerade?

import { REPAR_SHARE, RESTRAINT_GAP, THREAT_COALITION, TREATY_YEARS, borderLand, cityLand, clauseCost, clauseGold, clauseOptions, enemiesOf, findWar, inTrouble, isGive, treatyBudget, type Clause, type GameState } from '../sim';

export const RIPE_DAYS = 60, RIPE_LONG = 365, RIPE_WEARY = 0.35, RIPE_STAB = 45, RIPE_RICH = 45;
export const RIPE_CRUSH = 2.5; // wer so weit überlegen ist, kann auch das ganze Land holen
const DAYS = TREATY_YEARS * 365;

/** Was eine Klausel dem Spieler in den nächsten fünf Jahren ungefähr einbringt, in Gold. */
function worth(s: GameState, by: number, on: number, c: Clause): number {
  const mine = Math.max(0.05, s.stats[by].income), foe = Math.max(0.05, s.stats[on].income), land = (n: number, f: number) => (n / Math.max(20, s.stats[on].cells)) * foe * DAYS * 0.5 * f;
  switch (c.split(':')[0]) {
    case 'back': return (clauseCost(s, by, on, c) / 80) * mine * DAYS * 1.5; // eigenes Land zuerst
    case 'gold': return clauseGold(s, on, on);
    case 'repar': return REPAR_SHARE * foe * DAYS;
    case 'border': return land(borderLand(s, by, on).length, 1);
    case 'city': return land(cityLand(s, by, on, Number(c.split(':')[1])).length, 1.3);
    case 'tech': return 40 * mine;
    case 'disarm': return 20 * mine;
    case 'humble': case 'allies': return 15 * mine;
  }
  return 0; // ein befreites Land nützt vor allem dem befreiten Land
}

/** Das wertvollste Paket, das `on` gerade noch unterschreibt (Rucksackproblem über die Punkte). null: Es will keinen Frieden. */
export function bestTerms(s: GameState, on: number): Clause[] | null {
  const p = s.player, budget = Math.floor(treatyBudget(s, p, on));
  if (budget < 0) return null;
  const best: { v: number; list: Clause[] }[] = Array.from({ length: budget + 1 }, () => ({ v: 0, list: [] }));
  let city = false;
  for (const c of clauseOptions(s, p, on)) {
    if (isGive(c)) continue;
    // Gebiete mehrerer Städte können sich überschneiden: höchstens eine Stadt, die größte steht vorn
    if (c.startsWith('city:')) { if (city) continue; city = true; }
    const cost = Math.max(1, clauseCost(s, p, on, c)), v = worth(s, p, on, c);
    if (v <= 0) continue;
    for (let b = budget; b >= cost; b--) { const x = best[b - cost]; if (x.v + v > best[b].v) best[b] = { v: x.v + v, list: [...x.list, c] }; }
  }
  return best[budget].list;
}

/** Gäbe der Gegner deutlich mehr her, als er selbst anbietet? */
export function canAskMore(s: GameState, on: number, offered: readonly Clause[]): boolean {
  const v = (l: readonly Clause[]) => l.reduce((n, c) => n + worth(s, s.player, on, c), 0), best = bestTerms(s, on);
  return !!best && v(best) > 1.2 * v(offered);
}

export type RipeWhy = 'weary' | 'stab' | 'money' | 'many' | 'long' | 'rich' | 'threat';
/** Ein Krieg, der jetzt am besten endet: Der Gegner unterschreibt, und weiterzukämpfen kostet mehr, als es bringt. */
export function ripePeace(s: GameState): { foe: number; list: Clause[]; why: RipeWhy } | null {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || inTrouble(s)) return null; // im verlorenen Krieg helfen die Auswege
  const k = s.countries[p], st = s.stats[p], foes = enemiesOf(s, p);
  let out: { foe: number; list: Clause[]; why: RipeWhy } | null = null, top = -1;
  for (const e of foes) {
    const days = s.day - findWar(s, p, e)!.start;
    if (days < RIPE_DAYS) continue;
    const budget = treatyBudget(s, p, e);
    if (budget < 0 || budget <= top) continue;
    const why: RipeWhy | '' = (k.weary ?? 0) >= RIPE_WEARY ? 'weary' : (k.stab ?? 60) < RIPE_STAB ? 'stab' : k.treasury < 0 || st.upkeep > st.income ? 'money' : k.threat >= THREAT_COALITION - RESTRAINT_GAP ? 'threat' : foes.length > 1 ? 'many' : days >= RIPE_LONG ? 'long' : budget >= RIPE_RICH && st.armyStrength < RIPE_CRUSH * s.stats[e].armyStrength ? 'rich' : '';
    const list = why ? bestTerms(s, e) : null;
    if (!why || !list) continue;
    top = budget; out = { foe: e, list, why };
  }
  return out;
}
