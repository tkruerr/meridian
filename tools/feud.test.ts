// Widersacher über viele Jahre: Wie oft wird ein starkes, friedliches Land überhaupt herausgefordert, und was wird daraus (nicht Teil der normalen Tests)?
// TAGS, SEED, YEARS, OUT; npx vitest run --mode balance tools/feud.test.ts. Schreibt play-feud-OUT.txt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AREAS, applyCommand, createGame, enemiesOf, power, tick } from '../src/sim';
const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
it('Widersacher', () => {
  const o: string[] = [];
  for (const tag of (process.env.TAGS ?? 'BRA,DEU,US1,EGY').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 4)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), row: string[] = [];
    for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
    let war = 0;
    for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 14) && s.countries[p].alive; d++) {
      tick(s);
      if (enemiesOf(s, p).length) war++;
      for (const e of s.events) if (e.type === 'giant') row.push(`T${s.day} BUND ${e.how}${e.foe !== undefined ? ' ' + s.countries[e.foe].tag : ''} ${e.n ?? ''} ${s.giant ? s.giant.foes.map((c) => s.countries[c].tag).join('+') + ' ' + (s.giant.foes.reduce((n, c) => n + power(s, c), 0) / power(s, p)).toFixed(2) : ''}`); else if (e.type === 'feud') row.push(`T${s.day} ${e.how} ${s.countries[e.foe].tag} ${(power(s, e.foe) / power(s, p)).toFixed(2)}${e.by !== undefined ? ' ' + s.countries[e.by].tag : ''}`);
        else if (e.type === 'war' && (e.a === p || e.b === p)) row.push(`T${s.day} KRIEG ${s.countries[e.a].tag}→${s.countries[e.b].tag}`);
        else if (e.type === 'peace' && (e.a === p || e.b === p)) row.push(`T${s.day} Friede F${s.stats[p].cells}`);
    }
    const nb = s.stats[p].neighbors.map((n) => `${s.countries[n].tag} ${(power(s, n) / power(s, p)).toFixed(2)}`).join(' ');
    o.push(`${tag} Kriegstage ${war} F${s.stats[p].cells} Nachbarn: ${nb}\n   ${row.join(', ')}`);
  }
  fs.writeFileSync(`play-feud-${process.env.OUT ?? 'x'}.txt`, o.join('\n')); expect(o.length).toBeGreaterThan(0);
}, 3e6);
