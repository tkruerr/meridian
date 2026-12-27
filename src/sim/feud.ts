// Widersacher (nur Spieler): Lässt die Welt ihn lange in Ruhe, wird ein Nachbar, der ihm gewachsen ist, zum Gegner. Ein Jahr
// lang rüstet er zum Angriff und schlägt los, sobald es sich für ihn lohnt. Der Spieler versöhnt sich, befestigt die Grenze,
// kommt ihm zuvor oder wartet ab. Aufmarsch und Auswege laufen danach wie bei jedem Angriff (ai-war.ts, loom.ts).

import { power } from './ai-diplomacy';
import { warAppeal, warMotive, seaTargets } from './ai-war';
import { DEFAULT_PARAMS, paramsOf } from './ai-params';
import { bump } from './counters';
import { GIANT_PAUSE, startGiant } from './giant';
import { addRelation, defendersOf, linked, relation } from './diplomacy';
import type { Fx } from './mods';
import { BOND_REL, BOND_TRUCE, BRAG_STAB, jabAwe, jabEnd, jabStep } from './jab';
import { weighty } from './pace';
import { addStab } from './realm';
import { enemiesOf, hasTruce } from './state';
import type { FeudAct, GameState } from './types';

/** Ruhige Tage, bis sich ein Widersacher findet, je nach Schwierigkeit; danach gilt wieder so viel Ruhe. */
export const FEUD_LULL = [1000, 640, 420] as const, FEUD_DAYS = 365, FEUD_ASK = 45, FEUD_RETRY = 40;
/** So viel riskanter plant der Widersacher, je nach Schwierigkeit. Für Einsteiger ist er ein Großmaul: schwächer, aber umso dreister. */
export const FEUD_BOLD = [3.5, 1.55, 1.55] as const;
export const FEUD_CHANCE = 18; // und so viel öfter
export const FEUD_PAY = 40, FEUD_CALM_REL = 25, FEUD_CALM_STAB = -3, FEUD_TRUCE = 540;
export const FEUD_ARM = 18, FEUD_GUARD: Fx = { def: 0.15 }, FEUD_AWE = 1.2;
export const FEUD_CLAIM = 270, FEUD_CLAIM_REL = -20, FEUD_CLAIM_STAB = 3, FEUD_STOOD = 5;
export const FEUD_ACTS: readonly FeudAct[] = ['calm', 'arm', 'claim'];

/** So viel stärker darf er höchstens sein: Er soll fordern, nicht überrollen. */
export const FEUD_LURES = [110, 210] as const, FEUD_LOYAL = 60, LURE_MAX = 2; // Tage, an denen er einen Helfer herauskauft; so verbunden bleibt einer treu; Weltmächte lassen sich nicht kaufen
export const FEUD_EVEN = 0.8;
export const FEUD_CAP = [1, 2.2, 4] as const;
const lull = (s: GameState): number => FEUD_LULL[s.settings.aiSkill ?? 1];
const bold = (s: GameState): number => FEUD_BOLD[s.settings.aiSkill ?? 1];
const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const feudCost = (s: GameState, act: FeudAct): number => (act === 'calm' ? inc(s) * FEUD_PAY : act === 'arm' ? inc(s) * FEUD_ARM : 0);
export const feudOpen = (s: GameState): boolean => !!s.feud && !s.feud.act && s.day <= s.feud.since + FEUD_ASK && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export const feudBlock = (s: GameState, act: FeudAct): boolean => s.countries[s.player].treasury < feudCost(s, act);
/** Wie stark der Widersacher den Spieler einschätzt: Wer sichtbar rüstet, wirkt gefährlicher. */
export const feudBold = (s: GameState, id: number, n: number): number => (s.feud?.foe === id && n === s.player ? bold(s) / (s.feud.act === 'arm' ? FEUD_AWE : 1) / jabAwe(s) : 1);

function end(s: GameState, how: 'calm' | 'war' | 'stood' | 'bond' | 'brag' | 'off'): void {
  const { foe } = s.feud!;
  delete s.feud;
  s.feudNext = s.day + lull(s);
  if (how === 'stood' || how === 'bond') { addStab(s, s.player, FEUD_STOOD); bump(s, 'feuds'); }
  if (how === 'bond') { addRelation(s, s.player, foe, BOND_REL); s.truces.push({ a: s.player, b: foe, until: s.day + BOND_TRUCE }); }
  if (how === 'brag') addStab(s, s.player, BRAG_STAB);
  if (how === 'stood' || how === 'bond' || how === 'brag') s.giantDue = true;
  if (how !== 'off') s.events.push({ type: 'feud', how, foe });
}
/** Wer passt? Ein Land in Reichweite, das den Spieler mit etwas mehr Wagemut angreifen würde. */
function pick(s: GameState): number {
  const p = s.player;
  const cap = FEUD_CAP[s.settings.aiSkill ?? 1] * power(s, p);
  let best = -1, top = 0.02;
  for (const c of s.countries) {
    if (!c.alive || c.id === p || c.overlord >= 0 || c.neutral !== undefined || linked(s, p, c.id) || hasTruce(s, p, c.id) || relation(s, c.id, p) > 35 || enemiesOf(s, c.id).length || power(s, c.id) > cap) continue;
    const near = s.stats[p].neighbors.includes(c.id);
    if (!near && !seaTargets(s, c.id).includes(p)) continue;
    // Schrecken nur deine Freunde ihn ab, sucht er trotzdem Streit: Er rüstet, wagt den Angriff aber erst, wenn du allein dastehst
    const q = paramsOf(s, c.id) ?? DEFAULT_PARAMS, raw = near && power(s, c.id) >= FEUD_EVEN * power(s, p) ? 0.02 + 0.01 * (1 - relation(s, c.id, p) / 100) : 0;
    const v = Math.max(raw, warAppeal(s, c.id, p, { ...q, warRatio: q.warRatio * bold(s) * (near ? 1 : 0.8) })) * (c.rival === p ? 1.5 : 1);
    if (v > top) { top = v; best = c.id; }
  }
  return best;
}
/** Der Helfer, den der Widersacher herauskauft: der stärkste, der dem Spieler nicht eng verbunden ist. -1: Alle stehen fest zu ihm. */
export function lureTarget(s: GameState): number {
  const p = s.player, foe = s.feud!.foe;
  return defendersOf(s, p).filter((x) => x !== foe && s.countries[x].overlord !== p && s.countries[p].overlord !== x && relation(s, x, p) < FEUD_LOYAL && !hasTruce(s, x, foe) && !linked(s, x, foe) && power(s, x) <= LURE_MAX * power(s, foe))
    .sort((a, b) => power(s, b) - power(s, a) || a - b)[0] ?? -1;
}
export function feudStep(s: GameState): void {
  const p = s.player, x = s.feud;
  if (!s.cities || p < 0 || !s.countries[p].alive) return;
  s.feudNext ??= s.day + lull(s);
  const foes = enemiesOf(s, p);
  if (x) {
    if (foes.includes(x.foe)) end(s, 'war');
    else if (!s.countries[x.foe].alive || s.exile || linked(s, p, x.foe) || hasTruce(s, p, x.foe) || s.countries[p].overlord >= 0) end(s, 'off');
    else if ((FEUD_LURES as readonly number[]).includes(s.day - x.since)) {
      const by = lureTarget(s);
      if (by >= 0) { s.truces.push({ a: x.foe, b: by, until: s.day + FEUD_DAYS }); s.events.push({ type: 'feud', how: 'lure', foe: x.foe, by }); }
    } else if (s.day >= x.until && !s.countries[x.foe].plan) { end(s, jabEnd(s)); return; }
    if (s.feud) jabStep(s);
    return;
  }
  // Nur echte Ruhe zählt: Nach jedem Krieg beginnt die Frist von vorn
  if (foes.length) { s.feudNext = Math.max(s.feudNext, s.day + Math.round(lull(s) * 0.7)); return; }
  if (s.day < s.feudNext || s.exile || s.giant || s.countries[p].overlord >= 0 || s.plot || s.finale?.path || !weighty(s)) return;
  // Erst ein Widersacher, dann der Bund, dann wieder einer: So fordert nicht jahrzehntelang derselbe Nachbar heraus
  if (s.giantDue && startGiant(s)) { delete s.giantDue; s.feudNext = s.day + GIANT_PAUSE * lull(s); return; }
  const foe = pick(s);
  if (foe < 0 && startGiant(s)) { s.feudNext = s.day + GIANT_PAUSE * lull(s); return; }
  if (foe < 0) { s.feudNext = s.day + FEUD_RETRY; return; }
  s.feud = { foe, since: s.day, until: s.day + FEUD_DAYS, why: warMotive(s, foe, p) };
  s.events.push({ type: 'feud', how: 'start', foe });
}
export function meetFeud(s: GameState, act: FeudAct | 'none'): boolean {
  const x = s.feud, p = s.player;
  if (!x || !feudOpen(s)) return false;
  if (act === 'none') { x.act = 'none'; return true; }
  if (!FEUD_ACTS.includes(act) || feudBlock(s, act)) return false;
  const gold = feudCost(s, act);
  s.countries[p].treasury -= gold;
  if (act === 'calm') {
    s.countries[x.foe].treasury += gold / 2;
    addRelation(s, p, x.foe, FEUD_CALM_REL);
    addStab(s, p, FEUD_CALM_STAB);
    s.truces.push({ a: p, b: x.foe, until: s.day + FEUD_TRUCE });
    end(s, 'calm');
    return true;
  }
  x.act = act;
  if (act === 'arm') s.feudGuard = s.day + FEUD_DAYS;
  else {
    (s.claims ??= []).push({ a: p, b: x.foe, until: s.day + FEUD_CLAIM });
    addRelation(s, p, x.foe, FEUD_CLAIM_REL);
    addStab(s, p, FEUD_CLAIM_STAB);
  }
  s.events.push({ type: 'feud', how: act, foe: x.foe });
  return true;
}
/** Befestigte Grenze: hilft ein Jahr lang, auch im Krieg danach. */
export const feudFx = (s: GameState): Fx | undefined => ((s.feudGuard ?? 0) > s.day ? FEUD_GUARD : undefined);
