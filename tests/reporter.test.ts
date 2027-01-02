// Der Reporter beim Zuschauen: Wichtiges zuerst, jedes Bild steht eine Weile, und wer selbst schiebt, hat Ruhe.
import { expect, it } from 'vitest';
import { CALM_AFTER_MS, HANDS_MS, OLD_DAYS, Reporter, SHOT_MS, type Scene } from '../src/ui/reporter';

const at = (text: string, weight: number, day = 10): Scene => ({ text, weight, day, cell: weight });
const none = () => null;
it('zeigt das Wichtigste zuerst und lässt jedes Bild stehen', () => {
  const r = new Reporter();
  r.offer(at('Frieden', 1)); r.offer(at('Hauptstadt', 5)); r.offer(at('Krieg', 3));
  expect(r.next(0, 10, none)).toMatchObject({ text: 'Hauptstadt' });
  expect(r.next(SHOT_MS - 1, 10, none)).toBeNull();
  expect(r.next(SHOT_MS, 10, none)).toMatchObject({ text: 'Krieg' });
});
it('lässt Altes weg', () => {
  const r = new Reporter();
  r.offer(at('Alt', 5, 1));
  expect(r.next(0, 2 + OLD_DAYS, none)).toBeNull();
});
it('hält still, solange jemand die Karte selbst bewegt oder ihn abschaltet', () => {
  const r = new Reporter();
  r.offer(at('Krieg', 3)); r.touch(1000);
  expect(r.next(1000 + HANDS_MS - 1, 10, none)).toBeNull();
  r.on = false;
  expect(r.next(1000 + HANDS_MS, 10, none)).toBeNull();
  r.on = true;
  expect(r.next(1000 + HANDS_MS, 10, none)).toMatchObject({ text: 'Krieg' });
});
it('zeigt sonst Gefechte und kehrt zur Übersicht zurück, wenn es ruhig wird', () => {
  const r = new Reporter(), fight = () => at('Gefecht', 0);
  expect(r.next(0, 10, fight)).toMatchObject({ text: 'Gefecht' });
  expect(r.next(SHOT_MS, 11, fight)).toBeNull(); // dasselbe Gefecht: kein neuer Flug
  expect(r.next(SHOT_MS * 2, 12, none)).toBeNull();
  expect(r.next(SHOT_MS + CALM_AFTER_MS + 1, 13, none)).toBe('world');
  expect(r.next(SHOT_MS * 9, 14, none)).toBeNull();
});
it('zeigt denselben Vorgang nicht zweimal', () => {
  const r = new Reporter();
  r.offer(at('Hauptstadt gefallen', 5)); r.offer(at('Land ausgelöscht', 5));
  expect(r.next(0, 10, none)).toMatchObject({ text: 'Land ausgelöscht' });
  expect(r.next(SHOT_MS, 10, none)).toBeNull();
});
