// Bleibt Gold liegen? Kasse in Tagen Einkommen, wenn die Minister alles machen (nicht Teil der normalen Tests).
// npx vitest run --mode balance tools/purse.test.ts, TAGS=DEU,BRA YEARS=12. Schreibt play-purse.txt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, ranking, tick, type DeputyArea } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Kasse', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), o: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,BRA,POL,KEN,MEX,IDN,SWE,EGY').split(',')) {
    const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), row: string[] = [];
    for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    const Y = Number(process.env.YEARS ?? 12);
    for (let d = 1; d <= 365 * Y && s.countries[p].alive; d++) {
      tick(s);
      if (d % 365 === 0) { const x = s.stats[p], k = s.countries[p]; row.push(`J${d / 365} ${Math.round(k.treasury)}G=${Math.round(k.treasury / Math.max(0.05, x.income))}T +${(x.income - x.upkeep).toFixed(1)} E${x.income.toFixed(1)} R${ranking(s).findIndex((c) => c.id === p) + 1} W${k.wonders?.length ?? 0}P${k.projects?.length ?? 0}T${k.techs?.length ?? 0}${enemiesOf(s, p).length ? ' Krieg' : ''}`); }
    }
    o.push(`${tag}\n  ${row.join('\n  ')}`);
  }
  // Zum Vergleich die Bots der letzten Partie
  fs.writeFileSync(process.env.OUT ?? 'play-purse.txt', o.join('\n')); expect(o.length).toBeGreaterThan(0);
}, 3e6);
