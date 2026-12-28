// Die Schulklasse (nur Spieler): Kinder besuchen den Regierungssitz und stellen vier Fragen zur Welt, wie sie gerade aussieht: Flagge, Umriss,
// Hauptstadt, Nachbarn, Größe oder Einkommen. Jede hat drei Antworten, genau eine stimmt. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, QuizAsk, SightId } from './types';

export const QUIZ_ASKS = 4, QUIZ_PICKS = 3, QUIZ_POOL = 45, QUIZ_FIRST = 20, QUIZ_GAP = 500, QUIZ_SPREAD = 160, QUIZ_DAYS = 12, QUIZ_STAB = [1, 1, 1, 2, 3] as const, QUIZ_MOOD = 3, QUIZ_CLEAR = 1.5, QUIZ_CELLS = 70;
/** Diese Flaggen sehen fast gleich aus: nie zwei davon in einer Frage */
const TWINS = [['TCD', 'ROU'], ['IDN', 'MCO', 'POL'], ['NL1', 'LUX'], ['IRL', 'CIV'], ['AU1', 'NZ1'], ['SVN', 'SVK', 'RUS'], ['VEN', 'COL', 'ECU'], ['SEN', 'MLI', 'GIN'], ['IRQ', 'SYR', 'EGY', 'YEM']];
/** Was zu welchem Land gehört, solange es seine Hauptstadt noch hat */
export const QUIZ_SIGHTS: Record<string, SightId> = { FR1: 'tower', EGY: 'pyramid', GB1: 'bell', ITA: 'arena', CH1: 'wall', US1: 'torch', NL1: 'mill', AU1: 'roo', IND: 'taj', JPN: 'peak', BRA: 'arms', PER: 'llama', RUS: 'onion', ESP: 'spires' };
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2f9, 0x9e3779b1) ^ Math.imul(b + 0x6d3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffle = <T>(l: readonly T[], seed: number): T[] => l.map((v, i) => ({ v, k: mix(seed, i) })).sort((a, b) => a.k - b.k).map((x) => x.v);
/** Die Fragen einer Klasse; weniger als vier, wenn die Welt zu leer dafür ist */
export function quizAsks(s: GameState, seed: number): QuizAsk[] {
  const st = s.stats, pool = s.countries.filter((c) => c.alive && c.id !== s.player && st[c.id].cells > 0).sort((a, b) => st[b.id].income - st[a.id].income || a.id - b.id).slice(0, QUIZ_POOL).map((c) => c.id), used = new Set<number>(), shown = new Set<number>(), out: QuizAsk[] = [];
  const twin = (a: number, b: number): boolean => TWINS.some((l) => l.includes(s.countries[a].tag) && l.includes(s.countries[b].tag));
  const kinds: QuizAsk['kind'][] = shuffle(['flag', 'shape', 'sight', 'city', 'near', 'size', 'rich', 'north'] as const, seed + 1);
  const top = new Map<number, number>(), north = (c: number): number => { let v = top.get(c); if (v === undefined) { v = mainland(s, c).reduce((n, [, , y]) => Math.min(n, y), s.H); top.set(c, v); } return v; }, gap = Math.round(s.H / 24);
  kinds.forEach((kind, i) => {
    if (out.length >= QUIZ_ASKS) return;
    const l = shuffle(pool.filter((c) => !used.has(c)), seed * 7 + i * 131), val = (c: number): number => (kind === 'size' ? st[c].area : st[c].income);
    for (const c of l) {
      const sight = kind === 'sight' ? QUIZ_SIGHTS[s.countries[c].tag] : undefined; if (kind === 'sight' && (!sight || s.owner[s.countries[c].capital] !== c)) continue;
      if (shown.has(c) || (kind === 'shape' && mainland(s, c).length < QUIZ_CELLS)) continue; // ein Umriss braucht genug Kästchen
      const next = kind === 'near' ? quizNext(s, c).filter((n) => pool.includes(n) && quizNext(s, n).includes(c)) : [], right = kind === 'near' ? shuffle(next, seed + 9)[0] : c; if (right === undefined || (kind === 'near' && used.has(right))) continue;
      const wrong: number[] = [];
      for (const x of l) { if (wrong.length === QUIZ_PICKS - 1) break; if (x === c || x === right || shown.has(x) || twin(x, right) || wrong.some((w) => twin(w, x)) || (kind === 'near' && (st[c].neighbors.includes(x) || st[x].neighbors.includes(c))) || ((kind === 'size' || kind === 'rich') && val(x) * QUIZ_CLEAR > val(c)) || (kind === 'north' && Math.min(north(x) - north(c), Math.floor(s.countries[x].capital / s.W) - Math.floor(s.countries[c].capital / s.W)) < gap)) continue; wrong.push(x); }
      if (wrong.length < QUIZ_PICKS - 1) continue;
      const picks = shuffle([right, ...wrong], seed + i * 17 + 3); out.push({ kind, ...(sight ? { sight } : {}), c, picks, ok: picks.indexOf(right) }); used.add(c); used.add(right); for (const x of picks) shown.add(x); return;
    }
  });
  return out;
}
/** Zusammenhängendes Land um die Hauptstadt: Feldnummer und Lage, über die Datumsgrenze hinweg gezählt */
function mainland(s: GameState, c: number): [cell: number, x: number, y: number][] {
  const { W, H, owner } = s, cap = s.countries[c].capital, start = owner[cap] === c ? cap : owner.indexOf(c), out: [number, number, number][] = [], seen = new Set<number>(); if (start < 0) return out;
  const todo: [number, number, number][] = [[start, 0, Math.floor(start / W)]]; seen.add(start);
  while (todo.length) { const at = todo.pop()!, [i, x, y] = at, col = i % W; out.push(at); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (y + dy < 0 || y + dy >= H) continue; const n = (y + dy) * W + ((col + dx + W) % W); if (owner[n] === c && !seen.has(n)) { seen.add(n); todo.push([n, x + dx, y + dy]); } } }
  return out;
}
/** Nachbarn des Kernlands: Überseegebiete zählen nicht, sonst grenzten die Niederlande an Venezuela */
export function quizNext(s: GameState, c: number): number[] {
  const { W, H, owner } = s, out = new Set<number>();
  for (const [i, , y] of mainland(s, c)) for (const n of [y * W + ((i + 1) % W), y * W + ((i - 1 + W) % W), ...(y > 0 ? [i - W] : []), ...(y < H - 1 ? [i + W] : [])]) { const o = owner[n]; if (o !== c && s.countries[o]?.alive) out.add(o); }
  return [...out].sort((a, b) => a - b);
}
/** Der Umriss für die Tafel: Breite, Höhe, belegte Kästchen und mittlere Breite auf der Erde */
export function quizShape(s: GameState, c: number): { w: number; h: number; at: [number, number][]; lat: number } {
  const l = mainland(s, c); if (!l.length) return { w: 1, h: 1, at: [], lat: 0 };
  let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity; for (const [, x, y] of l) { ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
  return { w: bx - ax + 1, h: by - ay + 1, at: l.map(([, x, y]) => [x - ax, y - ay]), lat: 90 - ((ay + by + 1) / 2 / s.H) * 180 };
}
export const quizOpen = (s: GameState): boolean => !!s.quiz && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openQuiz(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): boolean {
  const asks = quizAsks(s, seed); if (asks.length < QUIZ_ASKS) return false;
  const kit = (s.quizKit = s.quizKit === 0 ? 1 : 0); // Schulklasse und Fernsehquiz wechseln sich ab
  began(s, 'quiz'); s.quiz = { ...(kit ? { kit } : {}), until: s.day + QUIZ_DAYS, asks, picks: [] }; s.quizNext = s.day + QUIZ_GAP + jitter(s, 337, QUIZ_SPREAD); s.events.push({ type: 'quiz', how: 'start', kit });
  return true;
}
/** pick: Nummer der Antwort, -1: Die Klasse bekommt nur eine Führung */
export function quizGo(s: GameState, pick: number): boolean {
  if (!quizOpen(s)) return false;
  const x = s.quiz!; if (pick === -1) { delete s.quiz; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick >= QUIZ_PICKS) return false;
  x.picks.push(pick); if (x.picks.length < x.asks.length) return true;
  const n = x.picks.filter((v, i) => v === x.asks[i].ok).length; delete s.quiz; addStab(s, s.player, QUIZ_STAB[n]); if (n === QUIZ_ASKS && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + QUIZ_MOOD);
  s.events.push({ type: 'quiz', how: 'done', n, kit: x.kit });
  return true;
}
export function quizStep(s: GameState): void {
  const p = s.player;
  if (s.quiz) { if (!quizOpen(s) || s.day > s.quiz.until) delete s.quiz; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.quizNext ?? QUIZ_FIRST) || s.day % 5 !== 4 || !adventure(s, 'quiz') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.coup?.night) return;
  if (!openQuiz(s)) s.quizNext = s.day + QUIZ_GAP;
}
