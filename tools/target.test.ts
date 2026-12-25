// Lohnt sich der vorgeschlagene Gegner? Vergleich der alten Regel (schwächster Nachbar) mit bestTarget. (nicht Teil der normalen Tests)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { allied, applyCommand, atWar, canDeclareWar, createGame, enemiesOf, tick, type GameState } from '../src/sim';
import { bestTarget } from '../src/ui/advice';

const old = (s: GameState, p: number): number => {
  const v = (c: number) => s.stats[c].armyStrength * s.countries[c].tech + s.countries[c].manpower * 0.3;
  return s.stats[p].neighbors.filter((n) => s.countries[n].alive && v(n) < 0.8 * v(p) && canDeclareWar(s, p, n) && !allied(s, p, n)).sort((a, b) => s.stats[a].armyStrength + s.countries[a].manpower * 0.3 - s.stats[b].armyStrength - s.countries[b].manpower * 0.3)[0] ?? -1;
};
it('Vorgeschlagene Gegner', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const me of ['DEU', 'ITA', 'POL', 'TUR', 'ESP', 'EGY', 'BRA', 'IND', 'ROU', 'SWE', 'VNM', 'ARG', 'KA1', 'UKR', 'RUS', 'MEX']) for (const way of ['alt', 'neu', 'neu+']) {
    const s = createGame(scn, 1), p = (s.player = s.countries.findIndex((c) => c.tag === me));
    if (p < 0) continue;
    for (let d = 0; d < 10; d++) tick(s);
    const b = bestTarget(s, p), c = way === 'alt' ? old(s, p) : b?.c ?? -1;
    if (c < 0) { out.push(`${me} ${way}: kein Vorschlag`); continue; }
    applyCommand(s, p, { t: 'standing', mode: 'attack' });
    if (way === 'neu+') applyCommand(s, p, { t: 'muster', on: true });
    const a0 = s.stats[p].cells, i0 = s.stats[p].income, ci = s.stats[c].income;
    applyCommand(s, p, { t: 'declareWar', target: c });
    const foes = enemiesOf(s, p).length;
    let end = 250;
    for (let d = 0; d < 250; d++) { tick(s); if (!atWar(s, p, c)) { end = d; break; } }
    out.push(`${me} ${way}: gegen ${s.countries[c].tag} (Einkommen ${ci.toFixed(2)}${way !== 'alt' ? `, Chance ${b!.odds.toFixed(1)}` : ''}), Gegner ${foes}, Felder ${a0}→${s.stats[p].cells}, Einkommen ${i0.toFixed(2)}→${s.stats[p].income.toFixed(2)}, ${s.countries[c].alive ? 'lebt' : 'besiegt'}, Ende ${end}`);
  }
  fs.writeFileSync('play-target.txt', out.join('\n') + '\n');
}, 900000);
