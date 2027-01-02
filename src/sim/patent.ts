// Patente: Wer eine Technologie als erstes Land der Welt erforscht, hält drei Jahre lang das Patent. Jedes Land, das sie in dieser Zeit
// selbst erforscht, zahlt ihm einmal eine Lizenz, bis der höchste Ertrag erreicht ist. Feinde zahlen nicht, und gestohlenes oder im Vertrag überlassenes Wissen kostet auch nichts.
// Der Spieler darf ein Patent der ganzen Welt schenken und wird dafür beliebter. Gilt für alle Länder gleich, ohne Zufallsstrom.

import { book } from './cashbook';
import { addRelation } from './diplomacy';
import { atWar } from './state';
import { TECH_BY_ID } from './techtree';
import type { GameState, Patent } from './types';

export const PATENT_DAYS = 1095, PATENT_FEE = 0.15, PATENT_TOP = 25, PATENT_GIFT = 3; // Laufzeit, Lizenz in Tagen Einkommen je Stufe, höchster Ertrag in Tagen Einkommen des Erfinders, Beziehung zu allen beim Verschenken
const PURSE = 0.5; // höchstens dieser Teil der Kasse

export const patentOf = (s: GameState, id: string): Patent | undefined => s.patents?.find((x) => x.id === id && x.until > s.day);
/** Hat noch kein lebendes oder untergegangenes Land die Technologie? */
export const unknownYet = (s: GameState, id: string): boolean => !!TECH_BY_ID[id] && !s.countries.some((k) => k.techs?.includes(id));
/** Was Land c heute für die Technologie zahlen müsste. */
export function licence(s: GameState, c: number, id: string): number {
  const x = patentOf(s, id);
  if (!x || x.by === c || !s.countries[x.by]?.alive || atWar(s, c, x.by)) return 0;
  return Math.min(Math.max(0, x.top - x.got), PURSE * Math.max(0, s.countries[c].treasury), PATENT_FEE * TECH_BY_ID[id].tier * Math.max(0, s.stats[c].income));
}
/** Kurz bevor ein Land eine selbst erforschte Technologie bekommt: Patent anmelden oder Lizenz zahlen. */
export function patentClaim(s: GameState, c: number, id: string): void {
  if (unknownYet(s, id)) {
    (s.patents ??= []).push({ id, by: c, until: s.day + PATENT_DAYS, got: 0, n: 0, top: PATENT_TOP * Math.max(0.05, s.stats[c].income) });
    if (c === s.player) s.events.push({ type: 'patent', how: 'mine', tech: id, by: c, gold: 0 });
    return;
  }
  const fee = licence(s, c, id);
  if (fee <= 0) return;
  const x = patentOf(s, id)!;
  book(s, 'trade', () => { s.countries[c].treasury -= fee; s.countries[x.by].treasury += fee; }, 'patent');
  x.got += fee; x.n++;
  if (c === s.player) s.events.push({ type: 'patent', how: 'paid', tech: id, by: x.by, gold: fee });
}
/** Einmal am Tag: abgelaufene und ausgeschöpfte Patente und solche untergegangener Länder streichen. */
export function patentStep(s: GameState): void {
  const gone = s.patents?.filter((x) => x.until <= s.day || x.got >= x.top - 1e-6 || !s.countries[x.by].alive);
  if (!gone?.length) return;
  for (const x of gone) if (x.by === s.player) s.events.push({ type: 'patent', how: 'end', tech: x.id, by: x.by, gold: x.got });
  s.patents = s.patents!.filter((x) => !gone.includes(x));
  if (!s.patents.length) delete s.patents;
}
/** Spielerbefehl: Patent freigeben. Alle Länder, mit denen kein Krieg ist, mögen dich etwas mehr. */
export function patentGift(s: GameState, c: number, id: string): boolean {
  const x = patentOf(s, id);
  if (!x || x.by !== c) return false;
  s.patents = s.patents!.filter((y) => y !== x);
  if (!s.patents.length) delete s.patents;
  for (const k of s.countries) if (k.alive && k.id !== c && !atWar(s, c, k.id)) addRelation(s, c, k.id, PATENT_GIFT);
  s.events.push({ type: 'patent', how: 'free', tech: id, by: c, gold: x.got });
  return true;
}
/** Wettlauf um eine noch unbekannte Technologie: Tage bis zum Ziel je Land, das gerade daran forscht. `days` misst die Forschung eines Landes. */
export function patentRace(s: GameState, id: string, rate: (c: number) => number): { c: number; days: number }[] {
  if (!unknownYet(s, id)) return [];
  return s.countries.filter((k) => k.alive && k.research?.id === id).map((k) => ({ c: k.id, days: k.research!.left / Math.max(0.01, rate(k.id)) })).sort((a, b) => a.days - b.days || a.c - b.c);
}
