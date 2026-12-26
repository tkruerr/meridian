// Friedensfoto: gute Augenblicke, Wertung, bestes Bild, Lohn, Beginn nach dem Frieden, Abstand, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { declareWar } from '../src/sim/actions';
import { relation } from '../src/sim/diplomacy';
import { signTreaty } from '../src/sim/treaty';
import { applyCommand, atWar, createGame, loadGame, openPhoto, PHOTO_DAYS, PHOTO_GAP, PHOTO_LOOP, PHOTO_REL, PHOTO_STAB, PHOTO_WIN, photoFaces, photoStars, photoStart, photoStep, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), f = id('POL'), k = s.countries[p];
const go = (at: number) => applyCommand(s, p, { t: 'photo', at }), good = (n: number) => photoStart(s.photo!.seed, n) + 3;
const when = (n: number, stars: number) => Array.from({ length: PHOTO_LOOP }, (_, i) => i).find((i) => photoStars(photoFaces(s.photo!.seed, n, i)) === stars)!;
it('In jeder Runde lächeln genau einmal alle vier, sonst nie', () => {
  for (let seed = 0; seed < 400; seed++) for (let n = 0; n < 3; n++) {
    const l = Array.from({ length: PHOTO_LOOP }, (_, i) => photoFaces(seed, n, i)), all = l.filter((x) => x.every((q) => !q)).length;
    expect(all).toBe(PHOTO_WIN[n]); expect(photoFaces(seed, n, photoStart(seed, n))).toEqual([0, 0, 0, 0]); expect(photoFaces(seed, n, 0).some(Boolean)).toBe(true); expect(new Set(l.map(photoStars))).toEqual(new Set([0, 1, 2, 3]));
  }
});
it('Ein perfektes Bild beendet die Sitzung, sonst zählt das beste von dreien', () => {
  k.stab = 50; openPhoto(s, f); expect(loadGame(saveGame(s)).photo).toEqual(s.photo); expect(go(0.5)).toBe(false); expect(go(-2)).toBe(false);
  let r = relation(s, p, f); expect(go(good(0) + 2 * PHOTO_LOOP)).toBe(true); expect(s.photo).toBeUndefined(); expect(k.stab).toBe(50 + PHOTO_STAB[3]); expect(relation(s, p, f) - r).toBe(PHOTO_REL[3]); expect(s.events.at(-1)).toMatchObject({ type: 'photo', how: 'done', n: 3 });
  openPhoto(s, f); go(when(0, 0)); go(when(1, 2)); expect(s.photo!.at).toHaveLength(2); go(when(2, 1)); expect(s.events.at(-1)).toMatchObject({ n: 2 });
  k.stab = 50; r = relation(s, p, f); openPhoto(s, f); for (let i = 0; i < 3; i++) go(when(i, 0)); expect(k.stab).toBe(50); expect(relation(s, p, f) - r).toBe(PHOTO_REL[0]);
  const n = s.events.length; openPhoto(s, f); go(-1); expect(s.photo).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Kommt nach dem Friedensvertrag, aber nicht nach jedem', () => {
  delete s.photoNext; s.events.length = 0; declareWar(s, p, f); expect(atWar(s, p, f)).toBe(true); signTreaty(s, p, f, []); expect(s.photo?.foe).toBe(f); const e = s.events.map((q) => q.type); expect(e.indexOf('photo')).toBeGreaterThan(e.indexOf('peace'));
  s.day += PHOTO_DAYS + 1; photoStep(s); expect(s.photo).toBeUndefined(); s.truces = []; declareWar(s, p, f); signTreaty(s, f, p, []); expect(s.photo).toBeUndefined();
  s.day += PHOTO_GAP; s.truces = []; declareWar(s, p, f); signTreaty(s, f, p, []); expect(s.photo?.foe).toBe(f);
});
