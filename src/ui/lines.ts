// Reihenfolge der Meldungen unter „Lage“: Wichtiges zuerst, und nie mehr als eine Handvoll auf einmal.

export const LINES = 6, LINES_TIPS = 2, TIPS_MAX = 3; // so viele Zeilen zugeklappt; so viele Vorschläge bleiben auch bei vielen Warnungen sichtbar; mehr Vorschläge auf einmal erschlagen
const RANK: Record<string, number> = { bad: 0, '': 1, good: 2 };

/** most: höchstens so viele Vorschläge. Im Krieg genügt einer, damit „Deine Kriege“ ohne Rollen zu sehen ist. rest: Zahl der verborgenen Zeilen, aufgeklappt die Zahl, die beim Zuklappen verschwindet. */
export function pickLines<T extends { cls: string }>(items: readonly T[], all: boolean, most = TIPS_MAX): { list: T[]; rest: number } {
  const sorted = [...items].sort((a, b) => (RANK[a.cls] ?? 1) - (RANK[b.cls] ?? 1)); // stabil: innerhalb einer Art bleibt die Reihenfolge
  const tips = sorted.filter((x) => x.cls === 'good'), other = sorted.length - tips.length;
  const first = Math.min(other, LINES - Math.min(LINES_TIPS, most, tips.length)), keep = Math.min(most, LINES - first, tips.length), hidden = items.length - first - keep;
  const rest = hidden > 1 ? hidden : 0; // wegen einer einzigen Zeile lohnt kein Knopf
  return { list: all || !rest ? sorted : [...sorted.slice(0, first), ...tips.slice(0, keep)], rest };
}

/** Woran ein Vorschlag wiedererkannt wird: an seiner Art, sonst am Text ohne Zahlen. */
export const lineKey = (x: { text: string; k?: string }): string => x.k ?? x.text.replace(/[\d.,\s]+/g, ' ').trim().slice(0, 120);
/** Vorschläge ohne die, die der Spieler für eine Weile nicht sehen will. Warnungen lassen sich nicht ausblenden. */
export function unhushed<T extends { cls: string; text: string; k?: string }>(items: readonly T[], hush: Readonly<Record<string, number>> | undefined, day: number): T[] {
  return hush ? items.filter((x) => x.cls !== 'good' || !(Object.hasOwn(hush, lineKey(x)) && hush[lineKey(x)] > day)) : [...items];
}

interface Past { day: number; key: string; keys?: Record<string, string> }
/** Chronik ohne Doppeltes: Fällt eine Stadt und steht am selben Tag schon ihre Beute oder der Fall der Hauptstadt da, genügt das. */
export function tidyPast<T extends Past>(list: readonly T[]): T[] {
  const told = new Set<string>();
  for (const l of list) if (l.key === 'ev_capital') told.add(`${l.day}|*`); else if (l.key.startsWith('ev_cp_') && l.keys?.city) told.add(`${l.day}|${l.keys.city}`);
  return list.filter((l) => !/^ev_city(Taken|Lost)$/.test(l.key) || !(told.has(`${l.day}|*`) || told.has(`${l.day}|${l.keys?.city}`)));
}
