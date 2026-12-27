// Zeitkapsel: Versprechen, Ding und Dauer nacheinander, nach Jahren zählt der Vergleich, niemand verpasst sie, und sie kommt nur in ruhigen Zeiten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CAPSULE_AGAIN, CAPSULE_DAYS, CAPSULE_FIRST, CAPSULE_LATE, CAPSULE_NO, CAPSULE_PAY, CAPSULE_SORRY, CAPSULE_YEARS, capsuleKept, capsuleOpen, capsuleStep, createGame, loadGame, openCapsule, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const fresh = () => { const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3); s.player = s.countries.findIndex((c) => c.tag === 'DEU'); s.wars.length = 0; return s; };
it('Erst drei Fragen, dann warten, dann zählt der Vergleich', () => {
  const s = fresh(), p = s.player, k = s.countries[p], go = (v: number) => applyCommand(s, p, { t: 'capsule', v }); s.day = 100; openCapsule(s);
  expect(go(4)).toBe(false); expect(go(2)).toBe(true); expect(go(3)).toBe(false); expect(go(1)).toBe(true); expect(loadGame(saveGame(s)).capsule).toEqual(s.capsule); expect(go(3)).toBe(false); expect(go(1)).toBe(true);
  expect(capsuleOpen(s)).toBe(false); expect(s.capsule!.next).toBe(100 + 365 * CAPSULE_YEARS[1]); expect(go(0)).toBe(false);
  s.day = s.capsule!.next; openCapsule(s); expect(go(-1)).toBe(false); k.stab = 40; expect(capsuleKept(s)).toBe(false); k.stab = 80; expect(capsuleKept(s)).toBe(true); expect(go(0)).toBe(true); expect(k.stab).toBe(80 + CAPSULE_PAY[1]); expect(s.capsule).toEqual({ next: s.day + CAPSULE_AGAIN, count: 1 });
});
it('Jedes Versprechen hat sein Maß, und ein gebrochenes tröstet nur', () => {
  const s = fresh(), p = s.player, k = s.countries[p], bury = (vow: number) => { s.capsule = undefined; openCapsule(s); for (const v of [vow, 0, 2]) applyCommand(s, p, { t: 'capsule', v }); };
  bury(0); expect(capsuleKept(s)).toBe(true); declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); expect(capsuleKept(s)).toBe(false); s.wars.length = 0;
  bury(1); expect(capsuleKept(s)).toBe(false); s.stats[p].area *= 1.2; expect(capsuleKept(s)).toBe(true); bury(3); expect(capsuleKept(s)).toBe(false); k.stab = 50; openCapsule(s); applyCommand(s, p, { t: 'capsule', v: 0 }); expect(k.stab).toBe(50 + CAPSULE_SORRY);
});
it('Absagen und Übersehen', () => {
  const s = fresh(), p = s.player; s.day = 100; openCapsule(s); expect(applyCommand(s, p, { t: 'capsule', v: -1 })).toBe(true); expect(s.capsule!.next).toBe(100 + CAPSULE_NO);
  openCapsule(s); for (const v of [0, 0, 0]) applyCommand(s, p, { t: 'capsule', v }); s.day = s.capsule!.next; openCapsule(s); s.day += CAPSULE_DAYS + 1; capsuleStep(s); expect(capsuleOpen(s)).toBe(false); expect(s.capsule!.then).toBeDefined(); expect(s.capsule!.next).toBe(s.day + CAPSULE_LATE);
});
it('Kommt von selbst, aber nicht im Krieg', () => {
  const s = fresh(), at = CAPSULE_FIRST + 4; s.day = at; delete s.asked; capsuleStep(s); expect(capsuleOpen(s)).toBe(true); expect(s.events.at(-1)).toMatchObject({ type: 'capsule', how: 'start' });
  const w = fresh(); w.day = at; declareWar(w, w.player, w.countries.findIndex((c) => c.tag === 'POL')); delete w.asked; capsuleStep(w); expect(w.capsule).toBeUndefined();
});
