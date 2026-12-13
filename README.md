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
- `tests/` – Vitest-Tests (u. a. 10 Jahre KI-Welt, Determinismus, Speichern/Laden).
