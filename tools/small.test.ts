// Kleine Länder (nicht Teil der normalen Tests): Können sie sich eine Armee leisten?
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, ARMY_SIZE, UPKEEP_PER_1000_PER_DAY } from '../src/sim';

it('Kleine Länder', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const s = createGame(scn, 4);
  const rows = s.countries.filter((c) => c.alive).map((c) => {
    const st = s.stats[c.id];
    const size = Math.min(ARMY_SIZE, st.manpowerCap);
    const up = (size / 1000) * UPKEEP_PER_1000_PER_DAY * c.costFactor;
    return { tag: c.tag, cells: st.cells, inc: st.income, up, ratio: up / Math.max(1e-6, st.income), gold: c.treasury };
  }).sort((a, b) => b.ratio - a.ratio);
  const bad = rows.filter((r) => r.ratio > 0.8).length;
  const out = [`Länder: ${rows.length}, eine Armee kostet >80 % des Einkommens: ${bad}`, ...rows.map((r) => `${r.tag} Zellen ${r.cells} Einkommen ${r.inc.toFixed(3)} Unterhalt 1 Armee ${r.up.toFixed(3)} (${(r.ratio * 100).toFixed(0)} %) Gold ${r.gold.toFixed(1)}`)];
  fs.writeFileSync('small-report.txt', out.join('\n') + '\n');
});
