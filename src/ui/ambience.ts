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

/** Umgebung zu gezeichneten Szenen auf dem Startbildschirm und in Filmen. Namen wie in SceneKind (scenes.ts) und Shot (filmset.ts). */
const AIR: Record<string, Partial<Scene>> = {
  land: { wind: 0.4, birds: 0.5 }, sea: { sea: 0.8, gulls: 0.4 }, air: { wind: 1 }, winter: { snow: 0.9 }, beach: { sea: 0.9, front: 0.4 }, shield: { wind: 0.4, bugs: 0.5 }, desert: { wind: 0.8 },
  deep: { sea: 0.45 }, drop: { wind: 0.9 }, strait: { sea: 0.7, gulls: 0.7 }, fort: { wind: 0.5, front: 0.3 },
  dawn: { birds: 0.9 }, nuke: { wind: 0.7, front: 0.8 }, parade: { town: 0.8 }, defeat: { wind: 0.7, rain: 0.4 }, flood: { rain: 1, sea: 0.5 }, revolt: { town: 1 }, vote: { town: 0.6 }, city: { town: 0.7, birds: 0.3 }, ice: { snow: 1 },
  battle: { front: 0.9 }, visit: { birds: 0.3 }, dive: { sea: 0.5 }, raft: { sea: 0.7 }, boat: { sea: 0.7, gulls: 0.4 }, angling: { sea: 0.4, birds: 0.6 }, floe: { snow: 0.6, sea: 0.4 }, dog: { birds: 0.3, wind: 0.3 },
  sheep: { birds: 0.6 }, geese: { birds: 0.6 }, bike: { birds: 0.6, wind: 0.2 }, golf: { birds: 0.8 }, balloon: { wind: 0.6, birds: 0.3 }, climb: { wind: 0.9 }, rope: { wind: 0.6 }, roof: { wind: 0.4, town: 0.5 }, snowball: { snow: 0.4 }, curl: { snow: 0.3 },
  arrival: { wind: 0.5 }, square: { town: 0.9, birds: 0.2 }, soapbox: { town: 0.7, birds: 0.3 }, podium: { town: 0.8 }, ramp: { town: 0.7 }, fireworks: { town: 0.9 }, newyear: { town: 0.7, snow: 0.2 }, wall: { wind: 0.5, birds: 0.2 }, tower: { wind: 0.6, town: 0.4 },
  seek: { birds: 0.6 }, scent: { birds: 0.6 }, sweep: { wind: 0.4, bugs: 0.3 }, tour: { birds: 0.4, wind: 0.2 }, trip: { sea: 0.4, birds: 0.3 }, drake: { wind: 0.6 }, cargo: { wind: 0.7 }, span: { wind: 0.3, birds: 0.4 },
  cave: { jungle: 0.2 }, lion: { bugs: 0.7, birds: 0.2 }, hunt: { jungle: 0.8, bugs: 0.4 }, photo: { bugs: 0.5, birds: 0.4 }, lamp: { sea: 0.8, wind: 0.5 }, bridge: { wind: 0.4, birds: 0.2 }, flee: { bugs: 0.4, wind: 0.3 }, homeward: { wind: 0.4 },
};
export function airOf(shot: string): Scene { return { ...SILENCE, ...AIR[shot] }; }
