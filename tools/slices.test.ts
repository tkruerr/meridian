// Längste Rechenstücke eines Spieltags (nicht Teil der normalen Tests): Zwischen zwei Stücken darf die Oberfläche zeichnen, ein langes Stück ruckelt also.
// Aufruf: TAG=FR1 YEARS=8 npx vitest run --mode balance tools/slices.test.ts; Ausgabe: play-slices.txt
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AREAS, applyCommand, createGame, tick } from '../src/sim';
import { tickParts } from '../src/sim/tick';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
it('Stücke', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), Number(process.env.SEED ?? 4)), p = (s.player = s.countries.findIndex((c) => c.tag === (process.env.TAG ?? 'DEU'))), o: string[] = [];
  for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
  for (let d = 0; d < 365 * Number(process.env.YEARS ?? 8); d++) tick(s);
  const rows = new Map<number, { sum: number; max: number; day: number; big: number }>(), days: number[] = [];
  for (let d = 0; d < 240; d++) {
    let i = 0, all = 0; const it = tickParts(s);
    for (;;) {
      const t = performance.now(), r = it.next(), ms = performance.now() - t, x = rows.get(i) ?? { sum: 0, max: 0, day: 0, big: 0 };
      x.sum += ms; all += ms; if (ms > x.max) { x.max = ms; x.day = s.day; } if (ms > 8) x.big++;
      rows.set(i++, x); if (r.done) break;
    }
    days.push(all);
  }
  days.sort((a, b) => a - b);
  o.push(`Tag im Schnitt ${(days.reduce((a, b) => a + b) / days.length).toFixed(1)} ms, 95 % unter ${days[Math.floor(days.length * 0.95)].toFixed(1)}, längster ${days[days.length - 1].toFixed(1)}`);
  for (const [i, x] of [...rows].sort((a, b) => b[1].max - a[1].max).slice(0, 14)) o.push(`Stück ${i}: längstes ${x.max.toFixed(1)} ms (Tag ${x.day}), Schnitt ${(x.sum / 240).toFixed(2)}, über 8 ms: ${x.big}`);
  for (const [i, x] of [...rows].sort((a, b) => b[1].sum - a[1].sum).slice(0, 10)) o.push(`Summe ${i}: ${(x.sum / 240).toFixed(2)} ms je Tag`);
  fs.writeFileSync('play-slices.txt', o.join('\n')); expect(rows.size).toBeGreaterThan(10);
}, 3e6);
