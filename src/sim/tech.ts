// Forschung: Jedes Land erforscht eine Technologie nach der anderen. Reiche Länder, Universitäten, Seltene Erden
// und ein höheres Forschungsbudget beschleunigen sie; was schon viele Länder können, ist billiger.

import { mods, stability } from './mods';
import { bestLab, startLab } from './lab';
import { LAB_BY_ID, TECHS, TECH_BY_ID, TIER_COST } from './techtree';
import { rand } from './rng';
import { scholarBoost, scholarStep } from './scholar';
import { pickTech } from './ai-economy';
import { DEFAULT_PARAMS, paramsOf } from './ai-params';
import { bump } from './counters';
import { headStart } from './insight';
import { patentClaim, patentStep } from './patent';
import type { GameState } from './types';

/** Anteil des Einkommens und Tempo je Budgetstufe. */
export const RES_BUDGET = [{ cost: 0, f: 1 }, { cost: 0.08, f: 1.4 }, { cost: 0.2, f: 1.9 }];

export const hasTech = (s: GameState, c: number, id: string): boolean => !!s.countries[c]?.techs?.includes(id);

/** Forschungspunkte je Tag, ohne Angabe für das laufende Fach. */
export function researchRate(s: GameState, c: number, id = s.countries[c].research?.id): number {
  const k = s.countries[c], st = s.stats[c];
  const base = 0.5 + 0.35 * Math.log10(1 + k.dev) + 0.4 * Math.log10(1 + Math.max(0, st.income));
  const rare = Math.min(0.24, 0.04 * (st.sup?.[3] ?? 0));
  const world = s.worldEvent?.kind === 'breakthrough' ? 0.5 : 0;
  return base * Math.max(0.2, 1 + mods(s, c).research + uniShare(s, c) * 0.6 + rare + world) * RES_BUDGET[k.resBudget ?? 0].f * (0.7 + 0.005 * stability(s, c)) * (1 + scholarBoost(s, c, id));
}

const uni = new WeakMap<GameState, Float64Array>();
/** Ausbaugrad der Universitäten 0…1, von updateCityStats gesetzt. */
export function setUniShare(s: GameState, v: Float64Array): void { uni.set(s, v); }
function uniShare(s: GameState, c: number): number { return uni.get(s)?.[c] ?? 0; }

export function techCost(s: GameState, id: string): number {
  let known = 0, alive = 0;
  for (const c of s.countries) if (c.alive) { alive++; if (c.techs?.includes(id)) known++; }
  return TIER_COST[TECH_BY_ID[id].tier] * (1 - 0.4 * (known / Math.max(1, alive)));
}

export function canResearch(s: GameState, c: number, id: string): boolean {
  const t = TECH_BY_ID[id];
  return !!t && !hasTech(s, c, id) && t.need.every((n) => hasTech(s, c, n));
}

/** Alle fehlenden Voraussetzungen und die Technologie selbst, in erforschbarer Reihenfolge. */
export function techPath(s: GameState, c: number, id: string): string[] {
  const out: string[] = [];
  const visit = (x: string) => {
    if (hasTech(s, c, x) || out.includes(x)) return;
    for (const n of TECH_BY_ID[x].need) visit(n);
    out.push(x);
  };
  if (TECH_BY_ID[id]) visit(id);
  return out;
}

function begin(s: GameState, c: number, id: string): boolean {
  if (!canResearch(s, c, id)) return false;
  const k = s.countries[c];
  if (k.research?.id === id) return true;
  // Beim Wechsel bleibt die Hälfte des Fortschritts als Vorsprung erhalten
  const carry = k.research ? (k.research.total - k.research.left) * 0.5 : 0;
  const total = techCost(s, id);
  const gift = total * headStart(s, c, id);
  k.research = { id, total, left: Math.max(total * 0.1, total - carry - gift) };
  return true;
}

/** Spielerbefehl: Technologie samt Voraussetzungen vormerken; die erste beginnt sofort. */
export function setResearch(s: GameState, c: number, id: string, after = false): boolean {
  if (LAB_BY_ID[id]) return startLab(s, c, id);
  let path = techPath(s, c, id);
  if (!path.length) return false;
  const k = s.countries[c], cur = k.research?.id, queue = k.resQueue ?? [];
  // Vormerken hängt an, was schon in der Liste steht, bleibt davor stehen
  if (after && cur) path = [...queue, ...path.filter((x) => !queue.includes(x))];
  // Was schon läuft, wird zu Ende gebracht, wenn es zum Ziel gehört oder das Ziel nur vorgemerkt werden soll
  if (cur && (after || path.includes(cur))) path = [cur, ...path.filter((x) => x !== cur)];
  if (k.research && path[0] === k.research.id) { k.resQueue = path.slice(1); return true; }
  k.resQueue = path.slice(1);
  return begin(s, c, path[0]);
}

export function grantTech(s: GameState, c: number, id: string): void {
  const k = s.countries[c];
  if (hasTech(s, c, id) || (k.labs?.includes(id) && !LAB_BY_ID[id].again)) return;
  if (LAB_BY_ID[id]) (k.labs ??= []).push(id); else (k.techs ??= []).push(id);
  if (k.research?.id === id) delete k.research;
  if (k.prints) { k.prints = k.prints.filter((x) => x !== id); if (!k.prints.length) delete k.prints; }
  if (c === s.player) bump(s, 'tech');
  s.events.push({ type: 'tech', country: c, tech: id });
  if (id === 'moonbase' && s.spaceWinner === undefined) s.spaceWinner = c;
}

export function researchStep(s: GameState): void {
  patentStep(s);
  scholarStep(s);
  for (const k of s.countries) {
    if (!k.alive) continue;
    if (!k.research) {
      const next = k.resQueue?.shift();
      if (next !== undefined) begin(s, k.id, next);
      // Ohne Auswahl forscht das Land selbst an der billigsten offenen Technologie; so geht nie Zeit verloren
      else if ((s.day + k.id) % 5 === 0) autoPick(s, k.id);
      if (!k.research) continue;
    }
    k.research.left -= researchRate(s, k.id);
    if (k.research.left <= 0) { patentClaim(s, k.id, k.research.id); grantTech(s, k.id, k.research.id); }
  }
}

function autoPick(s: GameState, c: number): void {
  const open = TECHS.filter((t) => canResearch(s, c, t.id));
  // Durchbrüche sucht sich nur die KI selbst aus, den Spieler fragt eine Karte
  if (!open.length) { if (c !== s.player) { const id = bestLab(s, c, paramsOf(s, c) ?? DEFAULT_PARAMS, s.countries[c].aggression); if (id) startLab(s, c, id); } return; }
  const p = c === s.player ? null : paramsOf(s, c);
  if (p) { const id = pickTech(s, c, p); if (id) begin(s, c, id); return; }
  // Der Spieler bekommt vorhersehbar die billigste, die KI nach Wesen gewichtet eine der billigsten
  const warlike = s.countries[c].aggression;
  const score = (t: (typeof open)[number]) => t.tier * 10 + (c === s.player ? 0 : (t.branch === 'military' ? 8 * (1 - 2 * warlike) : 0) + rand(s) * 14);
  let best = open[0], bs = Infinity;
  for (const t of open) { const v = score(t); if (v < bs) { bs = v; best = t; } }
  begin(s, c, best.id);
}
