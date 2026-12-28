// Kartenfarben für Rot-Grün-Sehschwäche (Einstellung „farbenblind-freundlich“). Eigene Datei ohne Zeichencode, damit tests/palette.test.ts sie prüfen kann.
export type RGB = [number, number, number];
export type DiploKey = 'me' | 'vassal' | 'overlord' | 'ally' | 'war' | 'truce' | 'good' | 'neutral' | 'bad';
// Für Rot-Grün-Sehschwäche: Freunde sind blau, Gegner orange, und jede Stufe hat ihre eigene Helligkeit. Abstände prüft tests/palette.test.ts
export const DIPLO_CB: Record<DiploKey, RGB> = {
  me: [240, 228, 66], vassal: [250, 240, 160], overlord: [66, 52, 120], ally: [0, 114, 178],
  war: [150, 52, 8], truce: [234, 228, 210], good: [86, 180, 233], neutral: [140, 146, 152], bad: [226, 160, 96],
};
export const HEAT_CB: RGB[] = [[186, 96, 58], [212, 196, 146], [72, 118, 176]]; // Orange gegen Blau, auch bei Rot-Grün-Sehschwäche zu trennen
export const MINE_CB: RGB = [40, 50, 60];
