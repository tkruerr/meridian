// Spätes Spiel eines Großreichs: Koalitionen und Weltordnung über Jahre. Aufruf: TAG=DEU PATHS=war,pact,gold SEED=7 YEARS=8 SKILL=0
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, finaleOpen, finaleProgress, finaleTwist, finaleBlock, incomeShare, ranking, tick, type DeputyArea, type FinalePath } from '../src/sim';
import { giant } from '../tests/giant';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Weltordnung', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], tag = process.env.TAG ?? 'DEU';
  for (const path of (process.env.PATHS ?? 'war,pact,gold,later').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 7)), p = giant(s, tag, Number(process.env.SIZE ?? 1500));
    s.settings.aiSkill = Number(process.env.SKILL ?? 1) as 0;
    for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    out.push(`== ${path} Felder ${s.stats[p].cells} Rang ${ranking(s).findIndex((x) => x.id === p) + 1} Anteil ${(100 * incomeShare(s)).toFixed(1)}`);
    for (let d = 0; d <= 365 * Number(process.env.YEARS ?? 8) && s.countries[p].alive; d++) {
      const war = enemiesOf(s, p).length;
      if (d % 5 === 0 && war) { const free = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id); if (free.length) applyCommand(s, p, { t: 'auto', ids: free, on: true }); }
      if (finaleOpen(s)) applyCommand(s, p, { t: 'finale', act: path as FinalePath | 'later' }) || applyCommand(s, p, { t: 'finale', act: 'later' });
      if (finaleTwist(s)) applyCommand(s, p, { t: 'finale', act: 'pay' }) || applyCommand(s, p, { t: 'finale', act: 'refuse' });
      if (!finaleBlock(s) && s.countries[p].treasury > 45 * s.stats[p].income) applyCommand(s, p, { t: 'finale', act: 'push' });
      if (d % 180 === 0) { const q = finaleProgress(s); out.push(`T${s.day} F${s.stats[p].cells} Heer ${Math.round(s.stats[p].armyStrength / 1000)} Bed ${Math.round(s.countries[p].threat)} Stab ${Math.round(s.countries[p].stab ?? 0)} Gold ${Math.round(s.countries[p].treasury)} E${s.stats[p].income.toFixed(1)} ${(100 * incomeShare(s)).toFixed(1)}% Feinde ${enemiesOf(s, p).map((x) => s.countries[x].tag)} ${q ? `${q.path} ${q.have.toFixed(3)}/${q.goal.toFixed(3)} h${q.hold}` : ''}`); }
      tick(s);
      for (const e of s.events) if (e.type === 'finale' || e.type === 'coal' || (e.type === 'plot' && e.what !== 'join') || (e.type === 'coalition' && e.against === p) || (e.type === 'revolt' && e.from === p)) out.push(`  T${s.day} ${JSON.stringify(e)}${e.type === 'plot' ? s.plot?.kind : ''} ${'country' in e ? s.countries[e.country].tag : ''}`);
    }
    out.push(`Ende lebt ${s.countries[p].alive} F${s.stats[p].cells} Zeitalter ${s.orders ?? '-'}`);
  }
  fs.writeFileSync(`play-finale-${tag}${process.env.SEED ?? ''}${process.env.PATHS ?? ''}.txt`, out.join('\n') + '\n');
}, 3_600_000);
