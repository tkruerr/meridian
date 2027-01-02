// Geld anlegen: Die Liste rechnet richtig, ist nach Rückzahlung geordnet und nennt nur, was wirklich geht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, stakes, stepGold, tick } from '../src/sim';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag: string) {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  for (let i = 0; i < 40; i++) tick(s);
  return { s, p };
}
it.each(['BRA', 'DEU', 'KEN'])('Fabrik, Hafen und Ausbau bringen in %s etwa das, was dasteht', (tag) => {
  const { s, p } = start(tag);
  s.countries[p].treasury = 1e5; updateStats(s);
  for (const x of stakes(s, p).filter((q) => q.id === 'build')) {
    const was = s.stats[p].income, city = s.cities![(x.cmd as { city: number }).city], b = x.what as 'factory';
    expect(stepGold(s, p, (x.cmd as { city: number }).city, b)).toBeCloseTo(x.gain, 9); // im Stadtfenster steht dieselbe Zahl
    city.b[b] = (city.b[b] ?? 0) + 1; updateStats(s);
    expect((s.stats[p].income - was) / x.gain).toBeGreaterThan(0.8);
    expect((s.stats[p].income - was) / x.gain).toBeLessThan(1.25);
    city.b[b]!--; updateStats(s);
  }
  const inv = stakes(s, p).find((q) => q.id === 'invest')!, was = s.stats[p].income;
  applyCommand(s, p, { t: 'invest' }); updateStats(s);
  expect((s.stats[p].income - was) / inv.gain).toBeGreaterThan(0.8);
  expect((s.stats[p].income - was) / inv.gain).toBeLessThan(1.25);
});
it('Das Schnellste steht oben, und jeder Vorschlag lässt sich mit genug Gold ausführen', () => {
  const { s, p } = start('BRA');
  s.countries[p].treasury = 1e5;
  const list = stakes(s, p);
  expect(list.length).toBeGreaterThan(2);
  expect(list.every((x, i) => !i || list[i - 1].back <= x.back)).toBe(true);
  for (const x of list) { const copy = structuredClone(s); expect(x.wait).toBe(0); expect(applyCommand(copy, p, x.cmd)).toBe(true); }
  s.countries[p].treasury = 0;
  expect(stakes(s, p).every((x) => x.wait > 0)).toBe(true);
});
it('Kaserne und Universität bringen kein Gold', () => {
  const { s, p } = start('DEU'), city = s.cities!.findIndex((x) => s.owner[x.cell] === p);
  expect(stepGold(s, p, city, 'barracks')).toBe(0); expect(stepGold(s, p, city, 'university')).toBe(0);
});
it('Sind alle Baustellen belegt, kommt die Fabrik mit einem Klick auf die Bauliste', () => {
  const { s, p } = start('BRA');
  s.countries[p].treasury = 1e5;
  s.cities!.forEach((x, i) => { if (s.owner[x.cell] === p) applyCommand(s, p, { t: 'city', city: i, b: 'barracks' }); });
  const x = stakes(s, p).find((q) => q.what === 'factory')!;
  expect(x.later).toBe(true);
  expect(x.cmd.t).toBe('plan');
  expect(applyCommand(s, p, x.cmd)).toBe(true);
  expect(s.works).toEqual([{ city: (x.cmd as { city: number }).city, b: 'factory' }]);
  expect((stakes(s, p).find((q) => q.what === 'factory')!.cmd as { city: number }).city).not.toBe(s.works![0].city); // als Nächstes eine andere Stadt
});
