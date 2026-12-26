// Epochen: Alle vier Jahre vergleicht sich die Welt in fünf Disziplinen. Der Erste trägt den Titel bis zur nächsten
// Epoche. Der Spieler wählt einen Schwerpunkt: Unter den ersten drei wird daraus ein bleibendes Erbe.
// Die Disziplinen messen Verschiedenes, damit auch kleine Länder irgendwo vorn liegen können.

import type { Fx } from './mods';
import type { GameState, TitleId } from './types';

export const TITLES: readonly TitleId[] = ['power', 'growth', 'lore', 'fame', 'works'];
export const ERA_DAYS = 1460, ERA_PICK = 365, ERA_TOP = 5, ERA_MISS = 25, ERA_MISS_STAB = 5;
export const TITLE_FX: Record<TitleId, Fx> = {
  power: { dmg: 0.06, upkeep: -0.05 }, growth: { income: 0.06 }, lore: { research: 0.15 }, fame: { stab: 5, trade: 0.15 }, works: { build: -0.15, stab: 2 },
};
export const LEGACY_FX: Record<TitleId, Fx> = {
  power: { dmg: 0.03, def: 0.03 }, growth: { income: 0.04 }, lore: { research: 0.08 }, fame: { stab: 4, trade: 0.1 }, works: { build: -0.08, manpower: 0.05 },
};
const MIN_CITIES = 3; // Baukunst: Ausbau je Stadt
const MIN_CELLS = 12; // Zwergstaaten zählen beim Wachstum nicht, dort verdoppelt schon ein Hafen das Einkommen

/** Wertung aller Länder in einer Disziplin (−1: nimmt nicht teil). */
export function eraScores(s: GameState, id: TitleId): Float64Array {
  const n = s.countries.length, out = new Float64Array(n).fill(-1);
  if (id === 'works') {
    out.fill(0);
    for (const x of s.cities ?? []) { const o = s.owner[x.cell]; if (o < n) for (const b in x.b) out[o] += x.b[b as keyof typeof x.b]!; }
  }
  for (const c of s.countries) {
    const st = s.stats[c.id];
    if (!c.alive) { out[c.id] = -1; continue; }
    if (id === 'power') out[c.id] = st.armyStrength;
    else if (id === 'growth') { const b = s.era?.base[c.id] ?? 0; out[c.id] = st.cells >= MIN_CELLS && b > 0 ? Math.max(0, st.income / b) : -1; }
    else if (id === 'lore') out[c.id] = (c.techs?.length ?? 0) + (c.labs?.length ?? 0) + (c.research ? 0.99 * (1 - c.research.left / Math.max(1, c.research.total)) : 0);
    else if (id === 'fame') {
      let sum = 0;
      for (const o of s.countries) if (o.alive && o.id !== c.id) sum += Math.max(0, s.relations[c.id * n + o.id]);
      out[c.id] = Math.max(0, sum / 10 - c.threat * 0.3);
    } else { const m = st.cityCount ?? 0; out[c.id] = m >= MIN_CITIES ? out[c.id] / m + 2 * (c.wonders?.length ?? 0) : -1; }
  }
  return out;
}
/** Plätze: Länder nach Wertung, bei Gleichstand das kleinere zuerst (mehr geleistet). */
export function eraRanking(s: GameState, id: TitleId): { id: number; v: number }[] {
  const score = eraScores(s, id);
  const list: { id: number; v: number }[] = [];
  for (let c = 0; c < score.length; c++) if (score[c] >= 0) list.push({ id: c, v: score[c] });
  return list.sort((a, b) => b.v - a.v || s.stats[a.id].cells - s.stats[b.id].cells || a.id - b.id);
}
export const eraEnd = (s: GameState): number => (s.era?.from ?? s.day) + ERA_DAYS;
export function focusBlock(s: GameState, c: number): '' | 'set' | 'late' {
  return !s.era || c !== s.player || s.era.focus ? 'set' : s.day > s.era.from + ERA_PICK ? 'late' : '';
}
export function setEraFocus(s: GameState, c: number, id: TitleId): boolean {
  if (!TITLES.includes(id) || s.era?.legacy?.includes(id) /* jedes Erbe nur einmal */ || focusBlock(s, c) !== '') return false;
  s.era!.focus = id;
  return true;
}
export function eachEraFx(s: GameState, add: (c: number, fx: Fx) => void): void {
  const e = s.era;
  if (!e) return;
  if (e.titles) for (const id of TITLES) { const c = e.titles[id]; if (c !== undefined && s.countries[c]?.alive) add(c, TITLE_FX[id]); }
  if (s.player >= 0 && s.countries[s.player]?.alive) for (const id of e.legacy ?? []) add(s.player, LEGACY_FX[id]);
}
export function eraStep(s: GameState): void {
  const base = () => s.stats.map((x) => Math.round(Math.max(0, x.income) * 1000) / 1000);
  if (!s.era) { s.era = { n: 1, from: s.day, base: base() }; return; }
  const e = s.era, p = s.player;
  if (s.day < eraEnd(s)) return;
  const titles: Partial<Record<TitleId, number>> = {};
  for (const id of TITLES) {
    const list = eraRanking(s, id);
    if (!list.length) continue;
    titles[id] = list[0].id;
    s.events.push({ type: 'era', what: 'title', id, country: list[0].id, place: 1 });
    if (id !== e.focus || p < 0 || !s.countries[p].alive) continue;
    const place = list.findIndex((x) => x.id === p) + 1 || list.length;
    if (place <= ERA_TOP) (e.legacy ??= []).push(id);
    else if (place > ERA_MISS) s.countries[p].stab = Math.max(0, (s.countries[p].stab ?? 60) - ERA_MISS_STAB);
    s.events.push({ type: 'era', what: place <= ERA_TOP ? 'legacy' : place > ERA_MISS ? 'miss' : 'even', id, country: p, place });
  }
  s.era = { n: e.n + 1, from: s.day, base: base(), titles, ...(e.legacy ? { legacy: e.legacy } : {}) };
}
