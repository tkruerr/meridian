// Fingerabdruck der Simulation (nicht Teil der normalen Tests): prüft, dass Optimierungen das Ergebnis nicht ändern.
// npx vitest run --mode balance tools/fingerprint.test.ts  → schreibt fingerprint.txt
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Fingerabdruck', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const lines: string[] = [];
  for (const seed of [5, 11]) {
    const s = createGame(scn, seed, { aiSkill: seed === 5 ? 1 : 2 }); s.player = 61;
    for (let d = 1; d <= 900; d++) {
      tick(s);
      if (d % 300 === 0) {
        const h = createHash('sha1');
        h.update(Buffer.from(s.owner.buffer));
        h.update(JSON.stringify(s.armies.map((a) => [a.id, a.cell, a.next, Math.round(a.strength)])));
        h.update(JSON.stringify(s.wars) + JSON.stringify(s.alliances) + s.rng);
        h.update(JSON.stringify(s.stats.map((x) => [x.labelX, x.labelY, x.labelW, x.samples, x.neighbors])));
        lines.push(`seed ${seed} Tag ${d}: ${h.digest('hex').slice(0, 12)} Armeen ${s.armies.length}`);
      }
    }
  }
  fs.writeFileSync('fingerprint.txt', lines.join('\n') + '\n');
}, 600000);
