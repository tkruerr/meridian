// Misst, was ein Mitstreiter im Krieg bringt: gleicher Angriff mit und ohne, zwei Jahre lang. Ausgabe: play-mate-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, mateList, mateCost, tick } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Mitstreiter', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const [me, vs] of [['DEU', 'POL'], ['POL', 'UKR'], ['TUR', 'SYR'], ['BRA', 'ARG'], ['IND', 'PAK'], ['ROU', 'HUN'], ['IRN', 'IRQ'], ['GRC', 'BGR'], ['EGY', 'SDN'], ['THA', 'MMR']]) for (const seed of (process.env.SEEDS ?? '3,5').split(',').map(Number)) for (const mate of [false, true]) {
    const s = createGame(scn, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(me)), foe = id(vs), T = (x: number) => s.countries[x]?.tag;
    s.countries[p].treasury = 200;
    for (const area of ['eco', 'science', 'home', 'army'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
    applyCommand(s, p, { t: 'scheme', foe });
    applyCommand(s, p, { t: 'prep', id: 'scout' });
    for (let d = 0; d < 25; d++) tick(s);
    const l = mateList(s), c = l[0];
    const names = l.map((x) => `${T(x)} ${mateCost(s, x, 'gold').toFixed(0)}/${mateCost(s, x, 'promise').toFixed(0)}`).join(', ');
    if (mate && c !== undefined) applyCommand(s, p, { t: 'mate', act: 'ask', target: c, deal: 'promise' });
    const a = s.stats[p].cells, f = s.stats[foe].cells, ok = applyCommand(s, p, { t: 'declareWar', target: foe });
    let end = 0, due = '';
    for (let d = 0; d < 730; d++) {
      const ids = s.armies.filter((x) => x.owner === p && !x.auto).map((x) => x.id);
      if (ids.length) applyCommand(s, p, { t: 'auto', ids, on: true });
      tick(s);
      if (s.mate?.due && !due) due = `fällig ${s.mate.due.gold.toFixed(0)}`;
      if (!end && !atWar(s, p, foe)) end = d;
      if (!s.countries[p].alive) break;
    }
    out.push(`${me}-${vs} ${mate ? 'mit ' + (T(c) ?? '-') : 'ohne'} | bereit: ${names} | Krieg ${ok} | ${a} zu ${s.stats[p].cells} | Gegner ${f} zu ${s.stats[foe].cells} | Ende ${end || '-'} | Kasse ${s.countries[p].treasury.toFixed(0)} ${due}`);
  }
  fs.writeFileSync(`play-mate-${process.env.SEEDS ?? 'alle'}.txt`, out.join('\n'));
}, 1800000);
