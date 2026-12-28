// Bilder erst malen, wenn sie zu sehen sind: Ein Fenster baut den Text aller Seiten auf, gemalt wird nur die gezeigte.

type Draw = () => string; // malt und nennt die Adresse des Bildes
type Pic = { draw: Draw; wait?: Draw }; // wait: nennt ein leeres Bild gleicher Größe und lässt das echte gleich danach malen
const BUDGET = 40; // ms, die ein Fenster beim Öffnen höchstens malt, wenn der Rest warten kann
let held: Pic[] | null = null;

/** Adresse eines Bildes. Während `holdPics` steht dafür nur ein Platzhalter im HTML. */
export function onSight(draw: Draw, wait?: Draw): string {
  if (!held) return draw();
  return `%pic${held.push({ draw, wait }) - 1}%`;
}
/** Baut etwas auf, ohne zu malen. `show` setzt danach die Bilder in das Stück HTML ein, das wirklich gezeigt wird. */
export function holdPics<T>(build: () => T): { made: T; show: (html: string) => string } {
  const list: Pic[] = [], before = held;
  held = list;
  try {
    const made = build();
    const show = (html: string): string => {
      const end = performance.now() + BUDGET;
      return html.replace(/%pic(\d+)%/g, (_, i) => { const p = list[Number(i)]; return p.wait && performance.now() > end ? p.wait() : p.draw(); });
    };
    return { made, show };
  } finally { held = before; }
}
