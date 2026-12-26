// Woran hängt das Wachstum? Minister führen das Land; je Jahr Einkommen, Ausbauten, Boni (nicht Teil der normalen Tests).
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, investCost, tick, type DeputyArea } from '../src/sim';
import { mods } from '../src/sim/mods';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Warum', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), o: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,POL,SWE,KEN').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 5)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), log = new Map<string, number>();
    for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    const base = () => { let v = 0; for (const i of s.landCells) if (s.owner[i] === p) v += s.cellIncome[i]; return v; };
    o.push(tag + ' Start ' + base().toFixed(2));
    let spent = 0, last = s.countries[p].treasury, war = 0;
    for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 10) && s.countries[p].alive; d++) {
      const n = s.deputy!.log.length; void n; tick(s); if (process.env.CALM) { s.wars = s.wars.filter((w) => w.a !== p && w.b !== p); for (const c of s.countries) if (c.plan?.target === p) delete c.plan; } if (enemiesOf(s, p).length) war++;
      for (const e of s.deputy!.log) if (e.day === s.day) log.set(e.act + (e.what ? ':' + e.what : ''), (log.get(e.act + (e.what ? ':' + e.what : '')) ?? 0) + 1);
      const k = s.countries[p]; if (k.treasury < last) spent += last - k.treasury; last = k.treasury;
      if (d % 730 === 0) { const x = s.stats[p], c = s.cities!.filter((q) => s.owner[q.cell] === p), sum = (b: string) => c.reduce((z, q) => z + ((q.b as Record<string, number>)[b] ?? 0), 0); o.push(`  J${d / 365} E${x.income.toFixed(2)} U${x.upkeep.toFixed(2)} Felder ${base().toFixed(2)} Boni ${mods(s, p).income.toFixed(2)} invest ${k.invested ?? 0} (${investCost(s, p).toFixed(0)}G) Städte ${c.length} fab ${sum('factory')} port ${sum('port')} uni ${sum('university')} kas ${sum('barracks')} fort ${sum('fort')} stab ${(k.stab ?? 0).toFixed(0)} krieg ${war} ausgegeben ${spent.toFixed(0)}`); }
    }
    if (!process.env.SHORT) o.push('  ' + [...log].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([a, b]) => `${a}×${b}`).join(' '));
  }
  fs.writeFileSync(process.env.OUT ?? 'play-why.txt', o.join('\n')); expect(1).toBe(1);
}, 3e6);
