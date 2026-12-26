// Die alte Schatzkarte (nur Spieler): Drei Zettel zeigen nacheinander den Umriss eines Landes, so wie es heute auf der Karte liegt. Der Spieler
// erkennt es unter vier Ländern oder lässt sich Hinweise geben. Jede richtige Antwort führt zum nächsten Zettel, der letzte zum Schatz. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, QuestJob } from './types';

export const QUEST_STOPS = 3, QUEST_OPTS = 4, QUEST_HINTS = 2, QUEST_CELLS = 14, QUEST_FIRST = 90, QUEST_GAP = 420, QUEST_SPREAD = 160, QUEST_DAYS = 14, QUEST_STAB = [0, 1, 2, 3] as const, QUEST_PAY = 4;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5e3, 0x9e3779b1) ^ Math.imul(b + 0x3a7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Das Stück Land um die Hauptstadt: Spalte und Zeile je Feld, ohne ferne Inseln, über den Kartenrand hinweg zusammenhängend */
export function questShape(s: Pick<GameState, 'W' | 'H' | 'owner' | 'terrain' | 'countries'>, c: number): [number, number][] {
  const from = s.countries[c].capital, seen = new Set([from]), out: [number, number][] = [[from % s.W, Math.floor(from / s.W)]];
  for (let i = 0; i < out.length; i++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = out[i][0] + dx, y = out[i][1] + dy; if (y < 0 || y >= s.H) continue;
    const k = y * s.W + ((x % s.W) + s.W) % s.W; if (seen.has(k) || !s.terrain[k] || s.owner[k] !== c) continue;
    seen.add(k); out.push([x, y]);
  }
  return out;
}
/** Drei Länder zum Erraten: erst vom eigenen Kontinent, dann aus aller Welt; die falschen Antworten liegen möglichst auf demselben Kontinent. */
export function questStops(s: GameState, seed: number): QuestJob['stops'] {
  const all = s.countries.filter((c) => c.alive && c.id !== s.player && s.owner[c.capital] === c.id).sort((a, b) => s.stats[b.id].pop - s.stats[a.id].pop).slice(0, 60);
  const shuffled = (n: number): typeof all => [...all].sort((a, b) => mix(seed + n, a.id) - mix(seed + n, b.id)), used = new Set<number>(), stops: QuestJob['stops'] = [], home = s.countries[s.player]?.continent;
  for (let n = 0; n < QUEST_STOPS; n++) {
    const l = shuffled(n * 97), fits = (c: { id: number }): boolean => !used.has(c.id) && questShape(s, c.id).length >= QUEST_CELLS, hit = (n ? undefined : l.find((c) => c.continent === home && fits(c))) ?? l.find(fits); if (!hit) return [];
    used.add(hit.id); const near = shuffled(n * 97 + 41).filter((c) => c.id !== hit.id), wrong = [...near.filter((c) => c.continent === hit.continent), ...near.filter((c) => c.continent !== hit.continent)].slice(0, QUEST_OPTS - 1).map((c) => c.id);
    stops.push({ c: hit.id, opts: [hit.id, ...wrong].sort((a, b) => mix(seed + n * 13 + 5, a) - mix(seed + n * 13 + 5, b)) });
  }
  return stops;
}
export const questStars = (faults: number): number => (faults <= 1 ? 3 : faults <= 4 ? 2 : 1);
export const questGold = (s: GameState, n: number): number => Math.round(Math.max(0, s.stats[s.player]?.income ?? 0) * QUEST_PAY * n);
export const questOpen = (s: GameState): boolean => !!s.quest && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openQuest(s: GameState, seed = s.day * 73 + (s.relSeed ?? 0)): boolean {
  const stops = questStops(s, seed); if (stops.length < QUEST_STOPS) return false;
  began(s, 'quest'); s.quest = { until: s.day + QUEST_DAYS, stops, at: 0, hint: 0, faults: 0, bad: [] }; s.questNext = s.day + QUEST_GAP + jitter(s, 241, QUEST_SPREAD); s.events.push({ type: 'quest', how: 'start' });
  return true;
}
/** pick: Land; -1: die Karte zurück auf den Dachboden legen; -2: Hinweis */
export function questGo(s: GameState, pick: number): boolean {
  if (!questOpen(s)) return false;
  const x = s.quest!, stop = x.stops[x.at]; if (pick === -1) { delete s.quest; return true; }
  if (pick === -2) { if (x.hint >= QUEST_HINTS) return false; x.hint++; x.faults++; return true; }
  if (!stop.opts.includes(pick) || x.bad.includes(pick)) return false;
  if (pick !== stop.c) { x.bad.push(pick); x.faults++; x.hint = Math.min(QUEST_HINTS, x.hint + 1); return true; } // ein Irrtum verrät den nächsten Hinweis
  x.at++; x.hint = 0; x.bad = []; if (x.at < QUEST_STOPS) return true;
  const n = questStars(x.faults), gold = questGold(s, n); delete s.quest; addStab(s, s.player, QUEST_STAB[n]); s.countries[s.player].treasury += gold;
  s.events.push({ type: 'quest', how: 'done', n, gold });
  return true;
}
export function questStep(s: GameState): void {
  const p = s.player, x = s.quest;
  if (x) { if (!questOpen(s) || s.day > x.until || x.stops.slice(x.at).some((q) => !s.countries[q.c].alive)) delete s.quest; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.questNext ?? QUEST_FIRST) || s.day % 5 !== 4 || !adventure(s, 'quest') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp) return;
  if (!openQuest(s)) s.questNext = s.day + 60;
}
