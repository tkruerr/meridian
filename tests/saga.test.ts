// Kampagne: jeder Weg führt zu einem Ende, der Verräter ist überführbar, Aufgaben greifen in die Partie, Texte sind vollständig.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, goalProgress, loadGame, relation, SAGA_ENDS, SAGA_SCENES, SAGA_TAGS, SAGA_TASKS, sagaBlock, sagaProgress, sagaScene, sagaTask, saveGame, startSaga, SUSPECTS, tick, type GameState, type Suspect } from '../src/sim';
import { makePeace } from '../src/sim/actions';
import { sagaStep } from '../src/sim/saga';
import { initI18n, setLang, t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag = 'DEU', mole: Suspect = 'emil') => { const s = createGame(scn, 3); expect(startSaga(s, tag)).toBe(true); s.saga!.mole = mole; return { s, p: s.player, x: s.saga! }; };
/** Bis zur nächsten offenen Szene vorspulen, ohne die übrige Welt zu rechnen. */
const wait = (s: GameState) => { for (let d = 0; d < 80 && !s.saga!.open && !s.saga!.task && !s.saga!.end; d++) { s.day++; sagaStep(s); } };
const pick = (s: GameState, opt: number) => { wait(s); expect(s.saga!.open).toBe(true); expect(applyCommand(s, s.player, { t: 'saga', opt })).toBe(true); };
/** Aufgabe erfüllen oder die Frist verstreichen lassen. */
const settle = (s: GameState, won: boolean) => {
  const x = s.saga!, q = x.task!;
  if (won) { s.counters ??= {}; for (const k of ['built', 'recruits', 'spy', 'trades']) s.counters[k] = (s.counters[k] ?? 0) + 5; s.countries[s.player].stab = 80; if (q.id === 'calm') { q.base = -100; } if (q.id === 'witness' || q.id === 'pact') q.base = -50; if (q.id === 'war') makePeace(s, s.player, x.foe); if (q.id === 'strike') s.countries[x.foe].overlord = s.player; if (q.held !== undefined || q.id === 'seize' || q.id === 'light') q.held = 1000; }
  else s.day = q.until;
  sagaStep(s);
  expect(x.task?.id).not.toBe(q.id);
};

describe('Kampagne', () => {
  it('beginnt mit einem ebenbürtigen Nachbarn, Schonfrist und einer ersten Szene, auch in jedem vorgeschlagenen Land', () => {
    for (const tag of SAGA_TAGS) {
      const { s, p, x } = start(tag);
      expect(s.countries[p].tag).toBe(tag);
      expect(s.stats[p].neighbors, tag).toContain(x.foe);
      expect(goalProgress(s)?.chapter).toBe(1);
    }
    const { s } = start();
    for (let d = 0; d < 6; d++) tick(s);
    expect(s.saga!.open).toBe(true);
    expect(sagaScene(s.saga!.at)!.id).toBe('start');
    expect(loadGame(saveGame(s)).saga).toEqual(s.saga);
  });
  it('führt über Frieden und Spuren zum Verräter und zur ganzen Wahrheit', () => {
    const { s, p, x } = start('DEU', 'emil');
    pick(s, 1); settle(s, true); pick(s, 0);
    pick(s, 0); expect(x.clear).toEqual(['mara']);
    pick(s, 1); settle(s, true); expect(relation(s, p, x.foe)).toBeLessThan(0);
    wait(s); expect(x.clear).toEqual(['mara', 'otto']);
    pick(s, 0); expect(x.fate).toBe('peace');
    pick(s, 1); settle(s, true); pick(s, 0);
    pick(s, SUSPECTS.indexOf('emil')); expect(x.found).toBe(true);
    pick(s, 1); wait(s); expect(sagaBlock(s, 3)).toBe('');
    pick(s, 3); settle(s, true);
    expect(x.end).toBe('truth');
    tick(s); expect(s.result?.won).toBe(true);
  });
  it('Scheitern führt in den Krieg, eine falsche Verhaftung versperrt die Wahrheit, und am Ende steht die Nullstunde', () => {
    const { s, p, x } = start('POL', 'otto');
    pick(s, 2); settle(s, false); pick(s, 1);
    pick(s, 2); expect(x.leak).toBe(true); expect(x.clear).toEqual([]);
    pick(s, 0); settle(s, false); wait(s);
    expect(atWar(s, p, x.foe)).toBe(true);
    pick(s, 0); settle(s, false); expect(atWar(s, p, x.foe)).toBe(false);
    pick(s, 1); expect(x.fate).toBe('fled');
    pick(s, 2); settle(s, false); pick(s, 0);
    pick(s, 0); expect(x.at).toBe('wrong');
    pick(s, 0); wait(s); expect(sagaBlock(s, 3)).toBe('proof');
    pick(s, 0); expect(atWar(s, p, x.foe)).toBe(true); settle(s, false);
    expect(x.end).toBe('zero');
    tick(s); expect(s.result?.won).toBe(false);
  });
  it('Ein verlorener Krieg führt die Geschichte weiter, ein untergegangenes Land beendet sie', () => {
    const { s, p, x } = start('POL');
    pick(s, 0); settle(s, true); pick(s, 0); pick(s, 0); pick(s, 0); settle(s, false); pick(s, 0);
    expect(x.task?.id).toBe('war');
    x.land = s.stats[p].cells * 2; s.day++; sagaStep(s);
    expect(atWar(s, p, x.foe)).toBe(false); expect(x.at).toBe('silence');
    s.countries[p].alive = false; tick(s);
    expect(x.end).toBe('zero'); expect(s.result?.won).toBe(false); expect(s.exile).toBeUndefined();
  });
  it('Der Weg ins Innere stellt am Ende noch einmal vor die Wahl', () => {
    for (const [opt, end] of [[0, 'master'], [1, 'ash']] as const) {
      const { s, x } = start('TUR', 'mara');
      pick(s, 0); settle(s, true); pick(s, 0); pick(s, 1); pick(s, 2); settle(s, true); pick(s, 1);
      expect(atWar(s, s.player, x.foe)).toBe(true); settle(s, true); pick(s, 1);
      pick(s, 0); settle(s, true); pick(s, 1); pick(s, 0); pick(s, 0);
      pick(s, 2); expect(sagaProgress(s)!.goal).toBe(2); settle(s, true); pick(s, opt);
      expect(x.end).toBe(end);
    }
  });
  it('Jeder Verweis führt auf eine Szene, eine Aufgabe oder ein Ende, und alles ist erreichbar', () => {
    const hit = new Set(['start', 'wrong']);
    for (const n of [...SAGA_SCENES.flatMap((q) => q.opt.map((o) => o.next)), ...SAGA_TASKS.flatMap((q) => [q.won, q.lost])]) { hit.add(n); expect(!!sagaScene(n) || !!sagaTask(n) || SAGA_ENDS.some((e) => n === 'end:' + e), n).toBe(true); }
    for (const q of [...SAGA_SCENES, ...SAGA_TASKS]) expect(hit.has(q.id), q.id).toBe(true);
    for (const e of SAGA_ENDS) expect(hit.has('end:' + e), e).toBe(true);
  });
  it('Texte gibt es in beiden Sprachen, ohne offene Platzhalter', () => {
    initI18n();
    const v = { foe: 'Polen', m: 'Kowal', who: 'Emil', t: 4, z: 55, w: 25, f: 40 };
    for (const l of ['en', 'de'] as const) {
      setLang(l);
      const keys = [...SAGA_SCENES.flatMap((q) => ['sg_' + q.id, ...(q.id === 'judge' ? SUSPECTS.map((m) => 'sg_judge_t_' + m) : [`sg_${q.id}_t`]), ...q.opt.map((_, i) => `sg_${q.id}_${i}`)]), ...SAGA_TASKS.flatMap((q) => ['', '_t', '_won', '_lost'].map((e) => `sg_${q.id}${e}`)), ...SAGA_ENDS.flatMap((e) => ['', '_t', '_s'].map((k) => `sg_e_${e}${k}`))];
      for (const k of keys) { const x = t(k, v); expect(x, `${l} ${k}`).not.toBe(k); expect(x, k).not.toContain('{{'); }
    }
  });
});
