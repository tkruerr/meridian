import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { CLAP_WAYS, clapLoud } from '../src/ui/clap';
import { buildScenario } from '../src/data/scenario';
import { clapHit, CLAP_GAIN, applyCommand, createGame, FLAT_STAB, HECKLE_BEST, HECKLE_IDS, heckleOpen, HECKLES, SLIP_ACTS, GREAT_STAB, openSpeech, SPEECH_DAYS, SPEECH_PARTS, speechOpen, speechStep, speechTones, speechWish, tick, type Command, type SpeechTone } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { deFilm, enFilm } from '../src/ui/i18n-film';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
function game() {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = tag('DEU'));
  s.countries[p].treasury = 5000;
  return { s, p, foe: tag('POL'), k: s.countries[p], run: (c: Command) => applyCommand(s, p, c) };
}
describe('Reden an die Nation', () => {
  it('Wer hört, was die Menge will, reißt das Land mit', () => {
    for (const why of ['first', 'war', 'defend', 'unrest', 'holiday'] as const) {
      const { s, k, run } = game();
      openSpeech(s, why); s.events.length = 0; k.stab = 50;
      for (let i = 0; i < SPEECH_PARTS; i++) {
        expect(speechTones(s)).toHaveLength(3);
        expect(speechTones(s)).toContain(speechWish(s));
        expect(run({ t: 'speech', act: 'say', id: speechWish(s) })).toBe(true);
      }
      expect(s.events.some((e) => e.type === 'speech' && e.how === 'great')).toBe(true);
      expect(k.stab).toBeGreaterThanOrEqual(50 + GREAT_STAB - 3);
      expect(s.speech).toBeUndefined();
    }
  });
  it('Am Publikum vorbei kostet Stabilität, Wiederholen auch', () => {
    const { s, k, run } = game();
    openSpeech(s, 'holiday'); k.stab = 50;
    let hope = 0;
    while (s.speech) { const w = speechWish(s), x = speechTones(s).find((q: SpeechTone) => q !== w)!; if (x === 'hope') hope += 2; if (x === 'truth') hope -= 1; run({ t: 'speech', act: 'say', id: x }); }
    expect(s.events.some((e) => e.type === 'speech' && e.how === 'flat')).toBe(true);
    expect(k.stab).toBe(50 - FLAT_STAB + hope);
  });
  it('Ohne Gold kein Versprechen an alle, und fremde Töne zählen nicht', () => {
    const { s, k, run } = game();
    openSpeech(s, 'war');
    while (!speechTones(s).includes('unity')) s.speech!.until++;
    k.treasury = 0;
    expect(run({ t: 'speech', act: 'say', id: 'unity' })).toBe(false);
    const no = (['fire', 'truth', 'hope', 'unity'] as const).find((x) => !speechTones(s).includes(x))!;
    expect(run({ t: 'speech', act: 'say', id: no })).toBe(false);
  });
  it('Zum Krieg spricht man bald, sonst verfällt die Rede folgenlos', () => {
    const { s, p, foe, k } = game();
    s.day = 10;
    declareWar(s, p, foe);
    s.day += 3; speechStep(s);
    expect(s.speech?.why).toBe('war');
    const was = k.stab;
    s.day += SPEECH_DAYS + 1; speechStep(s);
    expect(speechOpen(s)).toBe(false);
    expect(k.stab).toBe(was);
    s.day += 1; speechStep(s);
    expect(s.speech).toBeUndefined(); // nicht gleich noch einmal
  });
  it('Nach dem Frieden wartet keine Rede zum Kriegsbeginn mehr', () => {
    const { s, p, foe } = game();
    s.day = 10; declareWar(s, p, foe); s.day += 3; speechStep(s);
    expect(s.speech?.foe).toBe(foe);
    s.wars = []; speechStep(s);
    expect(s.speech).toBeUndefined();
  });
  it('Ohne Spieler gibt es keine Reden', () => {
    const s = createGame(sc, 3);
    for (let i = 0; i < 30; i++) tick(s);
    expect(s.speech).toBeUndefined();
  });
  it('Alle Texte gibt es in beiden Sprachen, mit denselben Platzhaltern', () => {
    const vars = (x: string) => [...x.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
    expect(Object.keys(deFilm).sort()).toEqual(Object.keys(enFilm).sort());
    for (const k of Object.keys(deFilm) as (keyof typeof deFilm)[]) expect([k, vars(enFilm[k])]).toEqual([k, vars(deFilm[k])]);
  });
});
it('In der ersten Woche hält jeder seine Antrittsrede, und eine Kriegsrede bleibt danach möglich', () => {
  const { s, p, foe, run } = game(), why = () => s.speech?.why;
  while (s.day < 8) tick(s);
  speechStep(s);
  expect(why()).toBe('first');
  while (s.speech) expect(run({ t: 'speech', act: 'say', id: speechWish(s) })).toBe(true);
  declareWar(s, p, foe);
  for (let i = 0; i < 6 && !s.speech; i++) tick(s);
  expect(why()).toBe('war');
});
it('Nach dem ersten Teil gibt es einen Zwischenfall, auf den man genau einmal antwortet', () => {
  for (const id of HECKLE_IDS) for (const x of SLIP_ACTS) {
    const { s, run } = game(); openSpeech(s, 'holiday');
    expect(run({ t: 'speech', act: 'calm', id: x })).toBe(false);
    run({ t: 'speech', act: 'say', id: speechWish(s) }); expect(heckleOpen(s)).toBe(true); s.speech!.heckle = id;
    const was = s.speech!.crowd; expect(run({ t: 'speech', act: 'calm', id: x })).toBe(true); expect(s.speech!.crowd).toBe(was + HECKLES[id][x]);
    expect(run({ t: 'speech', act: 'calm', id: x })).toBe(false);
  }
  // Jeder Zwischenfall hat genau eine beste Antwort, und nicht immer dieselbe
  for (const id of HECKLE_IDS) expect(SLIP_ACTS.filter((x) => HECKLES[id][x] >= HECKLE_BEST)).toHaveLength(1);
  expect(new Set(HECKLE_IDS.map((id) => SLIP_ACTS.find((x) => HECKLES[id][x] >= HECKLE_BEST))).size).toBe(3);
});
it('Kein Zwischenfall wiederholt sich, bevor alle dran waren', () => {
  const { s, run } = game(), seen: string[] = [];
  for (const _ of HECKLE_IDS) { openSpeech(s, 'holiday'); run({ t: 'speech', act: 'say', id: speechWish(s) }); seen.push(s.speech!.heckle!); delete s.speech; }
  expect(new Set(seen).size).toBe(HECKLE_IDS.length);
});

it('Pause im Beifall: einmal, vor dem letzten Teil, und nur im lautesten Augenblick lohnt sie sich ganz', () => {
  for (const [v, hit] of [[0.1, 0], [0.5, 1], [0.95, 2], [-1, -1]] as const) {
    const { s, run } = game(); openSpeech(s, 'holiday'); expect(run({ t: 'speech', act: 'pause', v })).toBe(false); run({ t: 'speech', act: 'say', id: speechWish(s) }); expect(run({ t: 'speech', act: 'pause', v })).toBe(false); run({ t: 'speech', act: 'say', id: speechWish(s) });
    s.speech!.crowd = 50; expect(run({ t: 'speech', act: 'pause', v: 2 })).toBe(false); expect(run({ t: 'speech', act: 'pause', v: NaN })).toBe(false); expect(run({ t: 'speech', act: 'pause', v })).toBe(true); expect(s.speech!.crowd).toBe(50 + (hit === -1 ? 0 : CLAP_GAIN[hit])); expect(run({ t: 'speech', act: 'pause', v })).toBe(false); expect(run({ t: 'speech', act: 'say', id: speechWish(s) })).toBe(true); expect(s.speech).toBeUndefined();
  }
  // Jeder Verlauf hat genau einen großen Beifall, und davor lockt mindestens ein kleiner
  for (let w = 0; w < CLAP_WAYS; w++) { const l = Array.from({ length: 130 }, (_, i) => clapHit(clapLoud(w, i * 0.05))), first = l.indexOf(2); expect(l.slice(0, first)).toContain(0); expect(l.filter((x) => x === 2).length).toBeGreaterThan(5); expect(l.slice(0, 30)).not.toContain(2); }
});
