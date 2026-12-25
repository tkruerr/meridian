// Umgebungsklang: Was man auf der Karte sieht, hört man leise. Hier entsteht nur die Mischung, den Klang macht audio.ts.

/** Lautstärken von 0 bis 1. */
export interface Scene { sea: number; wind: number; rain: number; front: number }
export const SILENCE: Scene = { sea: 0, wind: 0, rain: 0, front: 0 };
/** Was gerade im Bild ist. sea: Anteil Meer; rain: dichteste Wolke, Schnee zählt nicht; fights: Gefechte im Bild. */
export interface Sight { scale: number; sea: number; rain: number; fights: number }

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Aus der Ferne trägt der Wind, aus der Nähe hört man Brandung, Regen und die Front. */
export function mix({ scale, sea, rain, fights }: Sight): Scene {
  const near = clamp((scale - 0.7) / 3.3);
  return {
    sea: clamp(sea * 1.3) * near,
    wind: 0.55 * (1 - near) + 0.25 * near * (1 - clamp(sea)),
    rain: clamp(rain) * clamp((scale - 0.9) / 2),
    front: fights > 0 ? clamp(0.35 + fights * 0.13) * clamp((scale - 0.5) / 2.5) : 0,
  };
}
