// Post der Mächte (nur Spieler): Wer etwas Großes tut, bekommt Briefe. Freunde gratulieren, Rivalen sticheln, Händler wittern
// Geschäfte. Drei Töne zur Antwort; was gut ankommt, hängt vom Spielstil des Landes ab. Hält das Spiel nie an und verfällt
// ohne Folgen. Ohne Zufallsstrom.

import { styleOf, type StyleId } from './ai-style';
import { addRelation, allied, linked, relation } from './diplomacy';
import { jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, nearness } from './state';
import type { GameState, Letter, MailAnswer, MailTone, MailWhy } from './types';
import { ranking } from './victory';

export const MAIL_GAP = 25, MAIL_OPEN = 60, MAIL_KEEP = 8, MAIL_FROM = 20, MAIL_LAUGH = 1;
const AGAIN: Record<MailWhy, number> = { war: 120, win: 90, peace: 120, ally: 150, wonder: 60, weak: 300, rich: 360, rise: 200, hit: 120, chat: 200 };
const QUIET = 100; // so lange ohne Post, dann plaudert jemand
/** Zu welchem Anlass wer schreibt: Freund, Fremder, Feind. */
export const MAIL_TONES: Record<MailWhy, readonly MailTone[]> = {
  war: ['friend', 'even', 'foe'], win: ['friend', 'even', 'foe'], peace: ['friend', 'even', 'foe'], ally: ['even', 'foe'],
  wonder: ['friend', 'even', 'foe'], weak: ['even', 'foe'], rich: ['friend', 'even'], rise: ['friend', 'even', 'foe'],
  hit: ['friend', 'even', 'foe'], chat: ['friend', 'even', 'foe'],
};
/** Wie eine Antwort ankommt: Beziehung je Spielstil und Ton. */
export const MAIL_TASTE: Record<StyleId, Record<MailAnswer, number>> = {
  balanced: { warm: 5, cool: 2, cheeky: -5 },
  conqueror: { warm: -2, cool: 3, cheeky: 5 },
  trader: { warm: 6, cool: 1, cheeky: -8 },
  fortress: { warm: 3, cool: 5, cheeky: -6 },
  shadow: { warm: -1, cool: 2, cheeky: 4 },
};
export const MAIL_ANSWERS: readonly MailAnswer[] = ['warm', 'cool', 'cheeky'];
const toneOf = (s: GameState, c: number): MailTone => { const r = relation(s, c, s.player); return r >= 25 ? 'friend' : r <= -15 ? 'foe' : 'even'; };
export const mailOpen = (s: GameState): Letter[] => (s.mail?.list ?? []).filter((l) => !l.ans && s.countries[l.c].alive && s.day - l.day <= MAIL_OPEN);

export function answerMail(s: GameState, id: number, ans: MailAnswer): boolean {
  const l = mailOpen(s).find((x) => x.id === id);
  if (!l || !MAIL_ANSWERS.includes(ans)) return false;
  l.ans = ans;
  l.v = MAIL_TASTE[styleOf(s, l.c)][ans];
  addRelation(s, s.player, l.c, l.v);
  if (ans === 'cheeky') addStab(s, s.player, MAIL_LAUGH); // daheim lacht man mit
  s.events.push({ type: 'mail', how: 'answer', c: l.c, id, v: l.v });
  return true;
}
/** Wer schreibt? Nahe Länder mit klarer Meinung eher als ferne, und nicht immer dieselben. */
function sender(s: GameState, why: MailWhy, about: number): number {
  const p = s.player, last = (s.mail?.list ?? []).slice(0, 3).map((l) => l.c), top = new Set(ranking(s).slice(0, 8).map((x) => x.id));
  const list = s.countries.filter((c) => c.alive && c.id !== p && c.id !== about && !atWar(s, c.id, p) && !linked(s, c.id, p) && !last.includes(c.id) && MAIL_TONES[why].includes(toneOf(s, c.id))
    && (c.continent === s.countries[p].continent || top.has(c.id)) && (why !== 'ally' || !allied(s, c.id, p)) && (why !== 'weak' || s.stats[c.id].armyStrength > s.stats[p].armyStrength)).map((c) => c.id);
  if (!list.length) return -1;
  const w = list.map((c) => nearness(s, p, c) * (toneOf(s, c) === 'even' ? 1 : 3) * (top.has(c) ? 2 : 1)), sum = w.reduce((a, b) => a + b, 0);
  let x = (jitter(s, 11, 9999) / 10000) * sum;
  return list[Math.max(0, w.findIndex((v) => (x -= v) <= 0))];
}
function write(s: GameState, why: MailWhy, about = -1): boolean {
  const m = s.mail!;
  if (s.day < m.next || s.day - (m.said[why] ?? -9999) < AGAIN[why]) return false;
  const c = sender(s, why, about);
  if (c < 0) return false;
  const l: Letter = { id: m.n++, day: s.day, c, why, tone: toneOf(s, c), ...(about >= 0 ? { about } : {}) };
  m.list = [l, ...m.list].slice(0, MAIL_KEEP);
  m.said[why] = s.day;
  m.next = s.day + MAIL_GAP;
  s.events.push({ type: 'mail', how: 'new', c, id: l.id });
  return true;
}
export function postStep(s: GameState): void {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile) return;
  const k = s.countries[p], st = s.stats[p], foes = enemiesOf(s, p), own = s.wars.filter((w) => w.a === p).map((w) => w.b), allies = s.countries.filter((c) => c.alive && c.id !== p && allied(s, c.id, p)).map((c) => c.id), works = k.wonders?.length ?? 0;
  if (!s.mail) { s.mail = { list: [], n: 1, next: s.day + MAIL_FROM, said: {}, foes, own, allies, works, rank: ranking(s).findIndex((x) => x.id === p) + 1 }; return; }
  const m = s.mail, war = own.find((c) => !m.own.includes(c)), hit = foes.find((c) => !m.foes.includes(c) && !own.includes(c)), end = m.foes.find((c) => !foes.includes(c) && s.countries[c].alive), ally = allies.find((c) => !m.allies.includes(c));
  const won = s.events.find((e) => e.type === 'capital' && e.by === p);
  // Der größte Anlass des Tages zuerst; was heute nicht zur Post passt, ist morgen keine Neuigkeit mehr
  if (won?.type === 'capital') write(s, 'win', won.country);
  else if (war !== undefined) write(s, 'war', war);
  else if (hit !== undefined) write(s, 'hit', hit);
  else if (end !== undefined) write(s, 'peace', end);
  else if (works > m.works) write(s, 'wonder');
  else if (ally !== undefined) write(s, 'ally', ally);
  else if (s.day % 30 === 7) {
    const rank = ranking(s).findIndex((x) => x.id === p) + 1;
    if (rank <= 20 && rank <= m.rank - 3 && write(s, 'rise')) m.rank = rank;
    else {
      const weak = !foes.length && s.day > 120 && st.neighbors.some((c) => s.countries[c].alive && !allied(s, c, p) && !linked(s, c, p) && s.stats[c].armyStrength > 2 * st.armyStrength);
      const rich = s.day > 60 && k.treasury > 100 * Math.max(0.05, st.income);
      if (!(weak && write(s, 'weak')) && !(rich && write(s, 'rich')) && !foes.length && s.day > m.next + QUIET - MAIL_GAP) write(s, 'chat');
    }
  }
  m.foes = foes; m.own = own; m.allies = allies; m.works = works;
}
