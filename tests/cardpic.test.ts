import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, expect, test, vi } from 'vitest';

type Art = typeof import('../src/ui/art');
let hasDeal: (id: string) => boolean, art: Art, DRILL_IDS: readonly string[];
beforeAll(async () => {
  vi.stubGlobal('document', { documentElement: { style: { setProperty() {} }, lang: '' } });
  ({ hasDeal } = await import('../src/ui/dealart')); art = await import('../src/ui/art'); ({ DRILL_IDS } = await import('../src/ui/practice'));
});

const files = ['src/main.ts', ...readdirSync('src/ui').filter((f) => f.endsWith('.ts')).map((f) => 'src/ui/' + f)].map((f) => readFileSync(f, 'utf8'));
test('Bilder auf Karten: Jede genannte Zeichnung gibt es', () => {
  const ids = files.flatMap((f) => [...f.matchAll(/topicHtml\((?:[^(),]|\([^)]*\))+, ([^;}]*?)\)[}`]/g)].flatMap((m) => [...m[1].matchAll(/'([a-zA-Z]+:[a-zA-Z_0-9]+)'/g)].map((x) => x[1])));
  expect(ids.length).toBeGreaterThan(25); expect(ids.filter((id) => !id.startsWith('film:')).filter((id) => (id.startsWith('play:') ? !DRILL_IDS.includes(id.slice(5)) : !hasDeal(id)))).toEqual([]);
  const made = ['hearts:protest', 'hearts:vote', 'squeeze:hit', 'squeeze:leak', 'proxy:foe', 'proxy:us', 'yoke:ask', 'yoke:doubt', 'yoke:found', 'warbond:again', 'call:ally_yes', 'ask:peace', 'dare:last',
    ...['eco', 'war', 'dip'].map((k) => 'cabinet:' + k), ...['land', 'weak', 'brain', 'arms', 'vassal', 'invite', 'asylum', 'flood', 'sale', 'games'].map((k) => 'chance:' + k), ...['crisis', 'plague', 'boom', 'oilshock', 'drought', 'breakthrough', 'pirates'].map((k) => 'answer:' + k)];
  expect(made.filter((id) => !hasDeal(id))).toEqual([]);
});
test('Bilder auf Karten: Die Zeichnung geht vor, sobald das Spiel läuft', () => {
  const { drawFresh, topicHtml } = art; drawFresh((name, id, foe) => `${name}|${id}|${foe}`); expect(topicHtml('fall', 'fall:ask', 3)).toBe('split|fall:ask|3'); drawFresh(null);
});
