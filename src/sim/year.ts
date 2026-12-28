// Jahresbilanz (nur Spieler): Einmal im Jahr vergleicht das Land sich mit dem Vorjahr, und der Spieler gibt für das
// neue Jahr eine Losung aus. Dieselbe Losung gilt nie zweimal hintereinander.

import type { Fx } from './mods';
import { ranking } from './victory';
import { addStab } from './realm';
import type { GameState, MottoId, OmenId, SkyId, YearMark } from './types';

export const MOTTOS: readonly MottoId[] = ['work', 'unity', 'guard', 'mind'];
export const MOTTO_FX: Record<MottoId, Fx> = { work: { income: 0.05 }, unity: { stab: 6 }, guard: { def: 0.06, upkeep: -0.04 }, mind: { research: 0.1 } };
export const YEAR_PICK = 60; // so lange lässt sich die Losung ausgeben

const mark = (s: GameState): YearMark => {
  const p = s.player, st = s.stats[p];
  return { rank: ranking(s).findIndex((r) => r.id === p) + 1, cells: st.cells, income: st.income, army: st.armyStrength, techs: s.countries[p].techs?.length ?? 0 };
};
export function yearStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p]?.alive) { s.year = undefined; return; }
  if (!s.year) { s.year = { now: mark(s), start: s.day }; return; }
  if (s.day % 365) return;
  const id = s.year.omen, won = !!id && omenState(s)!.ok;
  if (won) { s.countries[p].treasury += omenGold(s); addStab(s, p, OMEN_STAB); }
  s.year = { prev: s.year.now, now: mark(s), start: s.day, last: s.year.motto ?? s.year.last, ...(id ? { told: { id, won } } : {}) };
  s.events.push({ type: 'year', from: s.year.prev!.rank, to: s.year.now.rank });
}
/** Steht eine Losung aus? */
export const mottoOpen = (s: GameState): boolean => !!s.year?.prev && !s.year.motto && !s.year.skip && s.day <= s.year.start + YEAR_PICK && !s.exile;
export function setMotto(s: GameState, id: MottoId | 'none'): boolean {
  if (!mottoOpen(s)) return false;
  if (id === 'none') { s.year!.skip = true; return true; }
  if (!MOTTOS.includes(id) || id === s.year!.last) return false;
  s.year!.motto = id;
  return true;
}
export const mottoFx = (s: GameState): Fx | null => (s.year?.motto ? MOTTO_FX[s.year.motto] : null);

// Bleigießen an Silvester: Drei Deutungen stehen zur Wahl, jede ist ein kleines Ziel bis zum nächsten Silvester. Wer es
// erreicht, bekommt Gold und Stabilität; wer nicht, hat nur schlechtes Blei gehabt.
export const OMENS: readonly OmenId[] = ['crown', 'bread', 'sword', 'star', 'heart', 'house', 'dove', 'clover'];
export const OMEN_STAB = 5, OMEN_DAYS = 20, OMEN_INCOME = 0.1, OMEN_ARMY = 0.2, OMEN_TECHS = 3, OMEN_CALM = 65, OMEN_SAVE = 90;
export const omenGold = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * OMEN_DAYS;
/** Stand einer Deutung, gemessen an der letzten Bilanz: Wert, Ziel und ob sie gerade zutrifft. */
export function omenAt(s: GameState, id: OmenId): { have: number; goal: number; ok: boolean } {
  const p = s.player, st = s.stats[p], c = s.countries[p], a = s.year!.now;
  const up = (have: number, goal: number) => ({ have, goal, ok: have >= goal });
  switch (id) {
    case 'crown': { const have = ranking(s).findIndex((r) => r.id === p) + 1, goal = Math.max(1, a.rank - 1); return { have, goal, ok: have <= goal }; }
    case 'bread': return up(st.income, a.income * (1 + OMEN_INCOME));
    case 'sword': return up(st.armyStrength, a.army * (1 + OMEN_ARMY));
    case 'star': return up(c.techs?.length ?? 0, a.techs + OMEN_TECHS);
    case 'heart': return up(Math.floor(c.stab ?? 60), OMEN_CALM);
    case 'house': return up(st.cells, a.cells + 1);
    case 'dove': { const have = s.wars.filter((w) => w.a === p || w.b === p).length; return { have, goal: 0, ok: !have }; }
    case 'clover': return up(c.treasury, Math.max(0.05, a.income) * OMEN_SAVE);
  }
}
export const omenState = (s: GameState): { have: number; goal: number; ok: boolean } | null => (s.year?.omen ? omenAt(s, s.year.omen) : null);
export const omenOpen = (s: GameState): boolean => mottoOpen(s) && !s.year!.omen;
/** Drei Deutungen, die heute noch nicht zutreffen; dieselbe kommt nie zweimal hintereinander. */
export function omenPicks(s: GameState): OmenId[] {
  const l = OMENS.filter((x) => x !== s.year!.told?.id && !omenAt(s, x).ok), at = Math.floor(s.year!.start / 365) * 5 + s.player;
  return l.length <= 3 ? l : [0, 1, 2].map((i) => l[(at + i * Math.floor(l.length / 3)) % l.length]);
}
export function setOmen(s: GameState, id: OmenId): boolean {
  if (!omenOpen(s) || !omenPicks(s).includes(id)) return false;
  s.year!.omen = id;
  return true;
}

// Dein Feuerwerk: drei von sechs Raketen, und ein Kind wünscht sich eine davon. Nur in der Szene.
export const SKY_IDS: readonly SkyId[] = ['heart', 'cat', 'star', 'fish', 'flower', 'duck'];
export const SKY_SHOTS = 3, SKY_STAB = [0, 1, 3] as const;
export const skyOpen = (s: GameState): boolean => mottoOpen(s) && s.year!.sky === undefined;
export const skyWish = (s: GameState): SkyId => SKY_IDS[(Math.floor(s.year!.start / 365) * 5 + s.player) % SKY_IDS.length];
/** Drei verschiedene Raketen, oder keine, wenn man nur zuschaut */
export function skyShow(s: GameState, ids: readonly SkyId[]): boolean {
  if (!skyOpen(s) || !Array.isArray(ids) || (ids.length && ids.length !== SKY_SHOTS) || new Set(ids).size !== ids.length || ids.some((x) => !SKY_IDS.includes(x))) return false;
  const n = (s.year!.sky = ids.includes(skyWish(s)) ? 2 : ids.length ? 1 : 0); addStab(s, s.player, SKY_STAB[n]); return true;
}
