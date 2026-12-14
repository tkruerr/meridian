// KI-Ressourcen (nicht Teil der normalen Tests): Wie viel Gold und Rekruten horten große Länder?
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

it('Horten', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')));
  const s = createGame(scn, 4);
  const out: string[] = [];
  for (let d = 1; d <= 365 * 5; d++) {
    tick(s);
    if (d % 365 === 0) {
      for (const t of ['CH1', 'US1', 'IND', 'RUS', 'DEU', 'BRA']) {
        const i = s.countries.findIndex((c) => c.tag === t); const c = s.countries[i], st = s.stats[i];
        out.push(`J${d / 365} ${t}: lebt ${c.alive} Armeen ${st.armies} (${Math.round(st.armyStrength / 1000)}k) Rekruten ${Math.round(c.manpower / 1000)}k/${Math.round(st.manpowerCap / 1000)}k Gold ${Math.round(c.treasury)} netto ${(st.income - st.upkeep).toFixed(2)} Zellen ${st.cells}`);
      }
    }
  }
  fs.writeFileSync('hoard-report.txt', out.join('\n') + '\n');
}, 600000);
