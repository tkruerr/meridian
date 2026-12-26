// Rohstofflage der Welt und eines siegreichen Großreichs über die Jahre (nicht Teil der normalen Tests)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buyRemedy, createGame, mineRemedy, surplus, tick, citiesOf } from '../src/sim';
import { updateStats } from '../src/sim/state';

const YEARS = Number(process.env.YEARS ?? 6);
const NAMES = ['Nahrung', 'Öl', 'Eisen'];
it('Rohstofflage', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  out.push('Vorkommen ' + [0, 1, 2, 3].map((r) => scn.deposits!.filter((d) => d[0] === r).length).join('/'));
  for (const [tag, eat] of (process.env.WHO ?? 'DEU+0,DEU+12').split(',').map((x) => x.split('+')).map(([t, n]) => [t, Number(n)] as const)) {
    const s = createGame(scn, 3, { aiAggression: 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    const lack = [0, 0, 0], unfix = [0, 0, 0];
    for (let d = 0; d < 365 * YEARS; d++) {
      if (!s.countries[p].alive) { out.push('ausgeschieden ' + d); break; }
      // Jedes Jahr fallen zwei bis drei Nachbarn an den Spieler
      if (d % 100 === 50 && d / 100 < eat) {
        const t = s.countries.filter((c) => c.alive && c.id !== p && s.stats[p].neighbors.includes(c.id)).sort((a, b) => s.stats[b.id].cells - s.stats[a.id].cells)[0];
        if (t) { for (const i of s.landCells) if (s.owner[i] === t.id) s.owner[i] = p; updateStats(s); }
      }
      for (const a of ['eco', 'science', 'home', 'army', 'abroad'] as const) if (d === 5) applyCommand(s, p, { t: 'deputy', area: a, on: true } as never);
      tick(s);
      if (d % 5 === 0) for (const r of [0, 1, 2]) if (s.countries[p].alive && surplus(s, p, r) < 0) { lack[r]++; if (!buyRemedy(s, p) && !mineRemedy(s, p)) unfix[r]++; }
      if (d % 730 === 729 || d === 200) {
        const st = s.stats[p], w = NAMES.map((n, r) => `${n} ${s.countries.reduce((v, c) => v + (c.alive ? s.stats[c.id].sup?.[r] ?? 0 : 0), 0).toFixed(0)}/${s.countries.reduce((v, c) => v + (c.alive ? s.stats[c.id].dem?.[r] ?? 0 : 0), 0)}`);
        const fac = citiesOf(s, p).reduce((v, i) => v + (s.cities![i].b.factory ?? 0), 0);
        out.push(`${tag}+${eat} J${Math.round(d / 365)}: Städte ${st.cityCount} Fabrikstufen ${fac} schwer ${JSON.stringify(st.kinds)} | ich ${NAMES.map((n, r) => `${n} ${st.sup![r]}/${st.dem![r]}`).join(' ')} | Welt ${w.join(' ')} | short-KI Eisen ${s.countries.filter((c) => c.alive && c.id !== p && surplus(s, c.id, 2) < 0).length}/${s.countries.filter((c) => c.alive).length} | Einkommen ${st.income.toFixed(1)}/${st.upkeep.toFixed(1)}`);
      }
    }
    out.push(`  Mangel % der Zeit ${lack.map((x) => Math.round(x / 0.73 / YEARS)).join('/')}, davon ohne Ausweg ${unfix.map((x) => Math.round(x / 0.73 / YEARS)).join('/')}`);
  }
  fs.writeFileSync(process.env.OUT ?? 'play-iron.txt', out.join('\n') + '\n');
}, 1900000);
