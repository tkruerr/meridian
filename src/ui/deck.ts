// Offene Entscheidungen: Eine liegt aufgeschlagen, die anderen warten sichtbar darunter.
// Was du gerade liest, wird von einer neuen Karte nicht verdrängt. Solange eine Karte offen liegt, läuft die Zeit langsam.

export interface Card {
  id: string;
  /** Hat sie gerade Platz? Viele Karten erscheinen nur, wenn nichts ausgewählt ist; sonst wartet sie als Zeile. */
  fits: boolean;
  html: () => string;
  title?: string;
  /** Krieg, Frieden, Ultimatum: schlägt sich sofort auf, auch gleich nach einer anderen Entscheidung. */
  urgent?: boolean;
  /** Eine Stadt fällt gleich, eine Frist läuft ab: kommt noch vor dem übrigen Dringenden. */
  pressing?: boolean;
}

export const SLOW_PACE = 1; // Spieltage pro Sekunde, solange eine Entscheidung offen liegt
export const SLOW_MS = 45_000; // danach läuft das Spiel wieder normal, wer sie dann noch offen hat, liest nicht mehr

export const PRESS_MS = 15_000; // so lange liegt etwa ein Kriegsziel offen, bevor eine Stadt in Gefahr es ablöst
export const TURN_MS = 450; // so lange nimmt eine neu aufgeschlagene Karte keinen Druck an

// Nach einer Entscheidung gehört die Karte der Welt kurz dem Spieler: Neue, nicht dringende Fragen warten so lange als Zeile.
export const REST_MS = 8000;
export const REST_DAYS = 24; // bei hohem Tempo zählt dieser Abstand, sonst liefen Fristen ab

// Ein offenes Land oder eine gewählte Armee hält Karten zurück, damit nichts verdeckt wird. Schaut niemand mehr hin
// (keine Eingabe seit ein paar Sekunden und vielen Spieltagen), macht die Auswahl den wartenden Fragen Platz.
export const AWAY_MS = 10_000, AWAY_DAYS = 45;
export const lookedAway = (ms: number, days: number): boolean => ms >= AWAY_MS && days >= AWAY_DAYS;

export class Deck {
  private known = new Set<string>(); // lag beim letzten Austeilen schon da
  private closed = { at: -Infinity, day: -Infinity }; // wann zuletzt eine offene Karte verschwand
  private held = ''; // liegt aufgeschlagen
  private since = 0;
  private shown = ''; // lag beim letzten Austeilen offen
  private turned = -TURN_MS; // wann die offene Karte gewechselt hat
  private free = false; // der Spieler hat das Tempo selbst gewählt
  private hush = false; // beim letzten Austeilen herrschte Krieg am kleinen Schirm
  private later = new Set<string>(); // auf später verschoben

  /** `quiet`: Krieg am kleinen Schirm. Nur Dringendes schlägt sich dann von selbst auf, damit Karte und Ratschläge zu sehen bleiben.
   *  `still`: Das Spiel steht, dann gibt es nichts abzuwarten. Wählt die Karte, die offen liegt, und gibt die übrigen als wartend zurück. */
  deal(cards: Card[], now: number, day = 0, still = false, quiet = false): { open?: Card; waiting: Card[] } {
    for (const id of this.later) if (!cards.some((c) => c.id === id)) this.later.delete(id);
    if (this.held && !cards.some((c) => c.id === this.held)) this.closed = { at: now, day };
    if (this.hush && !quiet) this.closed = { at: now, day }; // Nach dem Krieg erst der Kriegsbericht, dann alles, was so lange gewartet hat
    this.hush = quiet;
    const rest = !still && now - this.closed.at < REST_MS && day - this.closed.day < REST_DAYS;
    const can = cards.filter((c) => c.fits && !this.later.has(c.id) && (!quiet || c.urgent || c.id === this.held) && (!rest || c.urgent || c.id === this.held || this.known.has(c.id)));
    // Was in der Ruhe dazukommt, gilt erst danach als bekannt
    this.known = new Set(cards.filter((c) => !rest && !quiet || this.known.has(c.id)).map((c) => c.id));
    let open = can.find((c) => c.id === this.held) ?? can.find((c) => c.pressing) ?? can.find((c) => c.urgent) ?? can[0]; // Krieg und Frieden vor allem Heiteren
    // Liegt eine gewöhnliche Karte schon lange ungelesen da, darf eine dringende sie ablösen; die alte wartet dann als Zeile
    if (open && !open.urgent && !still && open.id === this.held && now - this.since >= SLOW_MS) open = can.find((c) => c.urgent) ?? open;
    if (open && !open.pressing && !still && open.id === this.held && now - this.since >= PRESS_MS) open = can.find((c) => c.pressing) ?? open;
    if ((open?.id ?? '') !== this.held) { this.held = open?.id ?? ''; this.since = now; this.free = false; }
    if (this.held !== this.shown) { this.shown = this.held; if (open) this.turned = now; }
    const others = cards.filter((c) => c !== open);
    return { open, waiting: [...others.filter((c) => c.pressing), ...others.filter((c) => c.urgent && !c.pressing), ...others.filter((c) => !c.urgent && !c.pressing)] }; // am Handy ist nur die erste Zeile zu sehen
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
  /** Alle offenen Karten zur Seite legen, damit die Weltkarte zu sehen ist. */
  postponeAll(ids: Iterable<string>): void { for (const id of ids) this.later.add(id); }
  release(): void { this.free = true; }
  clear(): void { this.held = ''; this.later.clear(); this.known.clear(); this.closed = { at: -Infinity, day: -Infinity }; this.free = this.hush = false; }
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
