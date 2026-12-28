// Geistesblitze zum Greifen nah: Jeder Vorschlag geht wirklich, spart Zeit und verschwindet, wenn er erledigt ist.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, hasInsight, sparkCounsel, sparks, tick } from '../src/sim';
import { deWorld, enWorld } from '../src/ui/i18n-world';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag: string) {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  for (let i = 0; i < 6; i++) tick(s);
  return { s, p, k: s.countries[p] };
}
it.each(['BRA', 'DEU', 'KEN', 'MLT'])('Jeder Vorschlag für %s lässt sich ausführen', (tag) => {
  const { s } = start(tag), n = sparks(s, 9).length;
  expect(n).toBeGreaterThan(1);
  expect(sparks(s).length).toBeLessThanOrEqual(3);
  for (let i = 0; i < n; i++) {
    const { s: q, p, k } = start(tag);
    k.treasury = 1e5;
    const x = sparks(q, 9)[i];
    if (!x) continue;
    expect(x.days).toBeGreaterThan(0);
    expect(applyCommand(q, p, x.cmd), x.id).toBe(true);
  }
});
it('Ein Bau in Arbeit wird nicht noch einmal genannt, und der Blitz kommt', () => {
  const { s, p, k } = start('BRA');
  k.treasury = 1e5;
  const x = sparks(s, 9).find((q) => q.id === 'education')!;
  expect(x.need).toBe(1);
  applyCommand(s, p, x.cmd);
  expect(sparks(s, 9).some((q) => q.id === 'education')).toBe(false);
  for (let i = 0; i < 140; i++) tick(s);
  expect(hasInsight(s, p, 'education') || k.techs?.includes('education')).toBe(true);
});
it('Kurz vor dem Ende der Forschung lohnt sich der Geistesblitz nicht mehr', () => {
  const { s, p, k } = start('BRA');
  applyCommand(s, p, { t: 'research', id: 'education' });
  k.research!.left = 1;
  expect(sparks(s, 9).some((q) => q.id === 'education')).toBe(false);
});
it('Der Forschungsminister baut dafür, wenn die Zeit den Preis wert ist', () => {
  const { s, p, k } = start('BRA');
  k.treasury = 1e4;
  expect(sparkCounsel(s)).not.toBeNull();
  applyCommand(s, p, { t: 'deputy', area: 'science', on: true });
  const jobs = () => s.cities!.filter((x) => s.owner[x.cell] === p && x.job).length, was = jobs();
  for (let i = 0; i < 25; i++) tick(s);
  expect(jobs()).toBeGreaterThan(was);
});
it('Texte in beiden Sprachen', () => {
  for (const l of [deWorld, enWorld] as Record<string, string>[]) for (const x of ['spk', 'spk_save', 'spk_need', 'spk_plan', 'spk_pact', 'spk_tax', 'spk_budget', 'spk_invest', 'dp_work_spark']) expect(l[x], x).toBeTruthy();
});
