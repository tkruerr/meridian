// Entscheidungen: Alle paar Monate stellt das Reich den Spieler vor eine Wahl (Ernte, Flüchtlinge, Grenzzwischenfall …).
// So passiert auch im Frieden etwas, und Gold bekommt einen Zweck. Nur für den Spieler; die KI braucht das nicht.
// Die Auswahl hängt nicht am Zufallsstrom der Simulation, damit KI und Kriege unverändert bleiben.

import { bump } from './counters';
import { thirdOf, thirdOpen } from './third';
import { ARMY_SIZE } from './balance';
import { addRelation, allied } from './diplomacy';
import { first, grim, IDLE_PULL, idle, weighty } from './pace';
import { atWar, enemiesOf } from './state';
import { applyEffect, costPay, moreDilemma, MORE_DILEMMAS, type Effect } from './dilemma-more';
import { LAGE, NOT_LAGE } from './dilemma-lage';
import { STORY_SHARE, dueSequel, openStory, planSequel, storyDef } from './story';
import { borderLand } from './treaty';
import { NONE, type GameState } from './types';

export const DILEMMA_KINDS = ['harvest', 'refugees', 'festival', 'reform', 'incident', 'trade'] as const;
export type DilemmaKind = (typeof DILEMMA_KINDS)[number];
export interface Dilemma { kind: string; other: number; until: number }

export const DILEMMA_FIRST = 30; // erste Entscheidung nach so vielen Tagen
export const DILEMMA_GAP = 110; // dann alle 110 bis 170 Tage
export const DILEMMA_SPREAD = 60, VAULT_DAYS = 200;
export const OWN_SHARE = 0.7; // so oft wird eine Entscheidung mit offenem drittem Weg vorgezogen
export const LAGE_SHARE = 0.5; // so oft kommt eine Entscheidung zur Lage des Landes, wenn eine passt
const SEEN_MAX = 20; // so viele andere Entscheidungen liegen mindestens zwischen zwei gleichen (mit kleinem Vorrat weniger)
export const DILEMMA_DAYS = 45; // so lange bleibt sie offen, dann gilt die zweite Wahl

/** Jede Partie stellt andere Fragen, auch mit demselben Land. */
const salt = (s: GameState): number => s.player + ((s.relSeed ?? 0) % 9973) * 31;
function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Was die erste Wahl kostet (in Gold), abhängig vom Einkommen. 0 = kostenlos. */
export function dilemmaCost(s: GameState, d: Dilemma, opt = 0): number {
  const inc = costPay(s);
  if (opt === 2) return Math.max(0, -(thirdOf(d.kind)?.fx.gold ?? 0)) * inc;
  const more = moreDilemma(d.kind);
  if (more) return Math.max(0, -(more.a.gold ?? 0)) * inc;
  return d.kind === 'refugees' ? inc * 15 : d.kind === 'festival' ? inc * 20 : d.kind === 'reform' ? inc * 40 : 0;
}

/** Was die erste Wahl bringt: Gold oder Truppen (für die Anzeige). */
export function dilemmaGain(s: GameState, d: Dilemma): { gold: number; men: number } {
  const inc = Math.max(0.5, s.stats[s.player].income), cap = s.stats[s.player].manpowerCap;
  switch (d.kind) {
    case 'harvest': return { gold: inc * 30, men: cap * 0.15 };
    case 'refugees': return { gold: 0, men: cap * 0.2 };
    case 'incident': return { gold: 0, men: cap * 0.05 };
    case 'trade': return { gold: inc * 20, men: 0 };
    default: return { gold: 0, men: 0 };
  }
}

type Who = (s: GameState, p: number, n: number) => boolean;
function neighbour(s: GameState, p: number, r: number, peaceful: boolean, who?: Who): number {
  const list = s.stats[p].neighbors.filter((n) => (!who || who(s, p, n)) && n !== NONE && s.countries[n]?.alive && !atWar(s, p, n) && (!peaceful || !allied(s, p, n)) && s.countries[n].overlord !== p);
  return list.length ? list[Math.floor(r * list.length)] : -1;
}

const LAND_ONLY = ['town', 'dam', 'border', 'incident']; // davon kann ein Inselland mit seinem Nachbarn jenseits des Meeres nichts erzählen
/** Meist kommt eine Frage, auf die das Land eine eigene Antwort hat (third.ts), wenn eine zur Auswahl steht. */
function own<T extends { kind: string }>(s: GameState, list: T[]): T[] {
  if (hash(s.day + 11, salt(s) + 29) >= OWN_SHARE) return list;
  const mine = list.filter((d) => thirdOpen(s, d.kind));
  return mine.length ? mine : list;
}
/** Steht der Feind im Land, geht es nur noch darum. */
export const GRIM_KINDS: readonly Dilemma['kind'][] = ['refugees', 'nightRiots', 'emptyVault', 'fieldPost', ...NOT_LAGE.map((d) => d.kind)];
export const GRIM_GAP = 45; // dann drängt die Zeit: So viele Tage liegen zwischen zwei großen Fragen, statt monatelang zu schweigen
function pick(s: GameState): Dilemma | null {
  const p = s.player, k = s.countries[p];
  if (grim(s)) {
    const l = GRIM_KINDS.filter((x) => { const m = LAGE.find((d) => d.kind === x); return !s.seen?.slice(-4).includes(x) && (!m?.when || m.when(s, p)); });
    return l.length ? { kind: l[Math.floor(hash(s.day, salt(s) + 7) * l.length)], other: -1, until: s.day + DILEMMA_DAYS } : null;
  }
  // Wer auf einem Berg Gold sitzt, wird darauf angesprochen, bevor er ihn vergisst
  if (s.cities && !s.seen?.includes('fullVault') && k.treasury > VAULT_DAYS * Math.max(0.05, s.stats[p].income)) return { kind: 'fullVault', other: -1, until: s.day + DILEMMA_DAYS };
  const r = hash(s.day, salt(s) + 7), r2 = hash(s.day + 1, salt(s) + 11);
  const ok: DilemmaKind[] = ['harvest', 'refugees'];
  if ((k.weary ?? 0) >= 0.1 || k.threat >= 15) ok.push('festival');
  if (s.armies.some((a) => a.owner === p)) ok.push('reform');
  const other = neighbour(s, p, r2, false);
  const sea = other >= 0 && !!s.cities && !borderLand(s, p, other).length, fits = (x: { kind: string }) => !sea || !LAND_ONLY.includes(x.kind);
  if (other >= 0) ok.push(...(sea ? [] : (['incident'] as const)), 'trade');
  if (s.cities && hash(s.day + 5, salt(s) + 17) < STORY_SHARE) {
    const st = openStory(s, r, other >= 0, fits);
    if (st) return { kind: st.kind, other: st.other ? other : -1, until: s.day + DILEMMA_DAYS };
  }
  if (s.cities && hash(s.day + 8, salt(s) + 19) < LAGE_SHARE) {
    // Passend zur Lage des Landes; jede kommt erst wieder, wenn der Vorrat durch ist
    const list = LAGE.filter((d) => !s.seen?.includes(d.kind) && (!d.when || d.when(s, p))).map((d) => ({ kind: d.kind, other: d.other ? neighbour(s, p, r2, false, d.who) : -2 })).filter((d) => d.other !== -1);
    if (list.length) { const l = own(s, list), x = l[Math.floor(r * l.length)]; return { kind: x.kind, other: Math.max(-1, x.other), until: s.day + DILEMMA_DAYS }; }
  }
  const fresh = ok.filter((x) => !s.seen?.includes(x));
  if (s.cities && (hash(s.day + 2, salt(s) + 13) < 0.8 || !fresh.length)) {
    const every = MORE_DILEMMAS.filter((d) => (!d.other || other >= 0) && fits(d) && (!d.when || d.when(s, p))), unseen = every.filter((d) => !s.seen?.includes(d.kind)), more = unseen.length ? own(s, unseen) : every.sort((x, y) => s.seen!.lastIndexOf(x.kind) - s.seen!.lastIndexOf(y.kind)).slice(0, 5);
    const m = more[Math.floor(r * more.length)];
    return { kind: m.kind, other: m.other ? other : -1, until: s.day + DILEMMA_DAYS };
  }
  const from = fresh.length ? fresh : ok;
  const kind = from[Math.floor(r * from.length)];
  return { kind, other: kind === 'incident' || kind === 'trade' ? other : -1, until: s.day + DILEMMA_DAYS };
}

/** Wirkungen einer Wahl bei den neuen Entscheidungen (für die Anzeige), sonst null. */
export function dilemmaEffects(d: Dilemma, opt: number): Effect | null {
  if (opt === 2) return thirdOf(d.kind)?.fx ?? null;
  const m = moreDilemma(d.kind);
  return m ? (opt === 0 ? m.a : m.b) : null;
}

export function dilemmaStep(s: GameState): void {
  const p = s.player;
  if (s.dilemma && !s.countries[p]?.alive) delete s.dilemma; // mit dem Land fällt auch die Frage weg
  if (p < 0 || !s.countries[p]?.alive || s.result) return;
  if (s.dilemma) {
    if (s.day >= s.dilemma.until) resolveDilemma(s, 1);
    return;
  }
  s.nextDilemma ??= first(s, DILEMMA_FIRST, 812, 6, 16);
  if (s.cities && !weighty(s)) return; // andere Fragen gehen vor
  const seq = grim(s) ? null : dueSequel(s); // Fortsetzungen warten, bis der Feind aus dem Land ist
  if (seq) {
    s.dilemma = { ...seq, until: s.day + DILEMMA_DAYS };
    s.nextDilemma = Math.max(s.nextDilemma, s.day + 40); // nicht zwei Entscheidungen direkt hintereinander
    s.events.push({ type: 'dilemma', kind: seq.kind, other: seq.other });
    return;
  }
  // Nach langer Ruhe im Frieden kommt die nächste Entscheidung früher
  if (s.cities && grim(s)) { if (s.day < Math.min(s.nextDilemma, (s.bigAsk ?? 0) + GRIM_GAP)) return; }
  else if (s.day < s.nextDilemma - (s.cities && idle(s) && !enemiesOf(s, p).length ? IDLE_PULL : 0)) return;
  s.nextDilemma = s.day + DILEMMA_GAP + Math.floor(hash(s.day, salt(s) + 3) * DILEMMA_SPREAD);
  const d = pick(s);
  if (!d) return;
  s.dilemma = d;
  if (s.cities && !storyDef(d.kind)) { s.seen = [...(s.seen ?? []), d.kind].slice(-SEEN_MAX); }
  s.events.push({ type: 'dilemma', kind: d.kind, other: d.other });
}

export function canChoose(s: GameState, opt: number): boolean {
  const d = s.dilemma;
  if (!d || (opt !== 0 && opt !== 1 && opt !== 2) || (opt === 2 && !thirdOpen(s, d.kind))) return false;
  if (opt === 1) return true;
  if ((d.kind === 'incident' || d.kind === 'trade' || moreDilemma(d.kind)?.other) && !s.countries[d.other]?.alive) return false;
  const cost = dilemmaCost(s, d, opt);
  return cost <= 0 || s.countries[s.player].treasury >= cost;
}

/** Wahl 0 ist die eigentliche Entscheidung, Wahl 1 das Abwarten bzw. die Alternative, Wahl 2 der dritte Weg (third.ts). */
export function resolveDilemma(s: GameState, opt: number): boolean {
  const d = s.dilemma, p = s.player;
  if (!d || !canChoose(s, opt)) return false;
  const k = s.countries[p], st = s.stats[p];
  const g = dilemmaGain(s, d);
  const fx = dilemmaEffects(d, opt);
  if (fx) applyEffect(s, fx, d.other);
  else if (opt === 0) {
    k.treasury -= dilemmaCost(s, d);
    k.treasury += g.gold;
    if (d.kind !== 'harvest') k.manpower = Math.min(st.manpowerCap, k.manpower + g.men);
    if (d.kind === 'festival') { k.weary = Math.max(0, (k.weary ?? 0) - 0.3); k.threat = Math.max(0, k.threat - 8); }
    if (d.kind === 'reform') for (const a of s.armies) if (a.owner === p) { a.strength = Math.min(ARMY_SIZE, a.strength * 1.15); a.morale = 1; }
    if (d.kind === 'incident') addRelation(s, p, d.other, -25);
    if (d.kind === 'trade') addRelation(s, p, d.other, 20);
  } else {
    // Die Alternative: bei der Ernte Truppen statt Gold, beim Zwischenfall Entspannung
    if (d.kind === 'harvest') k.manpower = Math.min(st.manpowerCap, k.manpower + g.men);
    if (d.kind === 'incident' && s.countries[d.other]?.alive) addRelation(s, p, d.other, 15);
  }
  if (opt === 2) bump(s, 'thirds');
  delete s.dilemma;
  planSequel(s, d.kind, opt, d.other, hash(s.day + 3, salt(s) + 23));
  s.events.push({ type: 'dilemmaDone', kind: d.kind, opt, other: d.other });
  return true;
}
