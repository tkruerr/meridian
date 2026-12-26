// Der nächste Schritt zu einem Ziel: ausführbar, wirksam, und mit Wartezeit, wenn nur das Gold fehlt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AMBITIONS, alliesOf, ambitionStride, applyCommand, createGame, relation, strideFor, tick } from '../src/sim';
import { MISSIONS } from '../src/sim/missions';
import { initI18n, setLang, t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string) => { const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); return { s, p }; };

it('Jeder Schritt lässt sich sofort ausführen, wenn keine Wartezeit dabei steht, und hat einen Text', () => {
  initI18n();
  const seen = new Set<string>();
  for (const tag of ['DEU', 'GRC', 'EGY', 'MEX', 'IND']) for (const gold of [5000, 0]) {
    const { s, p } = start(tag);
    s.countries[p].treasury = gold;
    for (const id of new Set([...AMBITIONS, ...MISSIONS].map((x) => x.id))) {
      const x = strideFor(s, id);
      if (!x) continue;
      seen.add(x.act);
      for (const l of ['de', 'en'] as const) { setLang(l); expect(t('zs_' + x.act)).not.toBe('zs_' + x.act); }
      expect(x.days).toBeGreaterThanOrEqual(0);
      if (gold) expect(x.days).toBe(0);
      if (x.days || !x.cmds.length) continue;
      const c = structuredClone(s);
      expect(x.cmds.every((cmd) => applyCommand(c, p, cmd)), `${tag} ${id} ${JSON.stringify(x.cmds)}`).toBe(true);
    }
  }
  setLang('de');
  expect(seen.size).toBeGreaterThan(8);
});
it('Schritt für Schritt wird aus dem Ziel „Bund der Freunde“ ein Erfolg', () => {
  const { s, p } = start('TUR');
  s.countries[p].treasury = 3000;
  s.ambitionOffer = ['league'];
  expect(applyCommand(s, p, { t: 'ambition', id: 'league' })).toBe(true);
  for (let d = 0; d < 900 && s.ambition; d++) { const x = d % 5 ? null : ambitionStride(s); if (x && !x.days) x.cmds.forEach((cmd) => applyCommand(s, p, cmd)); tick(s); }
  expect(s.countries[p].perks).toContain('league');
  expect(alliesOf(s, p).filter((a) => relation(s, p, a) >= 35).length).toBeGreaterThanOrEqual(2);
}, 60000);
