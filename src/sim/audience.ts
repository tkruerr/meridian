// Sprechstunde (nur Spieler): In ruhigen Zeiten kommt ein Mensch aus dem Land mit einem Anliegen. Drei Antworten mit kleinen
// Folgen; Monate später meldet er sich wieder und erzählt, was daraus wurde. Zählt nicht als große Frage (pace.ts), damit
// alles andere so oft kommt wie bisher, und braucht keinen Zufallsstrom.

import { applyEffect, costPay, type Effect } from './dilemma-more';
import { foreignShare } from './occupation';
import { quiet } from './pace';
import { enemiesOf } from './state';
import type { GameState, GuestId } from './types';
import { namesOf, voicesOf } from './units';

export const GUEST_IDS: readonly GuestId[] = ['baker', 'inventor', 'child', 'veteran', 'farmer', 'teacher', 'youth', 'doctor', 'rich', 'bridge', 'front', 'mayor', 'strike', 'fisher', 'ruins', 'club', 'stars', 'hacker', 'granny', 'zoo', 'clown', 'postman', 'tram', 'lotto', 'bees', 'ghost', 'snail', 'twins', 'clock', 'rooster', 'river', 'nurse', 'cook', 'reporter', 'sister', 'helmets', 'runaway', 'courier', 'radio', 'turncoat', 'driver', 'lessons'];
export type GuestPick = 0 | 1 | 2;
const war = (s: GameState, p: number): boolean => enemiesOf(s, p).length > 0;
/** when: Nur wenn es zur Lage passt, dann aber bevorzugt. ask: Folge der drei Antworten sofort, back: Folge beim Wiedersehen. Gold in Tageseinkommen, Rekruten als Anteil der Obergrenze. */
export const GUESTS: Record<GuestId, { exile?: true; when?: (s: GameState, p: number) => boolean; ask: readonly [Effect, Effect, Effect]; back: readonly [Effect, Effect, Effect] }> = {
  baker: { ask: [{ gold: -5, stab: 2 }, { men: -0.02, stab: 1 }, { stab: -1 }], back: [{ gold: 8, stab: 1 }, { men: 0.04 }, { stab: -1 }] },
  inventor: { ask: [{ gold: -8 }, { gold: -3, threat: 2 }, {}], back: [{ research: 0.3 }, { morale: 1 }, { stab: -2 }] },
  child: { ask: [{ stab: 2 }, { threat: -2 }, {}], back: [{ stab: 2 }, { threat: -3, stab: 1 }, { stab: -1 }] },
  veteran: { ask: [{ gold: -6, stab: 2 }, { gold: -2, men: 0.02 }, { stab: -2 }], back: [{ men: 0.05 }, { morale: 1 }, { men: -0.02 }] },
  farmer: { ask: [{ gold: -7 }, { stab: 1 }, { stab: -1 }], back: [{ gold: 14 }, { stab: 2 }, { gold: -4 }] },
  teacher: { ask: [{ gold: -6, stab: 2 }, { men: -0.02, stab: 1 }, { stab: -2 }], back: [{ research: 0.25 }, { stab: 2, men: 0.02 }, { stab: -1 }] },
  youth: { ask: [{ gold: -4, stab: 2 }, { stab: 1 }, { stab: -2 }], back: [{ gold: 7, stab: 1 }, { stab: 3 }, {}] },
  doctor: { ask: [{ gold: -6, stab: 2 }, { men: -0.02, stab: 1 }, { stab: -2 }], back: [{ stab: 2, men: 0.03 }, { stab: 3 }, { men: -0.03 }] },
  rich: { ask: [{ gold: 10 }, { stab: 3 }, { gold: 4 }], back: [{ stab: -5 }, { stab: 1 }, { gold: 5 }] },
  bridge: { ask: [{ gold: -7 }, { gold: -2, stab: -1 }, {}], back: [{ gold: 12 }, { stab: 2 }, { gold: -5, stab: -3 }] },
  front: { when: war, ask: [{ men: -0.03, stab: 3 }, { gold: -2, morale: 1 }, { stab: -2 }], back: [{ stab: 2 }, { stab: 1, weary: -0.06 }, { weary: 0.04 }] },
  mayor: { when: (s, p) => foreignShare(s, p) > 0.05, ask: [{ stab: 2, threat: -2 }, { gold: -4, stab: 1 }, { stab: -2 }], back: [{ stab: 2, gold: 4 }, { stab: 3 }, { stab: -3 }] },
  strike: { when: (s, p) => (s.countries[p].stab ?? 60) < 50, ask: [{ gold: -8, stab: 4 }, { stab: 2 }, { stab: -3, threat: 1 }], back: [{ gold: 6 }, { stab: 2 }, { stab: -2 }] },
  fisher: { when: (s, p) => s.cities!.some((c) => s.owner[c.cell] === p && !!c.b.port), ask: [{ gold: -5 }, { stab: 1 }, {}], back: [{ gold: 10 }, { gold: 3 }, { gold: -3, stab: -1 }] },
  ruins: { ask: [{ gold: -5 }, { gold: -3, stab: 1 }, { gold: 3 }], back: [{ stab: 3, research: 0.1 }, { gold: 7 }, { stab: -3 }] },
  club: { ask: [{ gold: -5, stab: 2 }, { stab: 1 }, {}], back: [{ stab: 4 }, { stab: 2 }, { stab: -1 }] },
  stars: { ask: [{ stab: 2 }, { gold: -5 }, {}], back: [{ research: 0.15 }, { research: 0.3 }, { stab: -1 }] },
  hacker: { ask: [{ gold: -3 }, { stab: 1 }, { stab: -1, threat: 1 }], back: [{ research: 0.25 }, { stab: 2 }, { stab: -2 }] },
  granny: { ask: [{ gold: -4, stab: 2 }, { stab: 1 }, { stab: -1 }], back: [{ research: 0.2, stab: 1 }, { stab: 3 }, { stab: -1 }] },
  zoo: { ask: [{ gold: -6, stab: 1 }, { gold: -2, stab: 2 }, { stab: -1 }], back: [{ gold: 13 }, { stab: 3 }, { stab: -2 }] },
  clown: { ask: [{ men: -0.01, stab: 1 }, { gold: -4, stab: 2 }, {}], back: [{ stab: 3 }, { gold: 8, stab: 1 }, { stab: -1 }] },
  postman: { ask: [{ gold: -4 }, { stab: 1 }, {}], back: [{ stab: 3 }, { stab: 2, threat: -2 }, { stab: -2 }] },
  tram: { ask: [{ gold: -7, stab: 1 }, { stab: 2 }, { stab: -1 }], back: [{ gold: 13, stab: 1 }, { stab: 2 }, { gold: -4 }] },
  lotto: { ask: [{ stab: 2 }, { gold: 7 }, {}], back: [{ stab: 3 }, { research: 0.2 }, { stab: -1 }] },
  bees: { ask: [{ gold: -4, stab: 1 }, { stab: 2 }, { stab: -1 }], back: [{ gold: 9, stab: 1 }, { stab: 3 }, { stab: -2 }] },
  ghost: { ask: [{ gold: -4 }, { stab: 1 }, {}], back: [{ gold: 10 }, { stab: 3 }, { gold: -2, stab: -1 }] },
  snail: { ask: [{ gold: -3, stab: 2 }, { stab: 1 }, {}], back: [{ stab: 3, gold: 3 }, { stab: 3 }, { stab: -1 }] },
  twins: { ask: [{ stab: 2 }, { gold: -2, stab: 1 }, { stab: -1 }], back: [{ stab: 3 }, { gold: 6, stab: 1 }, { stab: -2 }] },
  clock: { ask: [{ gold: -5 }, { stab: 2 }, {}], back: [{ research: 0.2 }, { stab: 3 }, { gold: -3 }] },
  rooster: { ask: [{ stab: 2 }, { gold: -3, stab: 1 }, { stab: -1 }], back: [{ stab: 3 }, { gold: 7, stab: 1 }, { stab: -2 }] },
  // Nur im Krieg
  river: { when: war, ask: [{ stab: 2, morale: 1 }, { gold: -2, stab: 1 }, { stab: -1 }], back: [{ weary: -0.08, stab: 1 }, { weary: -0.05, stab: 2 }, { weary: 0.04 }] },
  nurse: { when: war, ask: [{ gold: -6, stab: 2 }, { men: -0.01, stab: 1 }, { stab: -2 }], back: [{ men: 0.04 }, { morale: 1 }, { men: -0.03 }] },
  cook: { when: war, ask: [{ gold: -4, morale: 1 }, { stab: 1 }, {}], back: [{ morale: 1, stab: 1 }, { stab: 2 }, { weary: 0.03 }] },
  reporter: { when: war, ask: [{ stab: -1 }, { stab: 2 }, { stab: -1 }], back: [{ stab: 4 }, { stab: -4 }, { threat: 3 }] },
  sister: { when: war, ask: [{ stab: 2 }, { stab: 1, morale: 1 }, { stab: -1 }], back: [{ stab: 1, weary: -0.05 }, { weary: -0.08 }, { weary: 0.04 }] },
  helmets: { when: war, ask: [{ gold: -5 }, { gold: -2, stab: 1 }, { gold: 3 }], back: [{ morale: 1 }, { gold: 7 }, { stab: -2 }] },
  runaway: { when: war, ask: [{ stab: 1 }, { men: -0.01, stab: 2 }, { men: 0.01, stab: -1 }], back: [{ men: 0.02, stab: 1 }, { weary: -0.03 }, { weary: 0.04 }] },
  // Nur im Exil: heimliche Besucher aus der besetzten Heimat
  courier: { exile: true, ask: [{ gold: -3, support: 5 }, { support: 3 }, {}], back: [{ support: 4 }, { support: 2 }, { support: -3 }] },
  radio: { exile: true, ask: [{ gold: -6, support: 4 }, { support: 3 }, {}], back: [{ support: 6 }, { support: 4 }, { support: -3 }] },
  turncoat: { exile: true, ask: [{ gold: -3, support: 2 }, { support: 1 }, {}], back: [{ support: 4 }, { support: 7 }, { support: -2 }] },
  driver: { exile: true, ask: [{ gold: -5, support: 5 }, { gold: -2, support: 3 }, { gold: 2 }], back: [{ support: 4 }, { gold: 8 }, { support: -2 }] },
  lessons: { exile: true, ask: [{ gold: -4, support: 4 }, { support: 3 }, {}], back: [{ support: 5 }, { support: 4 }, { support: -3 }] },
};
export const GUEST_FIRST = 18, GUEST_GAP = 60, GUEST_SPREAD = 40, GUEST_DAYS = 40, GUEST_BACK = 130, GUEST_LATER = 90, GUEST_ALBUM = 12, GUEST_WAR = 25, GUEST_EARLY = 120, GUEST_STILL = [60, 34, 26] as const; // im Krieg klopft es öfter

/** Zum Einstieg ein einfaches Anliegen, in jeder Partie ein anderes. */
const EASY: readonly GuestId[] = ['baker', 'farmer', 'teacher', 'youth', 'club', 'postman', 'tram', 'granny', 'bees', 'rooster'];

function hash(a: number, b: number): number {
  let h = Math.imul(a + 0x3c6f, 0x9e3779b1) ^ Math.imul(b + 0x1b87, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return (h ^ (h >>> 13)) >>> 0;
}
export const guestOpen = (s: GameState): boolean => !!s.guest && s.player >= 0 && (s.exile ? !!GUESTS[s.guest.id].exile : !!s.countries[s.player]?.alive);
export const guestEffect = (s: GameState, i: GuestPick): Effect => {
  const g = s.guest!, d = GUESTS[g.id], e = g.back === undefined ? d.ask[i] : d.back[g.back], { support, ...rest } = e;
  return support && !s.exile ? { ...rest, stab: Math.sign(support) * Math.ceil(Math.abs(support) / 2) } : e; // wieder daheim stärkt der alte Rückhalt das Land
};
/** Ging es gut aus? Bestechungsgeld etwa rächt sich, obwohl du Ja gesagt hast. */
export const guestGood = (id: GuestId, i: GuestPick): boolean => i < 2 && (GUESTS[id].back[i].stab ?? 0) >= 0; // Rückhalt sinkt nur nach einem Nein
export function guestBlock(s: GameState, i: GuestPick): '' | 'gold' {
  if (!s.guest) return 'gold'; // schon beantwortet
  const v = s.guest.back === undefined ? guestEffect(s, i).gold ?? 0 : 0;
  return v < 0 && s.countries[s.player].treasury < -v * costPay(s) ? 'gold' : '';
}
/** Antwort auf das Anliegen; beim Wiedersehen gibt es nur eine, die Folge steht schon fest. */
export function guestSay(s: GameState, i: GuestPick): boolean {
  const g = s.guest;
  if (!g || !guestOpen(s) || (i !== 0 && i !== 1 && i !== 2) || (g.back !== undefined && i !== 0) || guestBlock(s, i)) return false;
  applyEffect(s, guestEffect(s, i), -1);
  const q = (s.guests ??= { next: 0, seen: [], due: [] });
  // Album der Begegnungen, die jüngsten zuletzt
  if (g.back === undefined) q.met = [...(q.met ?? []), { id: g.id, name: g.name, pick: i }].slice(-GUEST_ALBUM);
  else { const m = q.met?.find((x) => x.id === g.id && x.name === g.name && !x.done); if (m) m.done = true; }
  if (g.back === undefined) q.due.push({ id: g.id, name: g.name, pick: i, at: s.day + GUEST_BACK + (hash(s.day, i + 5) % GUEST_LATER) });
  s.events.push({ type: 'guest', how: g.back === undefined ? 'said' : 'done', id: g.id, name: g.name });
  delete s.guest;
  return true;
}
export function guestStep(s: GameState): void {
  const p = s.player;
  if (s.guest && !guestOpen(s)) delete s.guest;
  if (p < 0 || !s.cities || (!s.countries[p]?.alive && !s.exile) || s.result) return;
  // Wer nicht vorgelassen wird, geht wieder; wer nur berichten wollte, hinterlässt die Nachricht
  if (s.guest) { if (s.day >= s.guest.until) { if (s.guest.back !== undefined) guestSay(s, 0); else { s.events.push({ type: 'guest', how: 'left', id: s.guest.id, name: s.guest.name }); delete s.guest; } } return; }
  const q = (s.guests ??= { next: GUEST_FIRST, seen: [], due: [] });
  // Passiert sonst wochenlang nichts, klopft jemand früher an, in den ersten Monaten erst recht
  const still = s.day - Math.max(s.asked ?? 0, q.last ?? s.day) >= GUEST_STILL[s.settings.asks ?? 1] * (s.day < GUEST_EARLY ? 2 / 3 : 1);
  if ((!still && s.day < q.next - (war(s, p) ? GUEST_WAR : 0)) || !quiet(s) || s.dilemma || s.speech || s.summit || s.showdown || s.clash || s.need) return;
  q.last = s.day;
  const salt = p + (s.relSeed ?? 0); // jede Partie bekommt andere Gäste
  q.next = s.day + GUEST_GAP + (hash(s.day, salt) % GUEST_SPREAD);
  const i = q.due.findIndex((x) => x.at <= s.day && (!s.exile || !!GUESTS[x.id].exile));
  if (i >= 0) { const [x] = q.due.splice(i, 1); s.guest = { id: x.id, name: x.name, back: x.pick, until: s.day + GUEST_DAYS }; }
  else {
    const open = GUEST_IDS.filter((x) => !GUESTS[x].exile === !s.exile && !q.seen.includes(x) && !q.due.some((d) => d.id === x) && (GUESTS[x].when?.(s, p) ?? true)), apt = open.filter((x) => GUESTS[x].when), taken = voicesOf(s.countries[p]), names = namesOf(s.countries[p]).filter((x) => !taken.includes(x));
    const list = apt.length ? apt : open;
    if (!list.length) { q.seen = q.seen.slice(-3); return; } // alle waren schon da, beim nächsten Mal geht es von vorn los
    const id = q.met || q.seen.length || s.exile ? list[hash(s.day, salt + 3) % list.length] : EASY[hash(salt, 1) % EASY.length];
    q.seen.push(id);
    s.guest = { id, name: names[hash(s.day, salt + 9) % names.length], until: s.day + GUEST_DAYS };
  }
  s.events.push({ type: 'guest', how: 'start', id: s.guest.id, name: s.guest.name });
}
