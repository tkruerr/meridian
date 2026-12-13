import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario, encodeRle, decodeRle } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, dateOf, NONE } from '../src/sim';

function scenario() {
  const meta = JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8'));
  const bin = fs.readFileSync('public/data/modern.bin');
  return buildScenario(meta, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength));
}
const scn = scenario();
const byTag = (s: ReturnType<typeof createGame>, tag: string) => s.countries.find((c) => c.tag === tag)!.id;

describe('Weltdaten', () => {
  it('RLE ist umkehrbar', () => {
    const back = decodeRle(encodeRle(scn.grid), scn.grid.length);
    expect(back.every((v, i) => v === scn.grid[i])).toBe(true);
  });
  it('alle Länder haben Fläche und eine eigene Hauptstadt', () => {
    expect(scn.countries.length).toBe(199);
    scn.countries.forEach((c, id) => expect(scn.grid[c.capital]).toBe(id));
  });
});

describe('Simulation', () => {
  it('startet mit sinnvoller Wirtschaft', () => {
    const s = createGame(scn, 1);
    const de = s.stats[byTag(s, 'DEU')];
    expect(de.income).toBeGreaterThan(0);
    expect(s.countries[byTag(s, 'DEU')].treasury).toBeGreaterThan(0);
    expect(dateOf(s)).toBe('2026-01-01');
  });

  it('ist deterministisch', () => {
    const run = () => {
      const s = createGame(scn, 42);
      for (let d = 0; d < 400; d++) tick(s);
      return saveGame(s);
    };
    expect(run()).toBe(run());
  }, 60000);

  it('Krieg: Armeen marschieren, kämpfen und erobern', () => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const fra = byTag(s, 'FR1'), deu = byTag(s, 'DEU');
    s.player = deu;
    expect(applyCommand(s, deu, { t: 'declareWar', target: fra })).toBe(true);
    for (let k = 0; k < 4; k++) applyCommand(s, deu, { t: 'recruit' });
    const ids = s.armies.filter((a) => a.owner === deu).map((a) => a.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(applyCommand(s, deu, { t: 'move', ids, cell: s.countries[fra].capital })).toBe(true);
    for (let d = 0; d < 200; d++) tick(s);
    const war = s.wars.find((w) => w.a === deu)!;
    expect(war.takenA).toBeGreaterThan(0);
    expect(s.events.length).toBeGreaterThanOrEqual(0);
  }, 60000);

  it('neutrale Länder sind gesperrt', () => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const deu = byTag(s, 'DEU'), fra = byTag(s, 'FR1');
    applyCommand(s, deu, { t: 'recruit' });
    const a = s.armies.find((x) => x.owner === deu)!;
    expect(applyCommand(s, deu, { t: 'move', ids: [a.id], cell: s.countries[fra].capital })).toBe(false);
  });

  it('Frieden beendet den Krieg und setzt einen Waffenstillstand', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    applyCommand(s, a, { t: 'declareWar', target: b });
    applyCommand(s, a, { t: 'acceptPeace', target: b });
    expect(s.wars.length).toBe(0);
    expect(applyCommand(s, a, { t: 'declareWar', target: b })).toBe(false);
  });

  it('10 Jahre KI-Welt laufen stabil und schnell', () => {
    const s = createGame(scn, 99);
    const t0 = performance.now();
    let wars = 0, maxArmies = 0;
    for (let d = 0; d < 3650; d++) {
      tick(s);
      wars += s.events.filter((e) => e.type === 'war').length;
      maxArmies = Math.max(maxArmies, s.armies.length);
    }
    const ms = (performance.now() - t0) / 3650;
    const alive = s.countries.filter((c) => c.alive).length;
    console.log(`10 Jahre: ${ms.toFixed(2)} ms/Tag, Kriege ${wars}, max. Armeen ${maxArmies}, Länder übrig ${alive}`);
    for (const c of s.countries) {
      expect(Number.isFinite(c.treasury)).toBe(true);
      if (c.alive) expect(s.owner[c.capital]).toBe(c.id);
    }
    expect(wars).toBeGreaterThan(0);
    expect(alive).toBeGreaterThan(100);
    expect(s.armies.every((a) => s.owner[a.cell] === a.owner || s.terrain[a.cell] === 0 || s.owner[a.cell] === NONE || s.wars.some((w) => (w.a === a.owner || w.b === a.owner)))).toBe(true);
    expect(ms).toBeLessThan(20);
  }, 180000);

  it('Speichern und Laden ergibt denselben Verlauf', () => {
    const s = createGame(scn, 5);
    for (let d = 0; d < 200; d++) tick(s);
    const t = loadGame(saveGame(s));
    for (let d = 0; d < 100; d++) { tick(s); tick(t); }
    expect(saveGame(t)).toBe(saveGame(s));
  }, 60000);
});
