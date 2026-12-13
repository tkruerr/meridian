# meridian

Echtzeit-Weltstrategie im Browser (Hobbyprojekt). TypeScript, Vite, PixiJS.

## Loslegen

```bash
npm install
npm run dev        # Spiel im Browser starten
npm test           # Simulationstests
npm run data:fetch && npm run data:build   # Weltdaten neu bauen (optional)
```

## Aufbau

- `tools/build-world.mjs` – baut aus Natural-Earth-Daten (gemeinfrei) das Weltraster (900 × 450 Zellen, 0,4°) und 199 Länder mit Hauptstädten nach `public/data/`.
- `src/data/` – lädt Szenarien.
- `src/sim/` – deterministische Simulation (eigener Zufallsgenerator mit Seed, keine Uhrzeit):
  - `types.ts` Datentypen, `balance.ts` alle Balancewerte
  - `state.ts` Spielstart und Kennzahlen, `actions.ts` Befehle (Krieg, Frieden, Rekrutieren, Bewegen …)
  - `war.ts` Bewegung, Kampf, Eroberung, Frontglättung, `ai.ts` Bot-KI, `tick.ts` ein Spieltag
  - `diplomacy.ts` Beziehungen, Bedrohung, Bündnisse, Vasallen; `ai-diplomacy.ts` Bündnissuche, Koalitionen, Unterwerfung
  - `victory.ts` Siegziele (Endlos, Vorherrschaft, Kontinent, Wohlstand, Überleben, Zeitlimit) und Punktzahl
  - `continents.ts` Kontinent je Land (für das Ziel Kontinent)
  - `path.ts` A*-Wegsuche, `save.ts` Speichern/Laden
- `src/ui/audio.ts` – Klang: Effekte und generative Ambient-Musik (Frieden/Krieg) live per Web Audio API, ohne Audiodateien. Lautstärke für Gesamt/Musik/Effekte und Stumm (Taste M) im Klangmenü.
- `tests/` – Vitest-Tests (u. a. 10 Jahre KI-Welt, Determinismus, Speichern/Laden).

## Klang und Lizenzen

Alle Klänge werden im Code erzeugt, es gibt keine fremden Audiodateien und damit keine Lizenzpflichten. Wer später echte Aufnahmen möchte, findet gemeinfreie (CC0) Quellen bei [Kenney](https://kenney.nl/assets/interface-sounds) (UI-Klänge) und auf [OpenGameArt](https://opengameart.org/content/cc0-music-1) (CC0-Musik). Dateien dann nach `public/audio/` legen und im Service Worker mit cachen.
