// Reden an die Nation (nur Spieler): In der ersten Woche im Amt, zu Kriegsbeginn, bei Unruhe und nach langer Stille am Nationalfeiertag tritt der
// Staatschef vor die Menge. In drei Teilen wählt er den Ton; was ankommt, verrät die Stimmung auf dem Platz. Jeder Ton
// wirkt für sich, am Ende zählt der Beifall. Auswahl ohne Zufallsstrom, damit die übrige Welt unverändert bleibt.

import { idle, quiet } from './pace';
import { addThreat } from './diplomacy';
import { addStab } from './realm';
import { SLIP_ACTS } from './summit';
import type { GameState, HeckleId, SlipAct, SpeechTone, SpeechWhy } from './types';

export const SPEECH_PARTS = 3, SPEECH_DAYS = 20, SPEECH_GAP = 300, SPEECH_WAR_GAP = 120, SPEECH_FIRST = 150, SPEECH_HOLIDAY = 540, SPEECH_RIOT = 35, SPEECH_OATH = 8;
export const SPEECH_TONES: readonly SpeechTone[] = ['fire', 'truth', 'hope', 'unity'];
export const FIRE_MEN = 0.04, FIRE_THREAT = 2, TRUTH_CALM = 0.06, TRUTH_STAB = 1, HOPE_STAB = 2, UNITY_DAYS = 3, UNITY_MOOD = 5;
export const CROWD_START = 40, CROWD_HIT = 20, CROWD_OK = 5, CROWD_MISS = -14, CROWD_GREAT = 80, CROWD_GOOD = 55;
export const AIDE_WAIT = 12, AIDE_STAB = 2;
export const GREAT_STAB = 6, GOOD_STAB = 3, FLAT_STAB = 3;
/** Zwischenfälle auf dem Platz nach dem ersten Teil: was Lachen, Höflichkeit und Trotz beim Publikum bewirken. */
export const HECKLES: Record<HeckleId, Record<SlipAct, number>> = {
  tomato: { laugh: 10, polite: 4, bold: -6 }, sign: { laugh: -5, polite: 9, bold: 4 }, pigeon: { laugh: 10, polite: 3, bold: -5 }, baby: { laugh: 4, polite: 10, bold: -8 },
  band: { laugh: 4, polite: -4, bold: 10 }, liar: { laugh: -6, polite: 4, bold: 10 }, kid: { laugh: 10, polite: 5, bold: -6 }, rain: { laugh: -4, polite: 9, bold: 6 },
  phone: { laugh: 4, polite: -4, bold: 10 }, snore: { laugh: 4, polite: 10, bold: -6 }, goose: { laugh: 5, polite: -4, bold: 10 },
  ice: { laugh: 10, polite: 4, bold: -5 }, mic: { laugh: -4, polite: 4, bold: 10 }, bride: { laugh: 5, polite: 10, bold: -6 },
  hat: { laugh: 10, polite: 5, bold: -5 }, kite: { laugh: 10, polite: 4, bold: -8 }, bees: { laugh: 4, polite: 10, bold: -5 }, desk: { laugh: 5, polite: -4, bold: 10 },
};
export const HECKLE_IDS = Object.keys(HECKLES) as HeckleId[], HECKLE_BEST = 9;
/** Was die Menge zu welchem Anlass hören will, und was dort nie gut ankommt. */
const WANT: Record<SpeechWhy, SpeechTone[]> = { first: ['hope', 'truth', 'unity'], war: ['fire', 'unity', 'truth'], defend: ['unity', 'fire', 'hope'], unrest: ['truth', 'hope', 'unity'], holiday: ['hope', 'unity', 'truth'] };
const HATE: Record<SpeechWhy, SpeechTone> = { first: 'fire', war: 'hope', defend: 'truth', unrest: 'fire', holiday: 'fire' };

function hash(a: number, b: number): number {
  let h = Math.imul(a + 0x51ed, 0x9e3779b1) ^ Math.imul(b + 0x2f6b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return (h ^ (h >>> 13)) >>> 0;
}
const inc = (s: GameState) => Math.max(0.05, s.stats[s.player].income);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const speechOpen = (s: GameState): boolean => !!s.speech && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const speechWish = (s: GameState): SpeechTone => s.speech!.wishes[Math.min(s.speech!.said.length, SPEECH_PARTS - 1)];
/** Drei Töne zur Wahl, der gewünschte ist immer dabei. */
export function speechTones(s: GameState): SpeechTone[] {
  const m = s.speech!, w = speechWish(s), rest = SPEECH_TONES.filter((x) => x !== w), out = rest[hash(m.until, m.said.length) % rest.length];
  return SPEECH_TONES.filter((x) => x !== out);
}
export const unityCost = (s: GameState): number => inc(s) * UNITY_DAYS;
export const speechBlock = (s: GameState, x: SpeechTone): '' | 'gold' => (x === 'unity' && s.countries[s.player].treasury < unityCost(s) ? 'gold' : '');
export const fireMen = (s: GameState): number => Math.round(s.stats[s.player].manpowerCap * FIRE_MEN);

export function openSpeech(s: GameState, why: SpeechWhy, foe = -1): void {
  const seed = hash(s.day, s.relSeed ?? 0), want = WANT[why], shift = seed % want.length;
  s.speech = { why, foe, crowd: CROWD_START, said: [], wishes: want.map((_, i) => want[(i + shift) % want.length]), until: s.day + SPEECH_DAYS };
  s.speechNext = s.day + SPEECH_GAP;
  s.speechLast = s.day;
  s.events.push({ type: 'speech', how: 'start', why, foe });
}
export function speechSay(s: GameState, x: SpeechTone): boolean {
  if (!speechOpen(s)) return false;
  const m = s.speech!, p = s.player, k = s.countries[p];
  if (!speechTones(s).includes(x) || speechBlock(s, x)) return false;
  const again = m.said.includes(x), hit = speechWish(s) === x;
  // Wer sich wiederholt, bekommt nie den vollen Beifall
  m.last = hit ? CROWD_HIT * (again ? 0.5 : 1) : x === HATE[m.why] || again ? CROWD_MISS : CROWD_OK;
  if (x === 'fire') { k.manpower = Math.max(k.manpower, Math.min(s.stats[p].manpowerCap, k.manpower + fireMen(s))); addThreat(s, p, FIRE_THREAT); }
  else if (x === 'truth') { k.weary = Math.max(0, (k.weary ?? 0) - TRUTH_CALM); addStab(s, p, -TRUTH_STAB); }
  else if (x === 'hope') addStab(s, p, HOPE_STAB);
  else { k.treasury -= unityCost(s); const f = s.factions?.mood; if (f) for (const id of ['people', 'trade'] as const) f[id] = clamp(f[id] + UNITY_MOOD, 0, 100); }
  m.crowd = clamp(m.crowd + m.last, 0, 100);
  m.said.push(x);
  if (m.said.length === 1) { m.heckle = nextHeckle(s); s.heckles = (s.heckles ?? 0) + 1; }
  if (m.said.length < SPEECH_PARTS) return true;
  const how = m.crowd >= CROWD_GREAT ? 'great' : m.crowd >= CROWD_GOOD ? 'good' : 'flat';
  addStab(s, p, how === 'great' ? GREAT_STAB : how === 'good' ? GOOD_STAB : -FLAT_STAB);
  s.events.push({ type: 'speech', how, why: m.why, foe: m.foe });
  delete s.speech;
  return true;
}
/** Jeder Zwischenfall kommt einmal dran, bevor sich einer wiederholt */
function nextHeckle(s: GameState): HeckleId {
  const n = s.heckles ?? 0, size = HECKLE_IDS.length, round = Math.floor(n / size);
  return HECKLE_IDS.map((id, i) => ({ id, v: hash(round * 100 + i + 7, s.relSeed ?? 0) })).sort((a, b) => a.v - b.v)[n % size].id;
}
export const heckleOpen = (s: GameState): boolean => !!s.speech?.heckle && s.speech.calm === undefined && s.speech.said.length === 1;
export function speechCalm(s: GameState, x: SlipAct): boolean {
  if (!speechOpen(s) || !heckleOpen(s) || !SLIP_ACTS.includes(x)) return false;
  const m = s.speech!;
  m.crowd = clamp(m.crowd + HECKLES[m.heckle!][x], 0, 100);
  m.calm = x;
  return true;
}
// ---------- Die Pause im Beifall, vor dem letzten Teil ----------
export const CLAP_GAIN = [-4, 3, 8] as const, CLAP_BEST = 0.82, CLAP_OK = 0.45;
export const clapHit = (v: number): 0 | 1 | 2 => (v >= CLAP_BEST ? 2 : v >= CLAP_OK ? 1 : 0);
/** Nur in der Szene, und nur einmal je Rede; wer die Karte benutzt, redet einfach weiter */
export const pauseOpen = (s: GameState): boolean => !!s.speech && s.speech.said.length === SPEECH_PARTS - 1 && s.speech.pause === undefined;
export function speechPause(s: GameState, v: number): boolean {
  if (!speechOpen(s) || !pauseOpen(s) || !(v === -1 || (v >= 0 && v <= 1))) return false;
  const m = s.speech!; m.pause = v; if (v >= 0) m.crowd = clamp(m.crowd + CLAP_GAIN[clapHit(v)], 0, 100); return true;
}
export function speechSkip(s: GameState): boolean {
  if (!s.speech) return false;
  s.events.push({ type: 'speech', how: 'skip', why: s.speech.why, foe: s.speech.foe });
  delete s.speech;
  return true;
}
/** Der Innenminister springt ein, wenn die Rede fast zwei Wochen liegen bleibt: kein Jubel, aber ein ordentlicher Auftritt. */
export const aideOpen = (s: GameState): boolean => speechOpen(s) && !s.speech!.said.length && s.day >= s.speech!.until - SPEECH_DAYS + AIDE_WAIT;
export function speechAide(s: GameState): boolean {
  if (!aideOpen(s)) return false;
  addStab(s, s.player, AIDE_STAB);
  delete s.speech;
  return true;
}
/** Der jüngste Krieg des Spielers, wenn er erst wenige Tage alt ist. */
const freshWar = (s: GameState) => s.wars.find((w) => (w.a === s.player || w.b === s.player) && s.day - w.start <= 9 && s.day - w.start >= 3);
export function speechStep(s: GameState): void {
  const p = s.player;
  if (s.speech && !speechOpen(s)) delete s.speech;
  // Ist der Krieg vorbei, braucht es auch keine Rede zu seinem Beginn mehr
  else if (s.speech && s.speech.foe >= 0 && (s.speech.why === 'war' || s.speech.why === 'defend') && !s.wars.some((w) => (w.a === p && w.b === s.speech!.foe) || (w.b === p && w.a === s.speech!.foe))) delete s.speech;
  else if (s.speech && s.day > s.speech.until) speechSkip(s);
  if (p < 0 || s.speech || !s.countries[p]?.alive || s.exile || s.day < 5) return;
  // Zum Krieg spricht man sofort, auch wenn gerade anderes ansteht; alles andere wartet auf einen ruhigen Augenblick
  const w = freshWar(s);
  if (w) { if (s.speechLast === undefined || s.day - s.speechLast >= SPEECH_WAR_GAP) openSpeech(s, w.a === p ? 'war' : 'defend', w.a === p ? w.b : w.a); return; }
  // Antrittsrede in der ersten Woche; sie verschiebt keine spätere Rede
  if (s.cities && s.day === SPEECH_OATH && s.speechLast === undefined && !s.dilemma && !s.summit && !s.showdown) { openSpeech(s, 'first'); delete s.speechNext; delete s.speechLast; return; }
  if (s.day < (s.speechNext ?? SPEECH_FIRST) || !quiet(s) || s.dilemma || s.summit || s.showdown) return;
  if ((s.countries[p].stab ?? 60) < SPEECH_RIOT) openSpeech(s, 'unrest');
  else if (idle(s) && s.day - (s.speechLast ?? SPEECH_FIRST - SPEECH_HOLIDAY) >= SPEECH_HOLIDAY && !s.wars.some((x) => x.a === p || x.b === p)) openSpeech(s, 'holiday');
}
