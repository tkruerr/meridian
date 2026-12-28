// Das Palasttier (nur Spieler): Früh in der Partie steht ein Karton vor der Tür. Wer ein Tier aufnimmt, erlebt mit ihm alle paar
// Wochen etwas: Es klaut die Wurst des Botschafters, schläft auf dem Vertrag oder landet auf dem Staatsfoto. Jede Antwort hat eine
// kleine Folge und verändert die Zuneigung. Ein treues Tier vollbringt später Heldentaten. Braucht keinen Zufallsstrom.

import { applyEffect, costPay, type Effect } from './dilemma-more';
import { grim, quiet } from './pace';
import type { GameState, PetKind, PetTale } from './types';

export const PET_KINDS: readonly PetKind[] = ['cat', 'dog', 'goose', 'penguin', 'hedgehog'];
export const PET_FIRST = 27, PET_AGAIN = 300, PET_GAP = 48, PET_SPREAD = 30, PET_DAYS = 30, PET_NAMES = 4, PET_LOVE = 40, PET_TRUE = 60, PET_MIN = 3, STROKE_DAYS = 12, STROKE_LOVE = 4;
export type PetPick = 0 | 1 | 2;
/** Folge und Zuneigung je Antwort; Gold in Tageseinkommen. hero: nur einmal und nur, wenn es dich mag. */
export const PET_TALES: Readonly<Record<PetTale, { hero?: true; fx: readonly [Effect, Effect, Effect]; love: readonly [number, number, number] }>> = {
  nap: { fx: [{ stab: 1 }, { threat: -1 }, { gold: 2 }], love: [9, 4, -6] },
  sausage: { fx: [{ gold: -2, threat: -2 }, { stab: 2 }, { threat: -1 }], love: [6, 4, -7] },
  paws: { fx: [{ stab: 2 }, { gold: 3 }, { stab: 1 }], love: [6, 0, -3] },
  anthem: { fx: [{ stab: 2 }, { gold: 6 }, {}], love: [7, 2, -6] },
  vase: { fx: [{ stab: 1 }, { gold: 5 }, {}], love: [7, 1, -8] },
  car: { fx: [{ stab: 3 }, { stab: 1 }, { gold: 2 }], love: [4, 8, -6] },
  lost: { fx: [{ gold: -4 }, { stab: 2 }, {}], love: [13, 6, -8] },
  photo: { fx: [{ stab: 3 }, { gold: 6 }, { gold: -1 }], love: [6, 2, -3] },
  sneeze: { fx: [{ gold: -3 }, { stab: 1 }, {}], love: [9, 8, -7] },
  mud: { fx: [{ stab: 2 }, { gold: -2 }, {}], love: [7, 3, -7] },
  spy: { hero: true, fx: [{ stab: 4 }, { research: 0.25 }, { threat: -2 }], love: [8, 4, -5] },
  smoke: { hero: true, fx: [{ stab: 5 }, { gold: 8 }, { stab: 1 }], love: [8, 5, -5] },
  dig: { hero: true, fx: [{ stab: 4 }, { gold: 15 }, { stab: 1 }], love: [4, 1, 12] },
};
export const PET_IDS = Object.keys(PET_TALES) as PetTale[];

function hash(a: number, b: number): number { let h = Math.imul(a + 0x2f6b, 0x9e3779b1) ^ Math.imul(b + 0x1d35, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; }
const salt = (s: GameState): number => s.player * 7 + ((s.relSeed ?? 0) % 9973);
const free = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !s.result;
/** Steht gerade der Karton vor der Tür, wartet ein Name oder ist etwas passiert? */
export const petOpen = (s: GameState): boolean => free(s) && !!s.pet && (s.pet.kind === undefined ? s.pet.until !== undefined : s.pet.called === undefined || s.pet.tale !== undefined);
export const petHome = (s: GameState): boolean => s.pet?.kind !== undefined && s.pet.called !== undefined;
/** 0 beleidigt, 1 zufrieden, 2 treu, 3 unzertrennlich */
export const petMood = (love: number): 0 | 1 | 2 | 3 => (love < 25 ? 0 : love < PET_TRUE ? 1 : love < 85 ? 2 : 3);
export const petCost = (s: GameState, i: PetPick): number => { const g = s.pet?.tale ? PET_TALES[s.pet.tale].fx[i].gold ?? 0 : 0; return g < 0 ? -g * costPay(s) : 0; };
export const petBlock = (s: GameState, i: PetPick): boolean => s.countries[s.player].treasury < petCost(s, i);
export const strokeOpen = (s: GameState): boolean => petHome(s) && free(s) && s.day >= (s.pet!.stroke ?? 0);
const love = (s: GameState, v: number): void => { s.pet!.love = Math.max(0, Math.min(100, s.pet!.love + v)); };
const later = (s: GameState): void => { s.pet!.next = s.day + PET_GAP + (hash(s.day, salt(s)) % PET_SPREAD); };

/** Ein Tier aufnehmen, -1: Der Karton geht ins Tierheim */
export function petTake(s: GameState, i: number): boolean {
  if (!petOpen(s) || s.pet!.kind !== undefined) return false;
  if (i === -1) { s.pet = { love: PET_LOVE, next: s.day + PET_AGAIN }; return true; }
  if (!PET_KINDS[i]) return false;
  s.pet = { kind: PET_KINDS[i], love: PET_LOVE, next: s.day + PET_GAP, since: s.day }; return true;
}
export function petName(s: GameState, i: number): boolean {
  if (!petOpen(s) || s.pet!.kind === undefined || s.pet!.called !== undefined || !Number.isInteger(i) || i < 0 || i >= PET_NAMES) return false;
  s.pet!.called = i; later(s); s.events.push({ type: 'pet', how: 'home', kind: s.pet!.kind, called: i }); return true;
}
export function petDo(s: GameState, i: PetPick): boolean {
  const x = s.pet; if (!petOpen(s) || !x?.tale || (i !== 0 && i !== 1 && i !== 2) || petBlock(s, i)) return false;
  const d = PET_TALES[x.tale]; applyEffect(s, d.fx[i], -1); love(s, d.love[i]);
  (x.seen ??= []).push(x.tale); x.count = (x.count ?? 0) + 1; delete x.tale; delete x.until; later(s); return true;
}
export function petStroke(s: GameState): boolean {
  if (!strokeOpen(s)) return false;
  love(s, STROKE_LOVE); s.pet!.stroke = s.day + STROKE_DAYS; s.events.push({ type: 'pet', how: 'stroke', kind: s.pet!.kind!, called: s.pet!.called! }); return true;
}
/** Was als Nächstes passiert: zuerst eine Heldentat, sonst etwas Neues; wenn alles schon war, geht es von vorn los. */
export function petNext(s: GameState): PetTale {
  const x = s.pet!, seen = x.seen ?? [], hero = (x.count ?? 0) >= PET_MIN && x.love >= PET_TRUE && x.last !== 'hero' ? PET_IDS.filter((t) => PET_TALES[t].hero && !seen.includes(t)) : [], day = PET_IDS.filter((t) => !PET_TALES[t].hero);
  let list = hero.length ? hero : day.filter((t) => !seen.includes(t));
  if (!list.length) { x.seen = seen.filter((t) => PET_TALES[t].hero || t === seen.at(-1)); list = day.filter((t) => !x.seen!.includes(t)); }
  x.last = hero.length ? 'hero' : 'day'; return list[hash(s.day, salt(s) + 5) % list.length];
}
export function openPet(s: GameState, tale?: PetTale): void {
  const x = (s.pet ??= { love: PET_LOVE, next: 0 }); if (x.kind !== undefined) x.tale = tale ?? petNext(s); x.until = s.day + PET_DAYS;
  s.events.push({ type: 'pet', how: 'start', kind: x.kind, called: x.called, tale: x.tale });
}
export function petStep(s: GameState): void {
  if (!free(s)) return;
  const x = s.pet;
  if (x?.until !== undefined) { if (s.day < x.until) return; delete x.until; delete x.tale; if (x.kind === undefined) x.next = s.day + PET_AGAIN; else later(s); return; } // niemand hat hingesehen, also räumt der Hausmeister auf
  if (x?.kind !== undefined && x.called === undefined) return;
  if (s.day < (x ? x.next : PET_FIRST + (hash(3, salt(s)) % 20)) || s.day % 5 !== 1 || grim(s) || !quiet(s) || s.guest || s.dilemma || s.speech || s.summit || s.showdown || s.clash || s.need || s.coup?.night || s.events.some((e) => e.type === 'guest' && e.how === 'start')) return;
  openPet(s);
}
