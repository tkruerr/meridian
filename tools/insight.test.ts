// Wie oft gelingen Geistesblitze? YEARS=4 npx vitest run --mode balance tools/insight.test.ts → insight.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { INSIGHTS, createGame, tick } from '../src/sim';

it('Geistesblitze', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1), out: string[] = [];
  const line = () => { const l = s.countries.filter((c) => c.alive); out.push(`Tag ${s.day}: Techs ${(l.reduce((n, c) => n + (c.techs?.length ?? 0), 0) / l.length).toFixed(1)} | ` + Object.keys(INSIGHTS).map((id) => `${id} ${Math.round((100 * l.filter((c) => c.insights?.includes(id)).length) / l.length)}`).join(', ')); };
  for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 4); d++) { tick(s); if (d === 1 || d % 365 === 0) line(); }
  fs.writeFileSync('insight.txt', out.join('\n') + '\n');
}, 600000);
