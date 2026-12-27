// KI-Angriffslust (nicht Teil der normalen Tests): Kriege in 3 Jahren je Stufe.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
it('Angriffslust', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const out: string[] = [];
  for (const g of [0.5, 1, 1.6]) {
    const s = createGame(scn, 5, { aiAggression: g });
    let wars = 0;
    for (let d = 0; d < 365 * 3; d++) { tick(s); wars += s.events.filter((e) => e.type === 'war').length; }
    out.push(`${g}: Kriegserklärungen ${wars}, Länder übrig ${s.countries.filter((c) => c.alive).length}`);
  }
  fs.writeFileSync('aggr-report.txt', out.join('\n') + '\n');
}, 600000);
