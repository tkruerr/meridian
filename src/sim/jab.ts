// Sticheleien: Solange ein Widersacher Streit sucht (feud.ts), ärgert er den Spieler drei Mal im Jahr mit einer Frechheit. Der kontert
// mit einem Witz, mit harter Kante oder ganz gelassen. Jeder Widersacher achtet nur eine dieser Arten; ein Gerücht deutet sie an, und
// die letzte Reaktion verrät mehr. Wer ihn zweimal beeindruckt, bekommt am Ende des Jahres einen Handschlag. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { quiet } from './pace';
import { addStab } from './realm';
import { styleOf, type StyleId } from './ai-style';
import type { GameState, JabId, JabTone } from './types';

export const JAB_IDS: readonly JabId[] = ['cow', 'team', 'map', 'song', 'fish', 'balloon', 'statue', 'cake', 'gnome', 'parrot', 'stamp', 'sign', 'pink', 'duck', 'pizza', 'hole'];
export const JAB_TONES: readonly JabTone[] = ['joke', 'firm', 'cool'];
export const JAB_AT = [50, 150, 250] as const, JAB_OPEN = 25, JAB_PATIENCE = 25, JAB_HIT = 2, JAB_MISS = -1, JAB_FIRM_REL = -8, JAB_HIT_REL = 6;
export const JAB_BOND = 2, BOND_REL = 40, BOND_TRUCE = 720, BRAG_STAB = -4, JAB_AWE = 0.1, RUMOUR_TRUE = 0.75;
const LIKES: Record<StyleId, JabTone> = { balanced: 'joke', shadow: 'joke', conqueror: 'firm', trader: 'cool', fortress: 'cool' };

/** Fester Wert von 0 bis 1 je Streit und Schlüssel. */
function odd(s: GameState, key: number): number {
  let h = Math.imul(s.feud!.since + key * 131, 0x9e3779b1) ^ Math.imul(s.feud!.foe * 17 + (s.relSeed ?? 0) + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
export const jabOpen = (s: GameState): boolean => !!s.feud?.jab?.card && s.player >= 0 && s.countries[s.player].alive && !s.exile;
/** Was dieser Widersacher achtet. */
export const jabTaste = (s: GameState): JabTone => LIKES[styleOf(s, s.feud!.foe)];
/** Was man sich über ihn erzählt: in drei von vier Fällen wahr. */
export function jabRumour(s: GameState): JabTone {
  const t = JAB_TONES.indexOf(jabTaste(s));
  return JAB_TONES[odd(s, 5) < RUMOUR_TRUE ? t : (t + 1 + Math.floor(odd(s, 6) * 2)) % 3];
}
/** Die vernünftigste Antwort nach dem, was der Spieler weiß; so antworten auch die Minister. */
export function jabGuess(s: GameState): JabTone {
  const x = s.feud!.jab!, r = jabRumour(s);
  if (x.ok) return x.ok;
  return !x.bad?.includes(r) ? r : JAB_TONES.find((t) => !x.bad!.includes(t))!;
}
export function meetJab(s: GameState, tone: JabTone): boolean {
  if (!jabOpen(s) || !JAB_TONES.includes(tone)) return false;
  const p = s.player, foe = s.feud!.foe, x = s.feud!.jab!, id = x.card!, hit = tone === jabTaste(s);
  delete x.card;
  x.n++;
  if (hit) { x.hits++; x.ok = tone; } else if (!x.bad?.includes(tone)) x.bad = [...(x.bad ?? []), tone];
  addStab(s, p, hit ? JAB_HIT : JAB_MISS);
  addRelation(s, p, foe, hit ? JAB_HIT_REL : tone === 'firm' ? JAB_FIRM_REL : 0);
  s.events.push({ type: 'jab', how: hit ? 'hit' : 'miss', foe, id, tone });
  return true;
}
/** Wie das Jahr ausgeht, wenn es keinen Krieg gab. */
export const jabEnd = (s: GameState): 'bond' | 'brag' | 'stood' => { const x = s.feud?.jab; return !x ? 'stood' : x.hits >= JAB_BOND ? 'bond' : x.n >= JAB_BOND && !x.hits ? 'brag' : 'stood'; };
/** Wer ihm Respekt abnötigt, wird seltener angegriffen. */
export const jabAwe = (s: GameState): number => 1 + JAB_AWE * (s.feud?.jab?.hits ?? 0);
export function jabStep(s: GameState): void {
  const f = s.feud, x = f?.jab;
  if (!f || s.exile) return;
  if (x?.card) { if (s.day >= x.until) meetJab(s, 'cool'); return; } // keine Antwort ist auch eine: die gelassene
  const n = x?.n ?? 0;
  if (n >= JAB_AT.length || s.day - f.since < JAB_AT[n] || f.until - s.day < JAB_OPEN || s.countries[f.foe].plan?.seen !== undefined) return;
  // Er wartet eine ruhige Zeit ab, aber nicht ewig: Sonst käme er im bunten Alltag kaum zu Wort
  if (!quiet(s) && s.day - f.since < JAB_AT[n] + JAB_PATIENCE) return;
  // Zwischen zwei Frechheiten liegt immer eine Weile, auch wenn die vorige warten musste
  if (x && s.day - x.until < JAB_AT[1] - JAB_AT[0] - 2 * JAB_OPEN) return;
  const id = JAB_IDS[(Math.floor(odd(s, 1) * JAB_IDS.length) + n * 3) % JAB_IDS.length];
  f.jab = { ...(x ?? { n: 0, hits: 0 }), card: id, until: s.day + JAB_OPEN };
  s.events.push({ type: 'jab', how: 'start', foe: f.foe, id });
}
