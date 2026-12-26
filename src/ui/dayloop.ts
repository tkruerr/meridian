// Verteilt einen Spieltag über mehrere Bilder: Spät im Spiel dauert ein Tag länger als ein Bild, am Stück gerechnet ruckelt es.

import { tickParts, type GameState } from '../sim';

/** Höchstens so viele Tage holt das Spiel nach; danach vergeht die Zeit lieber langsamer, als dass das Bild stockt. */
export const MAX_BEHIND = 1.5;

export class DayLoop {
  private parts: Generator<void, void> | null = null;
  private spent = 0;
  /** Geglättete Rechenzeit eines Tages in Millisekunden. */
  cost = 15;

  constructor(private clock: () => number = () => performance.now(), private open: (s: GameState) => Generator<void, void> = tickParts) {}

  /** Ein Tag ist angefangen, aber noch nicht fertig: Der Spielstand darf jetzt weder geändert noch gespeichert werden. */
  get busy(): boolean { return this.parts !== null; }

  /** Rechnet am laufenden Tag (oder beginnt einen) bis zur Uhrzeit `until`. true: Der Tag ist fertig. */
  run(s: GameState, until: number): boolean {
    this.parts ??= this.open(s);
    const from = this.clock();
    let now = from, done = false;
    do { done = !!this.parts.next().done; now = this.clock(); } while (!done && now < until);
    this.spent += now - from;
    if (!done) return false;
    this.parts = null;
    this.cost += (Math.min(200, this.spent) - this.cost) * 0.15;
    this.spent = 0;
    return true;
  }

  /** Verwirft den angefangenen Tag, etwa weil ein anderer Spielstand geladen wurde. */
  drop(): void { this.parts = null; this.spent = 0; }

  /** Rechenzeit je Bild, mit der `days` Tage je Sekunde zu schaffen sind; nie mehr als gut die halbe Bildzeit. */
  budget(days: number, frame: number): number {
    return Math.min(Math.max(9, Math.min(16, frame * 0.4)), Math.max(4, (this.cost * days * frame * 1.3) / 1000));
  }
}
