import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { addRelation } from '../src/sim/diplomacy';
import { LAGE } from '../src/sim/dilemma-lage';
import { MORE_DILEMMAS } from '../src/sim/dilemma-more';
import { THIRDS } from '../src/sim/third';
import { deFilm, enFilm } from '../src/ui/i18n-film';
import { pulse, shiftOf, UPSHOTS, UPSHOT_ICON, upshotOf } from '../src/ui/upshot';

describe('Folgen einer Entscheidung', () => {
  it('jede Szene hat zwei Texte in beiden Sprachen', () => { for (const id of UPSHOTS) for (const l of [deFilm, enFilm] as Record<string, string>[]) for (const n of [1, 2]) expect(l[`ups_${id}${n}`], id + n).toBeTruthy(); });
  it('die stärkste Wirkung bestimmt das Bild', () => {
    expect(upshotOf('strike', 0, { gold: -20, stab: 8 }, false)).toBe('joy');
    expect(upshotOf('strike', 1, { gold: 5, stab: -10 }, false)).toBe('anger');
    expect(upshotOf('x', 0, { gold: -20 }, false)).toBe('spent');
    expect(upshotOf('x', 0, { rel: -20, men: 0.12 }, true)).toBe('cold');
    expect(upshotOf('x', 0, { rel: -20, men: 0.12 }, false)).toBe('recruits');
    expect(upshotOf('x', 0, { weary: -0.2 }, false)).toBe('calm');
    expect(upshotOf('x', 0, {}, false)).toBeNull();
    expect(upshotOf('harvest', 1, null, false)).toBe('recruits');
  });
  it('alle Szenen kommen bei den vorhandenen Entscheidungen vor', () => {
    const got = new Set([...MORE_DILEMMAS, ...LAGE].flatMap((d) => [upshotOf(d.kind, 0, d.a, !!d.other), upshotOf(d.kind, 1, d.b, !!d.other)]).concat(Object.entries(THIRDS).map(([k, x]) => upshotOf(k, 2, x.fx, true))));
    for (const id of UPSHOTS) if (!['bread', 'loot', 'guns'].includes(id)) expect(got.has(id), id).toBe(true); // die drei gehören zur eroberten Stadt
  });
  it('andere Karten zeigen, was sich spürbar bewegt hat', () => {
    const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), s = createGame(buildScenario(read('modern'), read('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), e = s.countries.findIndex((c) => c.tag === 'BRA'), was = pulse(s), k = s.countries[p];
    expect(shiftOf(s, was)).toBeNull();
    k.treasury -= 500; expect(shiftOf(s, was)).toBeNull();
    k.stab = was.stab + 1; expect(shiftOf(s, was)).toBeNull();
    k.stab = was.stab + 8; expect(shiftOf(s, was)).toEqual({ id: 'joy', other: -1 });
    k.stab = was.stab - 8; expect(shiftOf(s, was)?.id).toBe('anger');
    k.stab = was.stab; addRelation(s, p, e, 30); expect(shiftOf(s, was)).toEqual({ id: 'friends', other: e });
  });
});
