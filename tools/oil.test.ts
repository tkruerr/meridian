// Wer verkauft in späten Jahren noch Rohstoffe, und wer leidet Mangel? (nicht Teil der normalen Tests)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, surplus, tick } from '../src/sim';
it('Rohstoffmarkt', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  const s = createGame(scn, Number(process.env.SEED ?? 1));
  for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 10); d++) {
    tick(s);
    if (d % 730) continue;
    const al = s.countries.filter((c) => c.alive), big = al.slice().sort((a, b) => s.stats[b.id].income - s.stats[a.id].income).slice(0, 30);
    out.push(`J${d / 365} ` + ['Nahrung', 'Öl', 'Eisen'].map((n, r) => `${n}: Verkäufer ${al.filter((c) => surplus(s, c.id, r) >= 1).length} (${al.reduce((v, c) => v + Math.max(0, surplus(s, c.id, r)), 0)} frei), Mangel ${al.filter((c) => surplus(s, c.id, r) < 0).length}, davon Top 30 ${big.filter((c) => surplus(s, c.id, r) < 0).length}, ohne eigenes Vorkommen ${al.filter((c) => surplus(s, c.id, r) < 0 && !s.deposits!.some(([x, i]) => x === r && s.owner[i] === c.id)).length}`).join(' | ') + ` | Panzer ${s.armies.filter((a) => a.kind === 'tank').length} Schiffe ${s.armies.filter((a) => a.kind === 'fleet').length} Flug ${al.reduce((v, c) => v + (c.air ?? 0), 0)}`);
  }
  fs.writeFileSync(process.env.OUT ?? 'play-oil.txt', out.join('\n') + '\n');
}, 600000);
