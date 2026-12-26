// Hält ein untätiger Spieler mit sechs Armeen gegen einen kleineren Angreifer? (Beschwerde aus dem Spiel: Deutschland gegen Tschechien) SEEDS=Anzahl
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
const byTag = (s: ReturnType<typeof createGame>, tag: string) => s.countries.find((c) => c.tag === tag)!.id;
const PAIRS = [['DEU', 'CZE'], ['DEU', 'AUT'], ['FR1', 'BEL'], ['POL', 'CZE'], ['ESP', 'PRT'], ['ITA', 'AUT']];
it('Halten', () => {
  const n = Number(process.env.SEEDS ?? 8), out: string[] = [];
  let sum = 0, lost = 0, bad = 0, all = 0;
  for (const [me, foe] of PAIRS) {
    const l: number[] = []; let cap = 0;
    for (let seed = 1; seed <= n; seed++) {
      const s = createGame(scn, seed), p = byTag(s, me), f = byTag(s, foe);
      s.player = p;
      for (let k = 0; k < 6; k++) applyCommand(s, p, { t: 'recruit' });
      applyCommand(s, f, { t: 'declareWar', target: p });
      const c0 = s.stats[p].cells, home = s.countries[p].capital;
      for (let d = 0; d < 365; d++) tick(s);
      l.push(s.stats[p].cells / c0); if (s.owner[home] !== p) cap++;
    }
    sum += l.reduce((a, b) => a + b); all += n; lost += cap; bad += l.filter((x) => x < 0.9).length;
    out.push(`${me} gegen ${foe}: Gebiet ${l.map((x) => x.toFixed(2)).join(' ')} Hauptstadt weg ${cap}`);
  }
  fs.writeFileSync('play-hold.txt', out.join('\n') + `\nMittel ${(sum / all).toFixed(3)}, unter 90 %: ${bad} von ${all}, Hauptstadt weg: ${lost}`);
  expect(all).toBeGreaterThan(0);
}, 3e6);
