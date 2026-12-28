// Lage: Warnungen dürfen nicht hinter Vorschlägen verschwinden.
import { expect, it, describe } from 'vitest';
import { LINES, lineKey, groupLines, pickLines, richFirst, warFirst, unhushed, tidyPast, foldPast } from '../src/ui/lines';

const make = (s: string) => [...s].map((c, i) => ({ cls: c === 'b' ? 'bad' : c === 'g' ? 'good' : '', i }));
const show = (s: string, all = false) => { const r = pickLines(make(s), all); return { text: r.list.map((x) => (x.cls === 'bad' ? 'b' : x.cls || '-')[0]).join(''), rest: r.rest, ids: r.list.map((x) => x.i) }; };

it('Warnungen stehen oben, auch wenn sie zuletzt kommen', () => {
  expect(show('ggggggggbb')).toMatchObject({ text: 'bbggg', rest: 5 });
  expect(show('ggggggggbb').ids).toEqual([8, 9, 0, 1, 2]);
});
it('Bei vielen Warnungen bleiben zwei Vorschläge sichtbar', () => {
  expect(show('bbbbbbbb--ggg')).toMatchObject({ text: 'bbbbgg', rest: 7 });
  expect(show('bbbbbbbbb')).toMatchObject({ text: 'bbbbbb', rest: 3 });
});
it('Im Krieg bleibt ein Vorschlag, alle Warnungen behalten ihren Platz', () => {
  const r = pickLines(make('bb-gggg'), false, 1);
  expect([r.list.map((x) => x.i), r.rest]).toEqual([[0, 1, 2, 3], 3]);
  expect(pickLines(make('bbbbbbbgg'), false, 1).list.map((x) => x.i)).toEqual([0, 1, 2, 3, 4, 7]);
});
it('Kurze Listen bleiben ganz, aufgeklappt fehlt nichts', () => {
  expect(show('gb-g')).toMatchObject({ text: 'b-gg', rest: 0 });
  expect(show('gggg').rest).toBe(0);
  expect(show('b'.repeat(LINES + 1)).rest).toBe(0);
  expect(show('ggggg')).toMatchObject({ text: 'ggg', rest: 2 });
  expect(show('ggggggggbb', true)).toMatchObject({ text: 'bbgggggggg', rest: 5 });
});
it('Ausgeblendete Vorschläge kommen nach einem Jahr wieder, Warnungen bleiben immer', () => {
  const items = [{ cls: 'good', text: 'Genug Gold (161).' }, { cls: 'good', text: 'Ziel: Polen', k: 'target' }, { cls: 'bad', text: 'Ziel: Polen' }], hush = { [lineKey({ text: 'Genug Gold (99).' })]: 400, target: 400 };
  expect(unhushed(items, hush, 100).map((x) => x.cls)).toEqual(['bad']);
  expect(unhushed(items, hush, 400).length).toBe(3);
  expect(unhushed(items, undefined, 0).length).toBe(3);
});

describe('Chronik', () => {
  it('erzählt den Fall einer Stadt nur einmal', () => {
    const city = (day: number, key: string, n: number) => ({ day, key, keys: { city: `city:${n}` } });
    const list = [city(1, 'ev_cityTaken', 4), city(1, 'ev_cp_mercy', 4), city(1, 'ev_cityTaken', 5), city(9, 'ev_cityTaken', 6), { day: 9, key: 'ev_capital' }, city(12, 'ev_cityLost', 4)];
    expect(tidyPast(list).map((l) => l.key)).toEqual(['ev_cp_mercy', 'ev_cityTaken', 'ev_capital', 'ev_cityLost']);
  });
  it('Einladungen fehlen, Ausgang und ernste Ereignisse bleiben', () => {
    const list = ['ev_kck_start', 'ev_kck_draw', 'ev_ide_draw', 'ev_hse_open', 'ev_exile_start', 'ev_sq_start', 'ev_war'].map((key, day) => ({ day, key }));
    expect(tidyPast(list).map((l) => l.key)).toEqual(['ev_kck_draw', 'ev_exile_start', 'ev_sq_start', 'ev_war']);
  });
  it('Gleiche Zeilen eines Jahres stehen einmal da, mit Anzahl', () => {
    const at = (day: number, key: string) => ({ day, key });
    expect(foldPast([at(1, 'a'), at(50, 'a'), at(60, 'b'), at(300, 'a'), at(400, 'a')]).map((l) => [l.day, l.key, l.times])).toEqual([[1, 'a', 3], [60, 'b', 1], [400, 'a', 1]]);
  });
});
it('Ruhende Flotten stehen ganz unten und verdrängen nichts', () => {
  const r = pickLines([{ cls: 'idle', i: 0 }, { cls: 'good', i: 1 }, { cls: 'bad', i: 2 }, { cls: '', i: 3 }], false);
  expect(r.list.map((x) => x.i)).toEqual([2, 3, 1, 0]);
});
it('Bei voller Kasse steht zuerst, wofür sich das Gold lohnt', () => {
  const l = [{ k: 'target' }, { k: 'grow', fix: [] }, { k: 'spend_loan', fix: [] }, { k: 'grow' }];
  expect(richFirst(l, 900, 2).map((x) => l.indexOf(x))).toEqual([1, 2, 0, 3]);
  expect(richFirst(l, 100, 2)).toEqual(l);
});

it('im Krieg stehen Vorschläge zum Gegner und zum Heer vor Post und Forschung, im Frieden ändert sich nichts', () => {
  const l = [{ k: 'mail' }, { k: 'research' }, { k: 'pact', c: 7 }, { k: 'peace', c: 3 }, { k: 'arm' }];
  expect(warFirst(l, [3]).map((x) => x.k)).toEqual(['peace', 'arm', 'mail', 'research', 'pact']);
  expect(warFirst(l, [])).toEqual(l);
});

it('Aufgeklappt stehen viele Vorschläge nach Themen, Warnungen bleiben oben', () => {
  const x = (cls: string, o: object) => ({ cls, text: '', ...o });
  const few = [x('bad', {}), x('good', { k: 'grow' })];
  expect(groupLines(few)).toEqual([{ group: null, items: few }]);
  const list = [x('bad', { w: 'state' }), x('', {}), x('good', { k: 'grow' }), x('good', { k: 'study', w: 'research' }), x('good', { k: 'pact', c: 3 }), x('good', { k: 'arm', raise: 2 }), x('good', { w: 'missions' }), x('good', { k: 'spend_loan', c: 4 }), x('idle', { a: 1 })];
  const out = groupLines(list);
  expect(out.map((g) => [g.group, g.items.length])).toEqual([[null, 2], ['gold', 2], ['lab', 1], ['abroad', 1], ['army', 2], ['home', 1]]);
  expect(out.flatMap((g) => g.items)).toHaveLength(list.length);
});
