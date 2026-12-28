// Umgebungsklang: Was man auf der Karte sieht, hört man leise. Hier entsteht nur die Mischung, den Klang macht audio.ts.
import type { FaunaKind } from '../render/fauna';

/** Lautstärken von 0 bis 1. Meer, Wind, Regen, Schneewind und Stadt laufen durch, der Rest sind einzelne Rufe. */
export interface Scene { sea: number; wind: number; rain: number; snow: number; town: number; front: number; birds: number; jungle: number; bugs: number; gulls: number }
export const SILENCE: Scene = { sea: 0, wind: 0, rain: 0, snow: 0, town: 0, front: 0, birds: 0, jungle: 0, bugs: 0, gulls: 0 };
/**
 * Was gerade im Bild ist. sea, green, desert, jungle: Anteile der Fläche; rain: dichteste Wolke, Schnee zählt nicht; fights: Gefechte;
 * lat: Breite der Bildmitte; season: 1 im tiefsten Winter des Nordens, -1 im Sommer; people: größte Stadt im Bild in Tsd. Einwohnern.
 */
export interface Sight { scale: number; sea: number; rain: number; fights: number; green: number; desert: number; jungle: number; lat: number; season: number; people: number; herd: FaunaKind | '' }

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Aus der Ferne trägt der Wind, aus der Nähe hört man Brandung, Regen, Tiere und die Front. */
export function mix({ scale, sea, rain, fights, green, desert, jungle, lat, season, people }: Sight): Scene {
  const near = clamp((scale - 0.7) / 3.3), close = clamp((scale - 1.5) / 2), wet = clamp(rain), winter = season * (lat < 0 ? -1 : 1), far = Math.abs(lat);
  const cold = clamp((far - 52 + 12 * winter) / 12);
  const front = fights > 0 ? clamp(0.35 + fights * 0.13) * clamp((scale - 0.5) / 2.5) : 0;
  const calm = close * (1 - 0.8 * wet) * (1 - 0.8 * clamp(front)); // bei Regen und Geschützfeuer schweigen die Tiere
  return {
    sea: clamp(sea * 1.3) * near,
    wind: (0.55 * (1 - near) + 0.25 * near * (1 - clamp(sea))) * (1 - 0.6 * cold * near),
    rain: wet * clamp((scale - 0.9) / 2),
    snow: cold * near * (1 - 0.7 * clamp(sea)),
    town: clamp((people - 800) / 6000) * clamp((scale - 2.5) / 2.5),
    front,
    birds: clamp(green * 1.6) * (1 - cold) * calm,
    jungle: clamp(jungle * 2) * calm,
    bugs: clamp((green + desert) * 1.4) * clamp((38 - far) / 12) * clamp(0.6 - winter) * calm,
    gulls: 4 * clamp(sea) * (1 - clamp(sea)) * (1 - cold) * calm, // Küste, nicht offenes Meer
  };
}
