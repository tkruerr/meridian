// Offene Entscheidungen: Eine liegt aufgeschlagen, die anderen warten sichtbar darunter.
// Was du gerade liest, wird von einer neuen Karte nicht verdrängt. Solange eine Frage offen liegt, steht die Zeit.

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
  /** Einladung: schlägt sich nie von selbst auf und stört niemanden. */
  invite?: boolean;
  /** Ihre Frist wird gehalten, bis sie zu sehen war: Dann darf sie die ganze Ruhe abwarten. */
  kept?: boolean;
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
  private off = new Set<string>(); // abgelehnte Einladungen: weg, bis die Sache vorbei ist
  private seen = new Map<string, number>(); // so lange war die Karte schon zu sehen, in ms; Infinity: lag offen
  private lastDeal = 0;
  rest = REST_MS; // Ruhe nach einer Entscheidung

  /** `quiet`: Krieg am kleinen Schirm. Nur Dringendes schlägt sich dann von selbst auf, damit Karte und Ratschläge zu sehen bleiben.
   *  `still`: Das Spiel steht, dann gibt es nichts abzuwarten. Wählt die Karte, die offen liegt, und gibt die übrigen als wartend zurück. */
  deal(all: Card[], now: number, day = 0, still = false, quiet = false): { open?: Card; waiting: Card[] } {
    for (const id of this.off) if (!all.some((c) => c.id === id)) this.off.delete(id);
    for (const id of this.seen.keys()) if (!all.some((c) => c.id === id)) this.seen.delete(id);
    const cards = all.filter((c) => !this.off.has(c.id));
    for (const id of this.later) if (!cards.some((c) => c.id === id)) this.later.delete(id);
    if (this.held && !cards.some((c) => c.id === this.held)) this.closed = { at: now, day };
    if (this.hush && !quiet) this.closed = { at: now, day }; // Nach dem Krieg erst der Kriegsbericht, dann alles, was so lange gewartet hat
    this.hush = quiet;
    const calm = !still && now - this.closed.at < this.rest, rest = calm && day - this.closed.day < REST_DAYS;
    const can = cards.filter((c) => c.fits && !this.later.has(c.id) && (!quiet || c.urgent || c.id === this.held) && (!c.invite || c.id === this.held) && (!(c.kept ? calm : rest) || c.urgent || c.id === this.held || this.known.has(c.id)));
    // Was in der Ruhe dazukommt, gilt erst danach als bekannt
    this.known = new Set(cards.filter((c) => !(c.kept ? calm : rest) && !quiet || this.known.has(c.id)).map((c) => c.id));
    let open = can.find((c) => c.id === this.held) ?? can.find((c) => c.pressing) ?? can.find((c) => c.urgent) ?? can[0]; // Krieg und Frieden vor allem Heiteren
    // Liegt eine gewöhnliche Karte schon lange ungelesen da, darf eine dringende sie ablösen; die alte wartet dann als Zeile
    if (open && !open.urgent && !still && open.id === this.held && now - this.since >= SLOW_MS) open = can.find((c) => c.urgent) ?? open;
    if (open && !open.pressing && !still && open.id === this.held && now - this.since >= PRESS_MS) open = can.find((c) => c.pressing) ?? open;
    if ((open?.id ?? '') !== this.held) { this.held = open?.id ?? ''; this.since = now; this.free = false; }
    if (this.held !== this.shown) { this.shown = this.held; if (open) this.turned = now; }
    const others = cards.filter((c) => c !== open), dt = Math.max(0, Math.min(1000, now - this.lastDeal));
    this.lastDeal = now;
    if (open) this.seen.set(open.id, Infinity);
    if (!open && !quiet) for (const c of others) if (c.invite) this.seen.set(c.id, (this.seen.get(c.id) ?? 0) + dt); // unter einer offenen Karte steht oft nur die Zahl
    return { open, waiting: [...others.filter((c) => c.pressing), ...others.filter((c) => c.urgent && !c.pressing), ...others.filter((c) => !c.urgent && !c.pressing && !c.invite), ...others.filter((c) => c.invite && !c.urgent && !c.pressing)] }; // am Handy ist nur die erste Zeile zu sehen
  }
  /** Diese Karte nach oben: vom Spieler gewählt, oder das Spiel hält ihretwegen an. */
  show(id: string, now: number): void {
    this.later.delete(id); this.off.delete(id);
    this.held = id; this.since = now; this.free = false;
  }
  /** Eben erst aufgeschlagen: Wer jetzt drückt, meinte noch, was vorher dort lag. */
  fresh(now: number): boolean { return now - this.turned < TURN_MS; }
  /** Die offene Karte zu den wartenden legen. */
  postpone(): void { if (this.held) this.later.add(this.held); }
  /** Alle offenen Karten zur Seite legen, damit die Weltkarte zu sehen ist. */
  postponeAll(ids: Iterable<string>): void { for (const id of ids) this.later.add(id); }
  /** Einladungen ablehnen: Sie kommen nicht wieder. */
  decline(ids: Iterable<string>): void { for (const id of ids) { this.off.add(id); this.later.delete(id); } }
  /** Lag sie offen oder als Einladung lange genug da? Dann darf ihre Frist ablaufen. */
  served(id: string, ms: number): boolean { return this.off.has(id) || (this.seen.get(id) ?? 0) >= ms; }
  /** Wartet sie noch auf ihren Auftritt? Auf später Verschobenes zählt nicht. */
  due(id: string): boolean { return !this.off.has(id) && !this.later.has(id); }
  /** Ist nach der letzten Entscheidung noch Ruhe? */
  calm(now: number): boolean { return now - this.closed.at < this.rest; }
  get openId(): string { return this.held; }
  /** Der Spieler überlegt noch und hat das Tempo nicht selbst gewählt. */
  asking(): boolean { return !!this.held && !this.free; }
  release(): void { this.free = true; }
  clear(): void { this.held = ''; this.later.clear(); this.known.clear(); this.off.clear(); this.seen.clear(); this.closed = { at: -Infinity, day: -Infinity }; this.free = this.hush = false; }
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
