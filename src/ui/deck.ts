// Offene Entscheidungen: Eine liegt aufgeschlagen, die anderen warten sichtbar darunter.
// Was du gerade liest, wird von einer neuen Karte nicht verdrängt. Solange eine Karte offen liegt, läuft die Zeit langsam.

export interface Card {
  id: string;
  /** Hat sie gerade Platz? Viele Karten erscheinen nur, wenn nichts ausgewählt ist; sonst wartet sie als Zeile. */
  fits: boolean;
  html: () => string;
  title?: string;
}

export const SLOW_PACE = 1; // Spieltage pro Sekunde, solange eine Entscheidung offen liegt
export const SLOW_MS = 45_000; // danach läuft das Spiel wieder normal, wer sie dann noch offen hat, liest nicht mehr

export const TURN_MS = 450; // so lange nimmt eine neu aufgeschlagene Karte keinen Druck an

export class Deck {
  private held = ''; // liegt aufgeschlagen
  private since = 0;
  private shown = ''; // lag beim letzten Austeilen offen
  private turned = -TURN_MS; // wann die offene Karte gewechselt hat
  private free = false; // der Spieler hat das Tempo selbst gewählt
  private later = new Set<string>(); // auf später verschoben

  /** Wählt die Karte, die offen liegt, und gibt die übrigen als wartend zurück. */
  deal(cards: Card[], now: number): { open?: Card; waiting: Card[] } {
    for (const id of this.later) if (!cards.some((c) => c.id === id)) this.later.delete(id);
    const can = cards.filter((c) => c.fits && !this.later.has(c.id));
    const open = can.find((c) => c.id === this.held) ?? can[0];
    if ((open?.id ?? '') !== this.held) { this.held = open?.id ?? ''; this.since = now; this.free = false; }
    if (this.held !== this.shown) { this.shown = this.held; if (open) this.turned = now; }
    return { open, waiting: cards.filter((c) => c !== open) };
  }
  /** Diese Karte nach oben: vom Spieler gewählt, oder das Spiel hält ihretwegen an. */
  show(id: string, now: number): void {
    this.later.delete(id);
    this.held = id; this.since = now; this.free = false;
  }
  /** Eben erst aufgeschlagen: Wer jetzt drückt, meinte noch, was vorher dort lag. */
  fresh(now: number): boolean { return now - this.turned < TURN_MS; }
  /** Die offene Karte zu den wartenden legen. */
  postpone(): void { if (this.held) this.later.add(this.held); }
  release(): void { this.free = true; }
  clear(): void { this.held = ''; this.later.clear(); this.free = false; }
  slow(now: number): boolean { return !!this.held && !this.free && now - this.since < SLOW_MS; }
}

/** Überschrift einer Karte: ihr erster fetter Text, ohne Bilder und Flaggen. */
export function cardTitle(html: string): string {
  for (const m of html.matchAll(/<(b|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const x = m[2].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (x) return x;
  }
  return '';
}
