// Bilder erst malen, wenn sie zu sehen sind: Ein Fenster baut den Text aller Seiten auf, gemalt wird nur die gezeigte.

type Draw = () => string; // malt und nennt die Adresse des Bildes
let held: Draw[] | null = null;

/** Adresse eines Bildes. Während `holdPics` steht dafür nur ein Platzhalter im HTML. */
export function onSight(draw: Draw): string {
  if (!held) return draw();
  return `%pic${held.push(draw) - 1}%`;
}
/** Baut etwas auf, ohne zu malen. `show` setzt danach die Bilder in das Stück HTML ein, das wirklich gezeigt wird. */
export function holdPics<T>(build: () => T): { made: T; show: (html: string) => string } {
  const list: Draw[] = [], before = held;
  held = list;
  try {
    const made = build();
    return { made, show: (html) => html.replace(/%pic(\d+)%/g, (_, i) => list[Number(i)]()) };
  } finally { held = before; }
}
