// Kampagne „Der Nullmeridian“: eine Geschichte in sechs Kapiteln mit festen Figuren, einem Verräter und zehn Enden.
// Szenen stellen eine Wahl, Aufgaben laufen in der gewöhnlichen Partie. Auch eine verfehlte Aufgabe führt die Geschichte weiter.
// Wer der Verräter ist, steht zu Beginn fest und wechselt von Partie zu Partie. Texte: ui/i18n-saga.ts, Anzeige: ui/saga.ts.

import { makePeace, recruitFree, warScore } from './actions';
import { power } from './ai-diplomacy';
import { bump, counter } from './counters';
import { addRelation, allied, breakAlliance, linked, onWarDeclared, openWar, relation } from './diplomacy';
import { applyEffect, costPay, type Effect } from './dilemma-more';
import { ASK_GAPS } from './pace';
import { localNames } from './persons';
import { addStab } from './realm';
import { atWar, findWar, hasTruce } from './state';
import { borderLand } from './treaty';
import type { GameState, Saga, SagaEnd, SagaTone, Suspect } from './types';

export const SUSPECTS: readonly Suspect[] = ['mara', 'emil', 'otto'];
export const SAGA_ENDS: readonly SagaEnd[] = ['peace', 'seat', 'iron', 'law', 'master', 'ash', 'truth', 'drawer', 'bird', 'cat', 'song', 'goat', 'tick', 'call', 'zero'];
export const SAGA_TONES: readonly SagaTone[] = ['might', 'voice', 'shade'];
export const SAGA_TAGS = ['DEU', 'POL', 'TUR', 'BRA', 'EGY', 'THA'] as const; // Vorschläge für die Länderwahl
export const SAGA_CHAPTERS = 6;
export const SAGA_TRUCE = 730; // so lange greift niemand das Land an, damit die Geschichte in Ruhe beginnt
const PAUSE = 25, PATIENCE = 30; // Tage bis zur nächsten Szene; so lange wartet sie höchstens auf eine ruhige Stunde
/** Die Kampagne stellt alles andere auf „selten“. Für die Geschichte selbst gilt der kurze Abstand, sonst hielte jede Szene schon die nächste auf. */
const quiet = (s: GameState): boolean => s.asked === undefined || s.day - s.asked >= ASK_GAPS[2];
export const WARY = 25, FRIEND = 40; // Beziehung, ab der ein Land als Zeuge und als Partner zählt

export interface SagaOption { tone?: SagaTone; fx?: Effect; next: string }
/** during: ein Zwischenspiel, das eine laufende Aufgabe unterbricht und danach mit next 'back' zu ihr zurückführt. */
export interface SagaScene { id: string; ch: number; who: 'mara' | 'emil' | 'otto' | 'marshal' | 'voss' | 'seven' | 'bird' | 'unknown' | 'mole'; during?: readonly string[]; art: string; opt: readonly SagaOption[] }
export interface SagaTask { id: string; ch: number; art: string; days: number; goal: number; won: string; lost: string; have: (s: GameState, x: Saga) => number; size?: (s: GameState, x: Saga) => number }

export const SAGA_SCENES: readonly SagaScene[] = [
  // Kapitel 1: Das Erbe
  { id: 'start', ch: 1, who: 'mara', art: 'letters', opt: [{ tone: 'shade', fx: { gold: -5 }, next: 'trace' }, { tone: 'voice', fx: { stab: 4, threat: -3 }, next: 'vow' }, { tone: 'might', fx: { men: 0.1 }, next: 'order' }] },
  { id: 'heir', ch: 1, who: 'otto', art: 'speaker', opt: [{ fx: { stab: 6 }, next: 'trust' }, { fx: { gold: 25 }, next: 'trust' }, { tone: 'shade', fx: { stab: 3, gold: 12 }, next: 'trust' }] },
  { id: 'wreck', ch: 1, who: 'mara', art: 'letters', opt: [{ fx: { gold: -5 }, next: 'trust' }, { tone: 'voice', fx: { stab: 6 }, next: 'trust' }, { tone: 'shade', fx: { gold: 25 }, next: 'trust' }] },
  { id: 'hour', ch: 1, who: 'unknown', art: 'crowd', opt: [{ tone: 'voice', fx: { stab: 4, gold: -5 }, next: 'trust' }, { tone: 'shade', fx: { stab: -3 }, next: 'trust' }, { tone: 'might', fx: { gold: 25, stab: -4 }, next: 'trust' }] },
  { id: 'cold', ch: 1, who: 'mara', art: 'letters', opt: [{ tone: 'shade', fx: { gold: -5, research: 0.1 }, next: 'trust' }, { tone: 'voice', fx: { stab: 2, threat: 2 }, next: 'trust' }, { tone: 'might', fx: { stab: -2, morale: 1 }, next: 'trust' }] },
  { id: 'rumour', ch: 1, who: 'emil', art: 'headline', opt: [{ tone: 'voice', fx: { gold: -8, stab: 3 }, next: 'trust' }, { tone: 'shade', fx: { gold: -5, threat: -3 }, next: 'trust' }, { tone: 'might', fx: { stab: -4, men: 0.05 }, next: 'trust' }] },
  { id: 'heirLate', ch: 1, who: 'emil', art: 'headline', opt: [{ fx: { gold: -15, stab: 4 }, next: 'trust' }, { fx: { stab: -6 }, next: 'trust' }, { tone: 'voice', fx: { stab: 1, gold: -5 }, next: 'trust' }] },
  { id: 'trust', ch: 1, who: 'mara', art: 'vault', opt: [{ next: 'coup' }, { next: 'coup' }, { next: 'coup' }] },
  // Kapitel 2: Der Marschall
  { id: 'coup', ch: 2, who: 'marshal', art: 'putsch', opt: [{ tone: 'might', fx: { men: 0.2 }, next: 'arms' }, { tone: 'voice', fx: { gold: -10, rel: 10 }, next: 'calm' }, { tone: 'shade', fx: { gold: -10 }, next: 'spies' }] },
  { id: 'drill', ch: 2, who: 'otto', art: 'draftall', opt: [{ tone: 'might', fx: { morale: 1, men: 0.05 }, next: 'bluff' }, { tone: 'shade', fx: { gold: -5 }, next: 'bluff' }, { tone: 'voice', fx: { stab: 5 }, next: 'bluff' }] },
  { id: 'soup', ch: 2, who: 'marshal', art: 'bread', opt: [{ tone: 'voice', fx: { rel: 10 }, next: 'bluff' }, { tone: 'shade', fx: { research: 0.15 }, next: 'bluff' }, { tone: 'might', fx: { stab: 4, rel: -8 }, next: 'bluff' }] },
  { id: 'rails', ch: 2, who: 'mara', art: 'spy', opt: [{ tone: 'voice', fx: { gold: -10, rel: 25 }, next: 'bluff' }, { tone: 'shade', next: 'bluff' }, { tone: 'might', fx: { stab: 5, rel: -10 }, next: 'bluff' }] },
  { id: 'bluff', ch: 2, who: 'marshal', art: 'bridge', opt: [{ tone: 'voice', fx: { rel: 30, threat: -5 }, next: 'evening' }, { tone: 'might', fx: { morale: 1, stab: -4 }, next: 'war' }, { tone: 'shade', fx: { rel: 10, stab: -2 }, next: 'evening' }] },
  { id: 'raid', ch: 2, who: 'otto', art: 'need', opt: [{ fx: { men: 0.25, stab: 5 }, next: 'war' }, { tone: 'might', fx: { morale: 1, men: 0.1 }, next: 'war' }, { tone: 'voice', fx: { stab: 3, weary: -0.2 }, next: 'war' }] },
  { id: 'caught', ch: 2, who: 'marshal', art: 'triumph', opt: [{ tone: 'voice', fx: { stab: 8, threat: -6 }, next: 'evening' }, { tone: 'shade', fx: { stab: -3 }, next: 'evening' }, { tone: 'might', fx: { men: 0.15, stab: -5 }, next: 'evening' }] },
  { id: 'silence', ch: 2, who: 'mara', art: 'fallen', opt: [{ tone: 'shade', fx: { gold: 20 }, next: 'evening' }, { tone: 'voice', fx: { stab: 5, weary: -0.15 }, next: 'evening' }, { fx: { gold: -5, rel: 25 }, next: 'evening' }] },
  { id: 'evening', ch: 2, who: 'unknown', art: 'bread', opt: [{ next: 'pal' }, { next: 'pal' }, { next: 'pal' }] },
  { id: 'pal', ch: 2, who: 'mara', art: 'patron', opt: [{ fx: { gold: -10, stab: 2 }, next: 'voss' }, { fx: { research: 0.15 }, next: 'voss' }, { fx: { gold: -5, stab: 3 }, next: 'voss' }] },
  // Kapitel 3: Die Frau ohne Land
  { id: 'voss', ch: 3, who: 'voss', art: 'yacht', opt: [{ tone: 'shade', fx: { gold: 40 }, next: 'seat' }, { tone: 'voice', fx: { stab: 3 }, next: 'witness' }, { tone: 'might', fx: { gold: 60, stab: -12, threat: 8 }, next: 'seize' }] },
  { id: 'vote', ch: 3, who: 'voss', art: 'salon0', opt: [{ tone: 'voice', fx: { threat: -3 }, next: 'archive' }, { tone: 'shade', fx: { stab: -3 }, next: 'archive' }, { tone: 'might', fx: { men: 0.1, threat: 2 }, next: 'archive' }] },
  { id: 'baker', ch: 3, who: 'unknown', art: 'bread', opt: [{ tone: 'voice', fx: { stab: 5 }, next: 'archive' }, { tone: 'shade', fx: { gold: -10 }, next: 'archive' }, { tone: 'might', fx: { men: 0.1, threat: 2 }, next: 'archive' }] },
  { id: 'floor', ch: 3, who: 'unknown', art: 'factory', opt: [{ tone: 'voice', fx: { stab: 6, gold: -5 }, next: 'archive' }, { tone: 'shade', fx: { gold: 10 }, next: 'archive' }, { tone: 'might', fx: { men: 0.1, gold: 15, threat: 3 }, next: 'archive' }] },
  { id: 'archive', ch: 3, who: 'emil', art: 'boxes', opt: [{ tone: 'voice', fx: { stab: 6, threat: -5 }, next: 'cipher' }, { tone: 'shade', fx: { gold: 25 }, next: 'cipher' }, { fx: { gold: -10 }, next: 'cipher' }] },
  { id: 'cipher', ch: 3, who: 'unknown', art: 'boxes', opt: [{ next: 'ball' }, { next: 'ball' }, { next: 'ball' }, { fx: { gold: -20 }, next: 'ball' }] },
  { id: 'burnt', ch: 3, who: 'voss', art: 'quake', opt: [{ fx: { stab: -5, men: 0.1 }, next: 'ball' }, { fx: { stab: -3 }, next: 'glue' }, { tone: 'voice', fx: { stab: 3, threat: -3 }, next: 'ball' }] },
  // Kapitel 4: Zwölf Masken
  { id: 'ball', ch: 4, who: 'voss', art: 'salon0', opt: [{ tone: 'shade', fx: { gold: -5 }, next: 'stake' }, { tone: 'voice', fx: { stab: 3, threat: -3 }, next: 'calmly' }, { tone: 'might', fx: { men: 0.15, threat: 4 }, next: 'ring' }] },
  { id: 'poker', ch: 4, who: 'mara', art: 'salon0', opt: [{ tone: 'might', next: 'seven' }, { tone: 'shade', fx: { gold: -5 }, next: 'seven' }, { tone: 'voice', fx: { stab: 4 }, next: 'seven' }] },
  { id: 'waltz', ch: 4, who: 'voss', art: 'salon0', opt: [{ tone: 'voice', fx: { gold: -5 }, next: 'seven' }, { tone: 'shade', fx: { stab: -2 }, next: 'seven' }, { tone: 'might', fx: { stab: 4, threat: 2 }, next: 'seven' }] },
  { id: 'siege', ch: 4, who: 'otto', art: 'draftall', opt: [{ tone: 'might', fx: { gold: 25, stab: -4 }, next: 'seven' }, { tone: 'shade', fx: { gold: -5 }, next: 'seven' }, { tone: 'voice', fx: { stab: 4, threat: -4 }, next: 'seven' }] },
  { id: 'seven', ch: 4, who: 'seven', art: 'vault', opt: [{ tone: 'voice', fx: { gold: -15, stab: 3 }, next: 'gift' }, { tone: 'shade', next: 'gift' }, { tone: 'might', fx: { stab: -5 }, next: 'gift' }] },
  { id: 'empty', ch: 4, who: 'otto', art: 'fallen', opt: [{ fx: { gold: -10, research: 0.2 }, next: 'gift' }, { tone: 'voice', fx: { stab: 5 }, next: 'gift' }, { tone: 'shade', fx: { gold: -5 }, next: 'gift' }] },
  { id: 'gift', ch: 4, who: 'otto', art: 'bread', opt: [{ tone: 'voice', fx: { stab: 5 }, next: 'trap' }, { tone: 'shade', fx: { gold: -5 }, next: 'trap' }, { tone: 'might', fx: { gold: 10, threat: 2 }, next: 'trap' }] },
  { id: 'trap', ch: 4, who: 'unknown', art: 'letters', opt: [{ next: 'blast' }, { next: 'blast' }, { next: 'blast' }, { next: 'vigil' }] },
  { id: 'roofs', ch: 4, who: 'unknown', art: 'spy', opt: [{ tone: 'voice', fx: { stab: 5 }, next: 'blast' }, { tone: 'shade', fx: { gold: -10 }, next: 'blast' }, { tone: 'might', fx: { threat: -6 }, next: 'blast' }] },
  // Kapitel 5: Verrat
  { id: 'blast', ch: 5, who: 'otto', art: 'riot', opt: [{ next: 'judge' }, { next: 'judge' }, { next: 'judge' }, { fx: { stab: -3 }, next: 'hearing' }] },
  { id: 'hearing', ch: 5, who: 'unknown', art: 'agent', opt: [{ next: 'judge' }, { next: 'judge' }, { next: 'judge' }, { fx: { stab: -4 }, next: 'doubt' }] },
  { id: 'judge', ch: 5, who: 'mole', art: 'jail', opt: [{ tone: 'shade', fx: { gold: 15 }, next: 'lie' }, { tone: 'voice', fx: { stab: 5 }, next: 'court' }] },
  { id: 'lie', ch: 5, who: 'mole', art: 'letters', opt: [{ tone: 'might', next: 'bait' }, { tone: 'voice', next: 'bait' }, { tone: 'shade', next: 'bait' }] },
  { id: 'bite', ch: 5, who: 'mole', art: 'letters', opt: [{ tone: 'shade', fx: { gold: 30, threat: 4 }, next: 'clock' }, { tone: 'voice', fx: { research: 0.2 }, next: 'clock' }, { tone: 'might', fx: { stab: 3, threat: -4 }, next: 'clock' }] },
  { id: 'stale', ch: 5, who: 'mole', art: 'letters', opt: [{ tone: 'voice', fx: { gold: -10, stab: 4 }, next: 'clock' }, { tone: 'might', fx: { men: 0.1, stab: -3 }, next: 'clock' }, { tone: 'shade', fx: { stab: 3, threat: 3 }, next: 'clock' }] },
  { id: 'closed', ch: 5, who: 'emil', art: 'riot', opt: [{ tone: 'voice', fx: { gold: -10 }, next: 'trial' }, { tone: 'might', fx: { stab: -5, men: 0.1 }, next: 'clock' }, { fx: { gold: -15, stab: 3 }, next: 'trial' }] },
  { id: 'trial', ch: 5, who: 'mole', art: 'court', opt: [{ fx: { stab: -3 }, next: 'clock' }, { fx: { stab: 4 }, next: 'clock' }, { tone: 'shade', fx: { research: 0.2, stab: -2 }, next: 'clock' }] },
  { id: 'wrong', ch: 5, who: 'voss', art: 'court', opt: [{ tone: 'voice', fx: { stab: -4, threat: -4 }, next: 'hunt' }, { tone: 'shade', fx: { stab: -10, gold: 10 }, next: 'hunt' }, { tone: 'might', fx: { men: 0.1, stab: -6 }, next: 'hunt' }] },
  { id: 'doubt', ch: 5, who: 'mara', art: 'agent', opt: [{ fx: { gold: -15 }, next: 'hunt' }, { fx: { stab: -6, men: 0.1 }, next: 'hunt' }, { tone: 'voice', fx: { stab: 4, threat: 5 }, next: 'hunt' }] },
  // Kapitel 6: Die Nullstunde
  { id: 'clock', ch: 6, who: 'voss', art: 'missile', opt: [{ tone: 'might', fx: { men: 0.2, morale: 1 }, next: 'plan' }, { tone: 'voice', fx: { threat: -10 }, next: 'pact' }, { tone: 'shade', fx: { gold: 20 }, next: 'throne' }, { fx: { stab: -10 }, next: 'light' }] },
  { id: 'plan', ch: 6, who: 'otto', art: 'tank', opt: [{ tone: 'might', fx: { men: 0.25, morale: 1 }, next: 'strike' }, { tone: 'shade', fx: { stab: -3 }, next: 'strike' }, { tone: 'voice', next: 'strike' }, { next: 'muster' }] },
  { id: 'parade', ch: 6, who: 'otto', art: 'tank', opt: [{ tone: 'might', fx: { men: 0.15, morale: 1 }, next: 'strike' }, { tone: 'shade', next: 'strike' }, { tone: 'voice', next: 'strike' }] },
  { id: 'chair', ch: 6, who: 'voss', art: 'salon0', opt: [{ next: 'end:master' }, { next: 'end:ash' }, { next: 'end:cat' }] },
  { id: 'hall', ch: 6, who: 'voss', art: 'triumph', opt: [{ next: 'end:iron' }, { next: 'end:law' }, { next: 'end:song' }] },
  { id: 'decoy', ch: 6, who: 'otto', art: 'shaft', opt: [{ tone: 'might', next: 'comb' }, { tone: 'shade', next: 'scent' }, { tone: 'voice', next: 'stand' }] },
  { id: 'door', ch: 6, who: 'voss', art: 'summit', opt: [{ next: 'end:peace' }, { next: 'end:seat' }, { next: 'end:bird' }] },
  { id: 'table', ch: 6, who: 'emil', art: 'summit', opt: [{ tone: 'voice', next: 'swing' }, { fx: { stab: -3 }, next: 'handshake' }, { tone: 'might', next: 'stand' }] },
  { id: 'price', ch: 6, who: 'voss', art: 'vault', opt: [{ tone: 'shade', next: 'proof' }, { fx: { stab: 3 }, next: 'dues' }, { tone: 'voice', fx: { stab: 3 }, next: 'echo' }] },
  { id: 'press', ch: 6, who: 'emil', art: 'headline', opt: [{ tone: 'voice', fx: { gold: -10 }, next: 'echo' }, { tone: 'might', fx: { stab: -3 }, next: 'stand' }, { fx: { threat: -5 }, next: 'handshake' }] },
  { id: 'page', ch: 6, who: 'voss', art: 'letters', opt: [{ next: 'end:truth' }, { next: 'end:drawer' }, { next: 'end:goat' }] },
  { id: 'brink', ch: 6, who: 'voss', art: 'missile', opt: [{ next: 'end:call' }, { next: 'end:call' }, { next: 'end:call' }, { next: 'bells' }] },
  { id: 'bells', ch: 6, who: 'unknown', art: 'missile', opt: [{ next: 'end:tick' }, { next: 'end:tick' }, { next: 'end:tick' }, { next: 'end:zero' }] },
  // Zwischenspiele
  { id: 'bird', ch: 1, who: 'bird', during: ['order', 'trace', 'vow'], art: 'speaker', opt: [{ fx: { stab: 2 }, next: 'back' }, { fx: { gold: 10 }, next: 'back' }, { fx: { research: 0.1 }, next: 'back' }] },
  { id: 'chess', ch: 2, who: 'marshal', during: ['arms', 'calm', 'spies'], art: 'letters', opt: [{ tone: 'voice', fx: { rel: 8 }, next: 'back' }, { tone: 'shade', fx: { stab: 2, rel: -3 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, rel: -6 }, next: 'back' }] },
  { id: 'goat', ch: 2, who: 'otto', during: ['arms', 'calm', 'spies'], art: 'bridge', opt: [{ tone: 'voice', fx: { rel: 8 }, next: 'back' }, { tone: 'shade', fx: { research: 0.1, rel: -3 }, next: 'back' }, { tone: 'might', fx: { morale: 1 }, next: 'back' }] },
  { id: 'perfume', ch: 3, who: 'voss', during: ['seat', 'witness', 'seize'], art: 'salon0', opt: [{ tone: 'shade', fx: { gold: 20, stab: -2 }, next: 'back' }, { tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, threat: 2 }, next: 'back' }] },
  { id: 'tango', ch: 4, who: 'emil', during: ['stake', 'calmly', 'vigil'], art: 'salon0', opt: [{ tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'shade', fx: { threat: -3 }, next: 'back' }, { tone: 'might', fx: { men: 0.05 }, next: 'back' }] },
  { id: 'bill', ch: 3, who: 'voss', during: ['seat', 'witness', 'seize'], art: 'letters', opt: [{ tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'shade', fx: { threat: -3 }, next: 'back' }, { tone: 'might', fx: { gold: 15, threat: 3 }, next: 'back' }] },
  { id: 'fitting', ch: 4, who: 'mara', during: ['stake', 'calmly', 'vigil'], art: 'salon0', opt: [{ tone: 'might', fx: { men: 0.05 }, next: 'back' }, { tone: 'voice', fx: { stab: 2 }, next: 'back' }, { tone: 'shade', fx: { gold: 5 }, next: 'back' }] },
  { id: 'post', ch: 2, who: 'unknown', during: ['war'], art: 'letters', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'might', fx: { morale: 1 }, next: 'back' }, { fx: { gold: -5, weary: -0.1 }, next: 'back' }] },
  { id: 'sugar', ch: 4, who: 'otto', during: ['ring'], art: 'salon0', opt: [{ tone: 'might', fx: { men: 0.1 }, next: 'back' }, { tone: 'shade', fx: { gold: -5, threat: -3 }, next: 'back' }, { tone: 'voice', fx: { stab: 3 }, next: 'back' }] },
  { id: 'suitcase', ch: 5, who: 'unknown', during: ['hunt'], art: 'agent', opt: [{ next: 'back' }, { next: 'back' }, { fx: { stab: 4 }, next: 'back' }] },
  { id: 'phone', ch: 5, who: 'voss', during: ['bait'], art: 'agent', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, threat: 3 }, next: 'back' }] },
  { id: 'perch', ch: 5, who: 'bird', during: ['court'], art: 'court', opt: [{ next: 'back' }, { fx: { stab: 4 }, next: 'back' }, { tone: 'shade', fx: { threat: -5 }, next: 'back' }] },
  { id: 'choir', ch: 6, who: 'emil', during: ['strike'], art: 'fallen', opt: [{ tone: 'voice', fx: { stab: 3, weary: -0.15 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { morale: 1, stab: -5 }, next: 'back' }] },
  { id: 'eve', ch: 6, who: 'mara', during: ['muster', 'swing', 'handshake', 'proof', 'dues', 'echo', 'stand', 'comb', 'scent'], art: 'bread', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { men: 0.1 }, next: 'back' }] },
  { id: 'tulips', ch: 2, who: 'unknown', during: ['war'], art: 'tank', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { fx: { gold: -5, weary: -0.1 }, next: 'back' }, { tone: 'might', fx: { morale: 1 }, next: 'back' }] },
  { id: 'poster', ch: 5, who: 'unknown', during: ['hunt'], art: 'agent', opt: [{ fx: { gold: -10 }, next: 'back' }, { tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', fx: { research: 0.15 }, next: 'back' }] },
  { id: 'puzzle', ch: 3, who: 'emil', during: ['glue'], art: 'boxes', opt: [{ tone: 'voice', fx: { research: 0.3, gold: -5 }, next: 'back' }, { tone: 'shade', fx: { stab: -2 }, next: 'back' }, { tone: 'might', fx: { stab: -3 }, next: 'back' }] },
  { id: 'file', ch: 5, who: 'emil', during: ['court'], art: 'cake', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', fx: { threat: -5, gold: -5 }, next: 'back' }, { tone: 'might', fx: { morale: 1, men: 0.05 }, next: 'back' }] },
  { id: 'cuckoo', ch: 1, who: 'mara', during: ['order', 'trace', 'vow'], art: 'letters', opt: [{ tone: 'shade', fx: { research: 0.1 }, next: 'back' }, { tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'might', fx: { men: 0.05 }, next: 'back' }] },
  { id: 'hedge', ch: 4, who: 'otto', during: ['ring'], art: 'bridge', opt: [{ tone: 'shade', fx: { threat: -3 }, next: 'back' }, { tone: 'voice', fx: { gold: -5, stab: 4 }, next: 'back' }, { tone: 'might', fx: { men: 0.1 }, next: 'back' }] },
  { id: 'trophy', ch: 5, who: 'mole', during: ['bait'], art: 'triumph', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, morale: 1 }, next: 'back' }] },
  { id: 'sketch', ch: 5, who: 'emil', during: ['court'], art: 'court', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { gold: 12 }, next: 'back' }] },
  { id: 'movers', ch: 6, who: 'emil', during: ['strike'], art: 'gold', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'might', fx: { gold: 20 }, next: 'back' }] },
  { id: 'spa', ch: 6, who: 'emil', during: ['strike'], art: 'draftall', opt: [{ tone: 'voice', fx: { stab: 2, weary: -0.15 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { morale: 1 }, next: 'back' }] },
  { id: 'statue', ch: 3, who: 'voss', during: ['seat', 'witness', 'seize'], art: 'patron', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { gold: 15, threat: 1 }, next: 'back' }] },
  { id: 'lift', ch: 4, who: 'unknown', during: ['stake', 'calmly', 'vigil'], art: 'agent', opt: [{ tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'shade', fx: { research: 0.15 }, next: 'back' }, { tone: 'might', fx: { threat: -5 }, next: 'back' }] },
  { id: 'twin', ch: 5, who: 'unknown', during: ['hunt', 'bait', 'court'], art: 'speaker', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { gold: -8, stab: 5 }, next: 'back' }, { tone: 'might', fx: { threat: -5 }, next: 'back' }] },
  { id: 'piano', ch: 1, who: 'emil', during: ['order', 'trace', 'vow'], art: 'safe', opt: [{ tone: 'shade', fx: { gold: 12 }, next: 'back' }, { tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'might', fx: { morale: 1, gold: -3 }, next: 'back' }] },
  { id: 'match', ch: 2, who: 'otto', during: ['war'], art: 'fallen', opt: [{ tone: 'voice', fx: { stab: 3, weary: -0.15 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { morale: 1, stab: -4 }, next: 'back' }] },
  { id: 'atlas', ch: 2, who: 'otto', during: ['arms', 'calm', 'spies'], art: 'headline', opt: [{ tone: 'voice', fx: { rel: 10 }, next: 'back' }, { tone: 'shade', fx: { research: 0.15 }, next: 'back' }, { tone: 'might', fx: { gold: -5, stab: 2, morale: 1 }, next: 'back' }] },
  { id: 'bucket', ch: 3, who: 'unknown', during: ['glue'], art: 'factory', opt: [{ tone: 'shade', fx: { research: 0.3 }, next: 'back' }, { tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'might', fx: { gold: 20, threat: 1 }, next: 'back' }] },
  { id: 'pizza', ch: 4, who: 'otto', during: ['ring'], art: 'bread', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { threat: -4 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, morale: 1 }, next: 'back' }] },
  { id: 'clocks', ch: 6, who: 'emil', during: ['muster', 'swing', 'handshake', 'proof', 'dues', 'echo', 'stand', 'comb', 'scent'], art: 'summit', opt: [{ tone: 'voice', next: 'back' }, { tone: 'might', fx: { gold: -5, stab: 5 }, next: 'back' }, { tone: 'shade', fx: { threat: -6 }, next: 'back' }] },
  { id: 'draft', ch: 6, who: 'emil', during: ['swing', 'handshake', 'proof', 'dues', 'echo', 'stand', 'comb', 'scent'], art: 'speaker', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, morale: 1 }, next: 'back' }, { tone: 'shade', next: 'back' }] },
  { id: 'hamster', ch: 3, who: 'mara', during: ['glue'], art: 'boxes', opt: [{ tone: 'shade', fx: { research: 0.3, gold: -5 }, next: 'back' }, { tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'might', fx: { morale: 1, men: 0.05 }, next: 'back' }] },
  { id: 'robot', ch: 3, who: 'otto', during: ['glue'], art: 'boxes', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { research: 0.3, gold: -5 }, next: 'back' }, { tone: 'might', fx: { morale: 1 }, next: 'back' }] },
  { id: 'stars', ch: 5, who: 'mole', during: ['bait'], art: 'letters', opt: [{ tone: 'shade', next: 'back' }, { tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'might', fx: { threat: -5 }, next: 'back' }] },
  { id: 'detour', ch: 6, who: 'emil', during: ['strike'], art: 'tank', opt: [{ tone: 'voice', fx: { stab: 3, weary: -0.15 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { morale: 1, gold: -5 }, next: 'back' }] },
  { id: 'class', ch: 1, who: 'mara', during: ['order', 'trace', 'vow'], art: 'crowd', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', fx: { gold: 12 }, next: 'back' }, { tone: 'might', fx: { morale: 1, men: 0.03 }, next: 'back' }] },
  { id: 'hiccup', ch: 1, who: 'emil', during: ['order', 'trace', 'vow'], art: 'speaker', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', fx: { threat: -4 }, next: 'back' }, { tone: 'might', fx: { men: 0.05 }, next: 'back' }] },
  { id: 'stone', ch: 2, who: 'otto', during: ['arms', 'calm', 'spies'], art: 'bridge', opt: [{ tone: 'voice', fx: { stab: 2, rel: 8 }, next: 'back' }, { tone: 'shade', fx: { gold: 12, rel: -4 }, next: 'back' }, { tone: 'might', fx: { men: 0.05 }, next: 'back' }] },
  { id: 'icing', ch: 2, who: 'otto', during: ['war'], art: 'bread', opt: [{ tone: 'voice', fx: { stab: 3, weary: -0.15 }, next: 'back' }, { tone: 'shade', next: 'back' }, { tone: 'might', fx: { morale: 1 }, next: 'back' }] },
  { id: 'golf', ch: 3, who: 'voss', during: ['seat', 'witness', 'seize'], art: 'patron', opt: [{ tone: 'voice', fx: { stab: 3, threat: -2 }, next: 'back' }, { tone: 'shade', fx: { research: 0.15 }, next: 'back' }, { tone: 'might', fx: { morale: 1, gold: 10 }, next: 'back' }] },
  { id: 'paint', ch: 6, who: 'emil', during: ['swing', 'handshake', 'proof', 'dues', 'echo', 'stand', 'comb', 'scent'], art: 'patron', opt: [{ tone: 'voice', next: 'back' }, { tone: 'might', fx: { gold: -5, stab: 5 }, next: 'back' }, { tone: 'shade', fx: { gold: 20, threat: 1 }, next: 'back' }] },
  { id: 'queue', ch: 2, who: 'mara', during: ['arms', 'calm', 'spies'], art: 'bread', opt: [{ next: 'back' }, { next: 'back' }, { next: 'back' }, { fx: { gold: -15 }, next: 'back' }] },
  { id: 'dial', ch: 1, who: 'mara', during: ['order', 'trace', 'vow'], art: 'safe', opt: [{ next: 'back' }, { next: 'back' }, { next: 'back' }, { fx: { gold: 8 }, next: 'back' }] },
  { id: 'depart', ch: 5, who: 'unknown', during: ['hunt'], art: 'agent', opt: [{ next: 'back' }, { next: 'back' }, { next: 'back' }, { fx: { gold: -20 }, next: 'back' }] },
  { id: 'coats', ch: 4, who: 'unknown', during: ['stake', 'calmly', 'ring', 'vigil'], art: 'letters', opt: [{ next: 'back' }, { next: 'back' }, { next: 'back' }, { fx: { gold: -20 }, next: 'back' }] },
  { id: 'fax', ch: 6, who: 'emil', during: ['muster', 'pact', 'throne', 'light'], art: 'letters', opt: [{ tone: 'voice', fx: { stab: 4 }, next: 'back' }, { tone: 'shade', fx: { threat: -6 }, next: 'back' }, { tone: 'might', fx: { men: 0.05, morale: 1 }, next: 'back' }] },
  { id: 'week', ch: 6, who: 'emil', during: ['muster', 'pact', 'throne', 'light'], art: 'letters', opt: [{ next: 'back' }, { next: 'back' }, { next: 'back' }, { fx: { gold: -15 }, next: 'back' }] },
  { id: 'cat', ch: 6, who: 'emil', during: ['pact', 'throne', 'light'], art: 'letters', opt: [{ tone: 'voice', fx: { stab: 3 }, next: 'back' }, { tone: 'shade', fx: { threat: -6, stab: -2 }, next: 'back' }, { tone: 'might', fx: { gold: 20, threat: 2 }, next: 'back' }] },
  { id: 'words', ch: 6, who: 'bird', during: ['pact', 'throne', 'light'], art: 'speaker', opt: [{ next: 'back' }, { fx: { stab: 4 }, next: 'back' }, { fx: { threat: -6 }, next: 'back' }] },
];
/** So lange läuft eine Aufgabe, bis ein Zwischenspiel dazwischenkommt; so viele gute Tage schenkt der Rat des Papageis. */
const SIDE_AFTER = 60, SIDE_LEFT = 40, SIDE_GIFT = 20;
/** Zieht sich eine Aufgabe hin, folgt so viele Tage nach dem ersten Zwischenspiel noch eins. */
const SIDE_AGAIN = 240;
/** Wer am Koffer wartet, bekommt mehr Zeit für die Jagd; Flugblätter und lockere Nähte kosten den Zirkel so viel seines Heeres. */
const CASE_DAYS = 60, REST_DAYS = 40, LEAVE = 0.1;
/** Ohne Sprit bleibt beim letzten Krieg so viel vom Heer des Zirkels liegen. */
const SAP = 0.25;
/** Gelingt das Manöver, hält der Zirkel die Pappe für Stahl, und so viele seiner Leute melden sich krank. */
export const MUSTER = 0.45;
/** Fällt der Saal in wenigen Wochen, steht das Heer des Zirkels ohne Befehle da: So viele laufen nach Hause. */
const SCATTER = 0.4;
const thin = (s: GameState, c: number, share: number): void => { for (const a of s.armies) if (a.owner === c) a.strength *= 1 - share; };
const began = (q: NonNullable<Saga['task']>): number => q.from ?? q.until - (sagaTask(q.id)?.days ?? 0); // ältere Spielstände kennen nur die Frist
/** Das Zwischenspiel, das jetzt an der Reihe ist: jedes nur einmal, im Krieg nur in den Kriegen der Geschichte, und der Papagei spricht nur, wenn er noch da ist. */
function sideScene(s: GameState, x: Saga): SagaScene | undefined {
  const q = x.task!;
  const run = s.day - began(q);
  if (run < SIDE_AFTER || q.until - s.day < SIDE_LEFT || (fighting(s) && q.id !== 'war' && q.id !== 'strike' && q.id !== 'comb') || (!quiet(s) && run < SIDE_AFTER + PATIENCE)) return undefined;
  // Eins je Aufgabe, bei langen Aufgaben später ein zweites; stehen mehrere bereit, wechselt es von Partie zu Partie
  const had = x.log.filter((l) => l.day >= began(q) && sagaScene(l.id)?.during);
  if (had.length > 1 || (had[0] && s.day - had[0].day < SIDE_AGAIN)) return undefined;
  return nextSide(x, q.id);
}
/** Zwischenspiele, die auch nach einem schnellen Erfolg noch passen: Sie handeln nicht von der Aufgabe selbst. */
const LOOSE: ReadonlySet<string> = new Set(['class', 'hiccup', 'stone', 'bird', 'cuckoo', 'piano', 'dial', 'chess', 'goat', 'atlas', 'queue', 'perfume', 'golf', 'bill', 'statue', 'tango', 'fitting', 'lift', 'coats', 'cat', 'fax']);
const LOOSE_GAP = 12;
/** Diese vier öffnen später ein eigenes Ende. Sie kommen doppelt so oft dran, damit neue Szenen sie nicht verdrängen. */
const DOORS: ReadonlySet<string> = new Set(['bird', 'goat', 'cat', 'choir']);
function nextSide(x: Saga, task: string, ok: (id: string) => boolean = () => true): SagaScene | undefined {
  const free = SAGA_SCENES.filter((k) => k.during?.includes(task) && ok(k.id) && !x.log.some((l) => l.id === k.id) && ((k.id !== 'words' && k.id !== 'perch') || x.bird)), fresh = free.filter((k) => !x.known?.includes(k.id)), pool = fresh.length ? fresh : free, list = [...pool, ...pool.filter((k) => DOORS.has(k.id))];
  return list[(x.foe + x.marshal.length + SUSPECTS.indexOf(x.mole)) % Math.max(1, list.length)];
}
export const sagaScene = (id: string | undefined): SagaScene | undefined => SAGA_SCENES.find((x) => x.id === id);

const friends = (s: GameState, min: number): number => s.countries.filter((c) => c.alive && c.id !== s.player && !atWar(s, s.player, c.id) && (relation(s, s.player, c.id) >= min || allied(s, s.player, c.id) || c.overlord === s.player)).length;
const gone = (s: GameState, c: number): boolean => c < 0 || !s.countries[c].alive || s.countries[c].overlord === s.player;
/** Tage, an denen die Stabilität hoch genug war. Ein schlechter Tag hält nur auf, er wirft nicht zurück. */
const steady = (min: number) => (s: GameState, x: Saga): number => { const q = x.task!; q.held = (q.held ?? 0) + ((s.countries[s.player].stab ?? 60) >= min ? 1 : 0); return q.held; };
const plus = (key: string) => (s: GameState, x: Saga): number => counter(s, key) - (x.task!.base ?? 0);
export const SEIZE_STAB = 55, LIGHT_STAB = 62, STAKE_DAYS = 40;
/** Wie viele Tageseinnahmen in der Kasse liegen. */
const saved = (s: GameState): number => Math.max(0, Math.floor(s.countries[s.player].treasury / Math.max(0.5, s.stats[s.player].income)));
const fighting = (s: GameState): boolean => s.wars.some((w) => w.a === s.player || w.b === s.player);
const helpers = (s: GameState): number => counter(s, 'spy') + friends(s, WARY);

/** Wem du an deinem freien Abend geholfen hast, hilft dir bei der Jagd, falls du ihn nicht verhaftet hast. */
export const sagaHelper = (x: Saga): Suspect | undefined => (x.bond && x.bond !== x.mole && x.bond !== x.blamed ? x.bond : undefined);
/** So schnell darf der letzte Krieg nicht vorbei sein: Dann war Voss schon fort. */
const DECOY_DAYS = 150;
/** So viele Tage darf im letzten Krieg die eigene Hauptstadt verloren sein, bevor er als verloren gilt. */
const DOWN_DAYS = 45;
/** Glaubt der Zirkel an ein falsches Datum, bleibt im letzten Kapitel für jede Aufgabe so viel mehr Zeit. */
export const LIE_DAYS = 90;

/** Wo das Versteck aus dem Notizbuch liegt: 0 Bank, 1 Burg, 2 Boot. Wer es findet, hat in Kapitel 4 weniger zu tun. */
export const sagaHide = (x: Saga): number => x.foe % 3;
/** Der Zirkel trifft sich in n Tagen: Auf welchen Wochentag fällt das? 0 ist Montag; angeboten werden der richtige Tag und seine beiden Nachbarn. */
export function sagaWeek(x: Saga): { from: number; n: number; days: number[]; hit: number } {
  const from = x.foe % 7, n = [10, 16, 25, 100][(x.foe + x.marshal.length) % 4], turn = (x.foe >> 1) % 3, days = [0, 1, 2].map((i) => (from + n + [0, 1, 6][(i + turn) % 3]) % 7);
  return { from, n, days, hit: (3 - turn) % 3 };
}
/** Mitternacht hat zwölf Schläge: heard sind gezählt, more kamen beim Niesen dazu. nums sind die Zahlen am Rad, hit ist der Platz der richtigen. */
export function sagaBells(x: Saga): { heard: number; more: number; nums: number[]; hit: number } {
  const heard = 3 + (x.foe % 3), more = 2 + (x.marshal.length % 2), left = 12 - heard - more, wrong = [12 - heard, heard + more !== 12 - heard && heard + more !== left ? heard + more : left - 1], turn = (x.foe + x.marshal.length) % 3, list = [left, ...wrong];
  return { heard, more, nums: [0, 1, 2].map((i) => list[(i + turn) % 3]), hit: (3 - turn) % 3 };
}
/** Die Rätsel der Kampagne. Die vierte Antwort ist der sichere Umweg und zählt nicht als gelöst; nur im Uhrenkeller führt sie in die Nullstunde. */
export const SAGA_RIDDLES = ['dial', 'queue', 'cipher', 'coats', 'depart', 'week', 'bells'] as const;
export const sagaRight = (x: Saga, id: string, opt: number): boolean => opt < 3 && (id === 'dial' ? sagaClick(x, opt) : id === 'queue' ? opt === sagaQueue(x).hit : id === 'cipher' ? opt === sagaHide(x) : id === 'coats' ? opt === sagaCoats(x).hit : id === 'depart' ? sagaTrain(x, opt) === SAGA_TRAINS[0] : id === 'week' ? opt === sagaWeek(x).hit : id === 'bells' && opt === sagaBells(x).hit);
/** Drei Männer vor der Bäckerei, der mittlere ist der Bote: a steht vor b, und der dritte Satz verrät, wo c steht. */
export function sagaQueue(x: Saga): { a: number; b: number; c: number; kind: number; hit: number } {
  const a = x.foe % 3, b = (a + 1 + (x.marshal.length % 2)) % 3, c = 3 - a - b, kind = Math.floor(x.foe / 3) % 3;
  return { a, b, c, kind, hit: [c, a, b][kind] };
}
const CAUGHT = 0.2;
/** Die Schublade des Vorgängers: eine Zahlenreihe und drei Vorschläge, der erste stimmt. Welche Reihe und welche Reihenfolge, wechselt von Partie zu Partie. */
export const SAGA_ROWS = [[[2, 4, 8, 16], [32, 24, 18]], [[1, 4, 9, 16], [25, 20, 32]], [[1, 1, 2, 3, 5, 8], [13, 9, 16]], [[40, 39, 37, 34, 30], [25, 26, 20]]] as const, DIAL = 35;
export const sagaRow = (x: Saga): readonly number[] => SAGA_ROWS[(x.foe + x.marshal.length) % SAGA_ROWS.length][0];
export const sagaDial = (x: Saga, opt: number): number => SAGA_ROWS[(x.foe + x.marshal.length) % SAGA_ROWS.length][1][(opt + (x.foe >> 2)) % 3];
export const sagaClick = (x: Saga, opt: number): boolean => (opt + (x.foe >> 2)) % 3 === 0;
/** Drei Züge zum Hafen: Abfahrt und Fahrzeit in Minuten. Nur der erste kommt Punkt 16 Uhr an; welches Gleis er hat, wechselt von Partie zu Partie. */
export const SAGA_TRAINS = [[14 * 60 + 25, 95], [13 * 60 + 50, 110], [15 * 60 + 10, 70]] as const, SAGA_ARRIVE = 16 * 60;
export const sagaTrain = (x: Saga, gleis: number): readonly [number, number] => SAGA_TRAINS[(gleis + x.foe + x.marshal.length) % 3];
/** Drei Mäntel, ein Brief. Stimmt nur ein Zettel, steht auf ihnen „hier“, „hier nicht“ und „nicht im ersten“, und der Brief steckt im zweiten. Lügt nur einer, steht dort „hier“, „hier“ und „im ersten“, und er steckt im ersten. */
export function sagaCoats(x: Saga): { here: number; not: number; one: boolean; hit: number } {
  const here = (x.foe + x.marshal.length) % 3, not = (here + 1 + (x.marshal.length % 2)) % 3, one = (x.foe >> 1) % 2 === 0;
  return { here, not, one, hit: one ? not : here };
}
const EASE = 0.7;
const ease = (x: Saga, n: number): number => (x.code ? Math.round(n * EASE) : n);

/** Hat der Spieler in einer Szene diese Antwort gegeben? */
const did = (x: Saga, id: string, opt: number): boolean => x.log.some((l) => l.id === id && l.opt === opt);
/** Über welches Land der Zirkel in Kapitel 3 abstimmt: den schwächsten Nachbarn, mit dem der Spieler Frieden hat. Wer es warnt, gewinnt einen Freund. */
export function sagaPrey(s: GameState): number {
  const p = s.player, f = s.saga?.foe ?? -1, near = s.stats[p].neighbors, far = (c: number): number => (near.includes(c) ? 0 : 1);
  return s.countries.filter((c) => c.alive && c.id !== p && c.id !== f && c.overlord < 0 && !atWar(s, p, c.id)).sort((a, b) => far(a.id) - far(b.id) || power(s, a.id) - power(s, b.id) || a.id - b.id)[0]?.id ?? -1;
}
const WARNED = 30;
/** Wer den Marschall bei der Parade getäuscht hat, trifft im Krieg auf so viel weniger Truppen; ein Marschall ohne Schlaf verliert LEAVE. */
const FOOLED = 0.15;
/** Blufft Nummer Vier am Spieltisch? Das wechselt von Partie zu Partie, und Maras Hinweis verrät es. */
export const sagaBluff = (x: Saga): boolean => (x.foe + x.marshal.length + SUSPECTS.indexOf(x.mole)) % 2 === 0;
/** Einsatz am Spieltisch in Tageseinnahmen: so viel gewinnt, so viel verliert, wer alles setzt. */
export const POT = 40, STAKE_LOST = -20;

/** Wer jede Woche zuhört, dem glaubt das Volk am Ende schneller. */
const calmer = (_s: GameState, x: Saga): number => Math.round(120 * (x.folk ? EASE : 1));

export const SAGA_TASKS: readonly SagaTask[] = [
  { id: 'order', ch: 1, art: 'skycity', days: 540, goal: 4, won: 'heir', lost: 'heirLate', have: (s, x) => counter(s, 'built') + counter(s, 'tech') - (x.task!.base ?? 0) },
  { id: 'trace', ch: 1, art: 'spy', days: 540, goal: 2, won: 'wreck', lost: 'cold', have: plus('spy') },
  { id: 'vow', ch: 1, art: 'crowd', days: 480, goal: 120, won: 'hour', lost: 'rumour', have: steady(SEIZE_STAB) },
  { id: 'arms', ch: 2, art: 'draftall', days: 365, goal: 4, won: 'drill', lost: 'raid', have: plus('recruits'), size: (s) => Math.max(1, Math.min(4, Math.floor(s.stats[s.player].manpowerCap / 15000))) },
  { id: 'calm', ch: 2, art: 'summit', days: 420, goal: 40, won: 'soup', lost: 'raid', have: (s, x) => (gone(s, x.foe) ? 40 : relation(s, s.player, x.foe) - (x.task!.base ?? 0)) },
  { id: 'spies', ch: 2, art: 'spy', days: 420, goal: 2, won: 'rails', lost: 'raid', have: plus('spy') },
  { id: 'war', ch: 2, art: 'clash', days: 1000, goal: 1, won: 'caught', lost: 'silence', have: (s, x) => (gone(s, x.foe) || !atWar(s, s.player, x.foe) ? 1 : 0) },
  { id: 'seat', ch: 3, art: 'shake', days: 600, goal: 2, won: 'vote', lost: 'burnt', have: plus('trades') },
  { id: 'witness', ch: 3, art: 'crowd', days: 720, goal: 2, won: 'baker', lost: 'burnt', have: (s, x) => friends(s, WARY) - (x.task!.base ?? 0) },
  { id: 'seize', ch: 3, art: 'factory', days: 600, goal: 200, won: 'floor', lost: 'burnt', have: steady(SEIZE_STAB) },
  { id: 'glue', ch: 3, art: 'boxes', days: 400, goal: 1, won: 'cipher', lost: 'ball', have: plus('tech') },
  { id: 'stake', ch: 4, art: 'safe', days: 420, goal: STAKE_DAYS, won: 'poker', lost: 'empty', have: saved, size: (s, x) => Math.max(ease(x, STAKE_DAYS), saved(s) + ease(x, 20)) },
  { id: 'calmly', ch: 4, art: 'woo', days: 480, goal: 150, won: 'waltz', lost: 'empty', have: (s, x) => { const q = x.task!; q.held = fighting(s) ? 0 : (q.held ?? 0) + 1; return q.held; }, size: (_s, x) => ease(x, 150) },
  { id: 'ring', ch: 4, art: 'draftall', days: 420, goal: 15, won: 'siege', lost: 'empty', have: (s, x) => Math.round((s.stats[s.player].armyStrength / Math.max(1, x.task!.base) - 1) * 100), size: (_s, x) => ease(x, 15) },
  { id: 'vigil', ch: 4, art: 'spy', days: 300, goal: 1, won: 'roofs', lost: 'blast', have: plus('spy') },
  { id: 'hunt', ch: 5, art: 'spy', days: 360, goal: 2, won: 'judge', lost: 'clock', have: (s, x) => helpers(s) - (x.task!.base ?? 0), size: (_s, x) => (did(x, 'wrong', 1) ? 3 : 2) - (sagaHelper(x) || x.bug ? 1 : 0) },
  { id: 'bait', ch: 5, art: 'spy', days: 420, goal: 2, won: 'bite', lost: 'stale', have: plus('spy') },
  { id: 'court', ch: 5, art: 'court', days: 420, goal: 100, won: 'trial', lost: 'closed', have: steady(SEIZE_STAB) },
  { id: 'muster', ch: 6, art: 'draftall', days: 400, goal: 4, won: 'parade', lost: 'parade', have: plus('recruits'), size: (s) => Math.max(1, Math.min(4, Math.floor(s.stats[s.player].manpowerCap / 15000))) },
  { id: 'strike', ch: 6, art: 'tank', days: 1100, goal: 45, won: 'hall', lost: 'brink', have: (s, x) => { const w = gone(s, x.foe) ? undefined : findWar(s, s.player, x.foe); return gone(s, x.foe) ? 45 : w ? Math.round(warScore(s, w, s.player) * 100) : 0; } },
  { id: 'comb', ch: 6, art: 'clash', days: 300, goal: 60, won: 'hall', lost: 'brink', have: (s, x) => { const q = x.task!; q.held = gone(s, x.foe) || s.owner[x.seat ?? -1] === s.player ? (q.held ?? 0) + 1 : 0; return q.held; } },
  { id: 'scent', ch: 6, art: 'spy', days: 360, goal: 2, won: 'hall', lost: 'brink', have: plus('spy'), size: (_s, x) => (x.seven === 'spy' ? 1 : 2) },
  { id: 'pact', ch: 6, art: 'woo', days: 600, goal: 2, won: 'table', lost: 'brink', have: (s, x) => friends(s, FRIEND) - (x.task!.base ?? 0), size: (_s, x) => (did(x, 'waltz', 0) ? 1 : 2) },
  { id: 'swing', ch: 6, art: 'woo', days: 540, goal: 2, won: 'door', lost: 'brink', have: (s, x) => friends(s, FRIEND) - (x.task!.base ?? 0), size: (_s, x) => (x.voss === 'named' ? 1 : 2) },
  { id: 'handshake', ch: 6, art: 'summit', days: 540, goal: 30, won: 'door', lost: 'brink', have: (s, x) => (gone(s, x.foe) ? 30 : relation(s, s.player, x.foe) - (x.task!.base ?? 0)), size: (s, x) => Math.max(10, Math.min(did(x, 'soup', 0) ? 20 : 30, 60 - relation(s, s.player, x.foe))) },
  { id: 'throne', ch: 6, art: 'hacker', days: 600, goal: 2, won: 'price', lost: 'brink', have: plus('spy'), size: (_s, x) => (x.voss === 'joined' || x.lie === 'weak' || did(x, 'siege', 1) ? 1 : 2) },
  { id: 'proof', ch: 6, art: 'spy', days: 540, goal: 2, won: 'chair', lost: 'brink', have: plus('spy'), size: (_s, x) => (x.turned || x.seven === 'spy' ? 1 : 2) },
  { id: 'dues', ch: 6, art: 'safe', days: 480, goal: STAKE_DAYS, won: 'chair', lost: 'brink', have: saved, size: (s) => Math.max(STAKE_DAYS, saved(s) + 20) },
  { id: 'light', ch: 6, art: 'paper', days: 480, goal: 120, won: 'press', lost: 'brink', have: steady(LIGHT_STAB), size: calmer },
  { id: 'echo', ch: 6, art: 'woo', days: 540, goal: 2, won: 'page', lost: 'brink', have: (s, x) => friends(s, WARY) - (x.task!.base ?? 0), size: (_s, x) => (did(x, 'baker', 1) ? 1 : 2) },
  { id: 'stand', ch: 6, art: 'crowd', days: 480, goal: 120, won: 'page', lost: 'brink', have: steady(LIGHT_STAB), size: calmer },
];
export const sagaTask = (id: string | undefined): SagaTask | undefined => SAGA_TASKS.find((x) => x.id === id);
const COUNT: Record<string, (s: GameState, x: Saga) => number> = {
  order: (s) => counter(s, 'built') + counter(s, 'tech'), arms: (s) => counter(s, 'recruits'), trace: (s) => counter(s, 'spy'), glue: (s) => counter(s, 'tech'), spies: (s) => counter(s, 'spy'), bait: (s) => counter(s, 'spy'), vigil: (s) => counter(s, 'spy'), throne: (s) => counter(s, 'spy'), scent: (s) => counter(s, 'spy'), proof: (s) => counter(s, 'spy'), seat: (s) => counter(s, 'trades'),
  ring: (s) => s.stats[s.player].armyStrength, hunt: helpers,
  witness: (s) => friends(s, WARY), echo: (s) => friends(s, WARY), pact: (s) => friends(s, FRIEND), swing: (s) => friends(s, FRIEND),
  calm: (s, x) => (gone(s, x.foe) ? 0 : relation(s, s.player, x.foe)), handshake: (s, x) => (gone(s, x.foe) ? 0 : relation(s, s.player, x.foe)),
};
/** Aufgaben, die neue Partner zählen. */
const WOO: ReadonlySet<string> = new Set(['witness', 'echo', 'pact', 'swing']);

// ---------- Beginn ----------

/** Der Gegenspieler sitzt in einem Nachbarland, das dem Spieler möglichst ebenbürtig ist, notfalls in der Ferne. */
export function sagaFoe(s: GameState): number {
  const p = s.player, own = Math.max(1, power(s, p));
  const fit = (c: number) => { const r = Math.log(Math.max(1, power(s, c)) / own / 0.85); return r > 0.3 ? 3 * r : Math.abs(r); }; // lieber etwas schwächer als weit überlegen
  const ok = (c: number) => c !== p && s.countries[c].alive && s.countries[c].overlord < 0 && !linked(s, p, c);
  const best = (list: number[]) => list.filter(ok).sort((a, b) => fit(a) - fit(b) || a - b)[0] ?? -1;
  const near = s.stats[p].neighbors, land = best(near.filter((c) => borderLand(s, p, c).length > 0));
  return land >= 0 ? land : best(near) >= 0 ? best(near) : best(s.countries.map((c) => c.id));
}
export const sagaCountry = (s: GameState, tag: string): number => s.countries.findIndex((c) => c.tag === tag && c.alive);
/** Bereitet eine frische Partie vor. Der Aufrufer hat sie mit createGame angelegt. */
export function startSaga(s: GameState, tag: string): boolean {
  const p = sagaCountry(s, tag);
  if (p < 0) return false;
  s.player = p;
  s.settings.victory = { type: 'campaign', id: tag };
  s.settings.asks = 0; // die Geschichte stellt eigene Fragen
  for (const c of s.countries) if (c.id !== p && c.alive) s.truces.push({ a: p, b: c.id, until: s.day + SAGA_TRUCE });
  const foe = sagaFoe(s), seed = Math.abs(Math.imul(s.rng ^ 0x5bd1e995, 0x27d4eb2d) >>> 3);
  if (foe < 0) return false;
  s.saga = { ch: 1, foe, marshal: localNames(s.countries[foe].tag)?.[seed % 12] ?? 'Dragan', mole: SUSPECTS[seed % 3], due: s.day + 3, at: 'start', log: [], clear: [], tone: { might: 0, voice: 0, shade: 0 } };
  s.events.length = 0;
  return true;
}

// ---------- Ablauf ----------

export const sagaOpen = (s: GameState): boolean => !!s.saga?.open && !s.result && !s.exile && s.player >= 0 && s.countries[s.player].alive;
/** Wen kann man in letzter Minute anrufen? 0 der Marschall, 1 Nummer Sieben, 2 der Doppelagent: Es hebt nur ab, wen man früher gut behandelt hat. */
const owes = (x: Saga, i: number): boolean => (i === 0 ? x.fate === 'peace' || x.fate === 'talked' || x.fate === 'serves' : i === 1 ? x.seven === 'safe' || x.seven === 'spy' : !!x.turned || !!x.mercy);
/** Wer im letzten Krieg an deiner Seite kämpft: das stärkste befreundete Land, möglichst mit einer Grenze zum Gegenspieler. */
export function sagaPal(s: GameState): number {
  const p = s.player, f = s.saga?.foe ?? -1;
  if (f < 0) return -1;
  const near = (c: number): number => (s.stats[f].neighbors.includes(c) ? 1 : 0);
  const ok = s.countries.filter((c) => c.alive && c.id !== p && c.id !== f && !atWar(s, p, c.id) && !atWar(s, c.id, f) && !hasTruce(s, c.id, f) && !linked(s, c.id, f) && (c.overlord < 0 || c.overlord === p) && (allied(s, p, c.id) || relation(s, p, c.id) >= FRIEND));
  return ok.sort((a, b) => near(b.id) - near(a.id) || s.stats[b.id].armyStrength - s.stats[a.id].armyStrength || a.id - b.id)[0]?.id ?? -1;
}
/** Szenen kurz vor dem Schluss, in denen die dritte Antwort doch noch auf den Weg der Zeitung führt; ohne Akten gibt es nichts zu drucken. */
const LATE: ReadonlySet<string> = new Set(['table', 'price', 'decoy']);
/** Warum eine Wahl nicht geht: Die ganze Wahrheit braucht einen überführten Verräter, der letzte Anruf jemanden, der abhebt. */
export function sagaBlock(s: GameState, opt: number): '' | 'gold' | 'proof' | 'ally' | 'known' | 'friend' | 'bird' | 'cat' | 'song' | 'goat' {
  const x = s.saga, o = sagaScene(x?.at)?.opt[opt];
  if (!x || !o) return 'proof';
  if ((o.next === 'light' || (opt === 2 && LATE.has(x.at))) && !x.found) return 'proof';
  if (o.next === 'end:bird' && !x.bird) return 'bird';
  if (o.next === 'end:cat' && !did(x, 'cat', 0)) return 'cat'; // sie muss hereingeholt worden sein
  if (o.next === 'end:song' && !did(x, 'choir', 0)) return 'song'; // beide Seiten haben zusammen gegessen
  if (o.next === 'end:goat' && !did(x, 'goat', 2)) return 'goat'; // sie muss geblieben sein
  if ((x.at === 'plan' || x.at === 'parade') && opt === 2 && sagaPal(s) < 0) return 'friend';
  if (o.next === 'vigil' && x.clear.length > 1) return 'known'; // zwei sind schon entlastet, mehr gibt es nicht zu sehen
  if (x.at === 'brink' && opt < 3 && !owes(x, opt)) return 'ally';
  const cost = -(o.fx?.gold ?? 0) * costPay(s);
  // Eine Szene darf nie ganz versperrt sein: Ohne Ausweg geht es auf Pump
  return cost > 0 && s.countries[s.player].treasury < cost && sagaScene(x.at)!.opt.some((q) => (q.fx?.gold ?? 0) >= 0 && q.next !== 'light') ? 'gold' : '';
}
/** Ein Unschuldiger ist entlastet. */
function clue(s: GameState, x: Saga, who?: Suspect): void {
  const id = who ?? SUSPECTS.find((c) => c !== x.mole && !x.clear.includes(c));
  if (!id || id === x.mole || x.clear.includes(id)) return;
  x.clear.push(id); (x.why ??= {})[id] = x.at;
  s.events.push({ type: 'saga', how: 'clue', id });
}
function endTruce(s: GameState, a: number, b: number): void {
  s.truces = s.truces.filter((t) => !((t.a === a && t.b === b) || (t.a === b && t.b === a)));
}
function sagaWar(s: GameState, x: Saga, by: 'me' | 'foe'): void {
  const p = s.player;
  if (gone(s, x.foe) || atWar(s, p, x.foe)) return;
  if (allied(s, p, x.foe)) breakAlliance(s, p, x.foe, x.foe, 0);
  endTruce(s, p, x.foe);
  if (by === 'foe') { openWar(s, x.foe, p); onWarDeclared(s, x.foe, p); } // wer dem Spieler beisteht, kommt ihm zu Hilfe
  else { openWar(s, p, x.foe); addRelation(s, p, x.foe, -60); } // ein Zweikampf: Die Welt weiß, worum es geht
}
/** Die Art, die der Spieler am häufigsten gewählt hat; ohne klaren Zug keine. */
export function sagaTone(x: Saga): SagaTone | undefined {
  const [a, b] = [...SAGA_TONES].sort((p, q) => x.tone[q] - x.tone[p]);
  return x.tone[a] > x.tone[b] ? a : undefined;
}
/** Der Marschall rüstet, bis er dem Spieler fast ebenbürtig ist. */
function armFoe(s: GameState, foe: number, share: number): void {
  const own = s.stats[s.player].armyStrength * [0.65, 0.9, 1][s.settings.aiSkill ?? 1], now = s.armies.reduce((n, a) => n + (a.owner === foe ? a.strength : 0), 0);
  const n = Math.min(12, Math.ceil((own * share - now) / 10000));
  if (n > 0) recruitFree(s, foe, n);
}
/** Der Krieg der Geschichte ist verloren, bevor das Land untergeht: Die Hauptstadt oder ein Drittel des Landes ist weg. */
function beaten(s: GameState, x: Saga): boolean {
  const p = s.player, cap = s.countries[p].capital;
  return (cap >= 0 && s.owner[cap] !== p) || s.stats[p].cells < 0.67 * (x.land ?? 0);
}
/** Ist der Gegenspieler untergegangen oder Freund geworden, zieht die Geschichte in ein anderes Land um. */
function settleFoe(s: GameState, x: Saga): void {
  if (!gone(s, x.foe) && !allied(s, s.player, x.foe)) return;
  const next = sagaFoe(s);
  if (next >= 0) x.foe = next;
}
/** Was beim Öffnen einer Szene in der Welt geschieht. */
function enter(s: GameState, x: Saga, id: string): void {
  const p = s.player;
  if (id === 'coup') { settleFoe(s, x); addRelation(s, p, x.foe, Math.min(0, -45 - relation(s, p, x.foe))); s.countries[x.foe].rival = p; armFoe(s, x.foe, x.leak ? 0.9 : 0.75); }
  else if (id === 'raid') sagaWar(s, x, 'foe');
  else if (id === 'burnt') addStab(s, p, -4);
  else if (id === 'blast') { addStab(s, p, -6); if (x.tape) clue(s, x); }
  else if (id === 'clock') settleFoe(s, x);
  else if (id === 'decoy') thin(s, x.foe, SCATTER);
}
/** Ottos Einschätzung vor dem letzten Krieg: Heer des Gegenspielers gegen das eigene. */
export function sagaOdds(s: GameState): 'good' | 'even' | 'bad' {
  const f = s.saga!.foe, r = s.stats[s.player].armyStrength / Math.max(1, gone(s, f) ? 0 : s.stats[f].armyStrength);
  return r > 1.3 ? 'good' : r > 0.9 ? 'even' : 'bad';
}
function begin(s: GameState, x: Saga, id: string): void {
  const q = sagaTask(id)!;
  x.at = id; delete x.due;
  x.task = { id, from: s.day, until: s.day + q.days + (q.ch === 6 && x.lie === 'date' ? LIE_DAYS : 0), goal: q.size?.(s, x) ?? q.goal, base: COUNT[id]?.(s, x) ?? 0 };
  x.land = s.stats[s.player].cells;
  if (id === 'war') { if (did(x, 'drill', 1)) thin(s, x.foe, FOOLED); sagaWar(s, x, 'me'); }
  if (id === 'strike') { x.seat = s.countries[x.foe].capital; armFoe(s, x.foe, 0.85 - (x.voss === 'seized' ? 0.15 : 0) - (x.fate === 'serves' ? 0.15 : 0) - (x.seven === 'spy' ? 0.1 : 0) - (x.lie === 'place' ? 0.1 : 0)); if (did(x, 'floor', 1)) thin(s, x.foe, LEAVE); sagaWar(s, x, 'me'); }
  s.events.push({ type: 'saga', how: 'task', id });
}
function go(s: GameState, x: Saga, next: string, wait = PAUSE): void {
  if (next.startsWith('end:')) { finishSaga(s, x, next.slice(4) as SagaEnd); return; }
  if (next === 'back' && x.after) { x.at = x.after; x.due = s.day + LOOSE_GAP; delete x.after; return; }
  if (next === 'back') { if (x.task) x.at = x.task.id; return; } // die Aufgabe lief derweil weiter
  if (sagaTask(next)) { begin(s, x, next); return; }
  x.at = next; x.due = s.day + wait;
}
const MAIL_FIRST = 90, MAIL_GAP = 150, MAIL_STAB = 3;
/** Wer nach dem Ende eine Karte schreibt, der Reihe nach: die treue Figur, der Marschall, der Papagei und jemand ohne Absender. */
export function sagaMail(x: Saga): string[] {
  return [SUSPECTS.find((id) => id !== x.mole && id !== x.blamed)!, ...(x.fate ? ['marshal'] : []), ...(x.bird ? ['bird'] : []), 'unknown'];
}
/** Wer nach der Kampagne weiterspielt, bekommt noch eine Weile Post. */
function post(s: GameState, x: Saga): void {
  if (x.mailNext === undefined || s.day < x.mailNext || s.exile || !s.countries[s.player].alive || !quiet(s)) return;
  const got = (x.mail ??= []), list = sagaMail(x), id = list[got.length];
  if (!id) { delete x.mailNext; return; }
  got.push({ id, day: s.day }); addStab(s, s.player, MAIL_STAB);
  if (got.length < list.length) x.mailNext = s.day + MAIL_GAP; else delete x.mailNext;
  s.events.push({ type: 'saga', how: 'mail', id });
}
function finishSaga(s: GameState, x: Saga, end: SagaEnd): void {
  x.end = end; delete x.task; delete x.due; delete x.open;
  if (end !== 'zero') { addStab(s, s.player, 15); bump(s, 'sagas'); x.mailNext = s.day + MAIL_FIRST; }
  if (end === 'peace') for (const c of s.countries) if (c.alive && c.id !== s.player && !atWar(s, s.player, c.id)) addRelation(s, s.player, c.id, 15);
  if (end === 'call' || end === 'tick') for (const w of [...s.wars]) if ((w.a === s.player && w.b === x.foe) || (w.b === s.player && w.a === x.foe)) makePeace(s, w.a, w.b); // der Anruf bringt die Waffen zum Schweigen
  s.events.push({ type: 'saga', how: 'end', id: end });
}
/** Ist das eigene Land untergegangen, hält niemand die Nullstunde auf: Auch das ist ein Ende der Geschichte. */
export function sagaFall(s: GameState): void {
  if (s.saga && !s.saga.end) finishSaga(s, s.saga, 'zero');
}
/** Der Spieler wählt in der offenen Szene. */
export function answerSaga(s: GameState, opt: number): boolean {
  const x = s.saga;
  if (!x || !sagaOpen(s) || sagaBlock(s, opt)) return false;
  const q = sagaScene(x.at)!, o = q.opt[opt];
  if (o.fx) applyEffect(s, o.fx, x.foe);
  if (o.tone) x.tone[o.tone]++;
  x.log.push({ id: q.id, opt, day: s.day });
  delete x.open;
  if (sagaRight(x, q.id, opt)) (x.wise ??= []).push(q.id);
  let next = o.next;
  const pal = (q.id === 'plan' || q.id === 'parade') && opt === 2 ? sagaPal(s) : -1; // vor dem Krieg bestimmt, denn der verschiebt Beziehungen
  if (q.id === 'trust') { const who = SUSPECTS[opt]; x.trusted = who; if (who === x.mole) x.leak = true; else clue(s, x, who); }
  else if (q.id === 'bluff' && opt === 0) { x.fate = 'peace'; endTruce(s, s.player, x.foe); s.truces.push({ a: s.player, b: x.foe, until: s.day + 1095 }); }
  else if (q.id === 'bluff' && opt === 2) { x.fate = 'sold'; clue(s, x); }
  else if (q.id === 'archive' && opt === 2) clue(s, x);
  else if (q.id === 'vote') { const c = sagaPrey(s); if (opt === 0 && c >= 0) addRelation(s, s.player, c, WARNED); else if (opt === 1) clue(s, x); }
  else if (q.id === 'rails') { if (opt === 1) thin(s, x.foe, LEAVE); }
  else if (q.id === 'poker') { if (opt === 0) applyEffect(s, { gold: sagaBluff(x) ? POT : STAKE_LOST }, x.foe); else if (opt === 1) clue(s, x); }
  else if (q.id === 'waltz') { if (opt === 1) clue(s, x); }
  else if (q.id === 'empty') { if (opt === 2) clue(s, x); } // wer die Maske abholt, trägt einen Ausweis aus dem Palast
  else if (q.id === 'hour') { if (opt === 0) x.folk = true; else if (opt === 1) x.tape = true; } // die Zeugin hat die Stimme gehört, wie das Band
  else if (q.id === 'wreck') { if (opt === 0) x.tape = true; }
  else if (q.id === 'cipher') { if (opt === 3 || opt === sagaHide(x)) x.code = true; }
  else if (q.id === 'gift') { if (opt === 1) x.bug = true; }
  else if (q.id === 'seven') { x.seven = (['safe', 'spy', 'used'] as const)[opt]; if (opt === 2) clue(s, x); }
  else if (q.id === 'evening') x.pal = SUSPECTS[opt];
  else if (q.id === 'pal' && opt === 0) x.bond = x.pal;
  else if (q.id === 'roofs') { if (opt === 1) clue(s, x); }
  else if (q.id === 'trap') { if (opt < 3) { x.tail = SUSPECTS[opt]; if (x.tail !== x.mole) clue(s, x, x.tail); else s.events.push({ type: 'saga', how: 'hint', id: x.mole }); } }
  else if (q.id === 'caught') { x.fate = (['tried', 'talked', 'serves'] as const)[opt]; if (opt === 1) clue(s, x); }
  else if (q.id === 'bird') { if (opt !== 1) x.bird = true; }
  else if (q.id === 'chess') { if (opt === 0) x.chess = true; }
  else if (q.id === 'fitting') x.mask = (['lion', 'owl', 'fox'] as const)[opt];
  else if ((q.id === 'phone' || q.id === 'trophy' || q.id === 'stars') && x.task) { if (opt === 0) x.task.base--; }
  else if (q.id === 'coats') { if (opt === 3 || opt === sagaCoats(x).hit) clue(s, x); }
  else if (q.id === 'week' && x.task) { if (opt === 3 || opt === sagaWeek(x).hit) x.task.until += REST_DAYS; }
  else if (q.id === 'bells') { if (!sagaRight(x, 'bells', opt)) next = 'end:zero'; } // falsche Zahl am Rad, und der Hammer fällt
  else if (q.id === 'queue') { if (opt === 3 || opt === sagaQueue(x).hit) thin(s, x.foe, CAUGHT); }
  else if (q.id === 'dial') { if (opt < 3 && sagaClick(x, opt)) applyEffect(s, { gold: DIAL }, x.foe); }
  else if (q.id === 'depart' && x.task) { if (opt === 3 || sagaTrain(x, opt) === SAGA_TRAINS[0]) x.task.base--; } // sein Helfer steigt nicht schnell genug aus
  else if (q.id === 'pizza') { if (opt === 0) clue(s, x); } // der Lieferschein aus dem Schloss
  else if (q.id === 'statue') { if (opt === 1) clue(s, x); } // das Mikrofon im Denkmal
  else if (q.id === 'twin' && x.task) { if (opt === 0) { if (x.task.id === 'court') x.task.held = (x.task.held ?? 0) + SIDE_GIFT; else x.task.base--; } }
  else if ((q.id === 'perch' || q.id === 'sketch') && x.task) { if (opt === (q.id === 'perch' ? 0 : 1)) x.task.held = (x.task.held ?? 0) + SIDE_GIFT; }
  else if (q.id === 'stale') { if (opt === 1) x.turned = false; } // der Doppelagent kommt doch noch vor Gericht
  else if (q.id === 'suitcase' && x.task) { if (opt === 0) x.task.base--; else if (opt === 1) x.task.until += CASE_DAYS; }
  else if ((q.id === 'eve' || q.id === 'draft' || q.id === 'clocks' || q.id === 'paint') && x.task) { if (opt === (q.id === 'eve' ? 1 : q.id === 'draft' ? 2 : 0)) x.task.until += REST_DAYS; } // ausgeschlafen geht alles leichter
  else if (q.id === 'poster' && x.task) { if (opt === 0) x.task.base--; } // einer der vierhundert Anrufer hat recht
  else if (q.id === 'robot') { if (opt === 0 && x.task) x.task.until += CASE_DAYS; } // unter den Schränken lag noch mehr
  else if (q.id === 'puzzle') { if (opt === 1) clue(s, x); else if (opt === 2 && x.task) x.task.until += CASE_DAYS; }
  else if (q.id === 'choir' || q.id === 'spa' || q.id === 'icing' || q.id === 'detour' || q.id === 'match' || q.id === 'movers') { if (opt === (q.id === 'movers' ? 0 : 1)) thin(s, x.foe, LEAVE); }
  else if (q.id === 'words' && opt === 0 && x.task) { if (x.task.id === 'light') x.task.held = (x.task.held ?? 0) + SIDE_GIFT; else x.task.base--; } // ein alter Freund meldet sich
  else if (q.id === 'silence') x.fate = 'fled';
  else if (q.id === 'voss') x.voss = (['joined', 'named', 'seized'] as const)[opt];
  else if ((q.id === 'blast' || q.id === 'hearing') && opt < 3) { x.blamed = SUSPECTS[opt]; if (x.blamed === x.mole) x.found = true; else next = 'wrong'; }
  else if (q.id === 'judge') x.turned = opt === 0;
  else if (q.id === 'lie') x.lie = (['place', 'date', 'weak'] as const)[opt];
  else if (q.id === 'trial') { if (opt === 0) x.mercy = true; }
  s.events.push({ type: 'saga', how: 'pick', id: q.id, opt });
  go(s, x, next, q.id === 'brink' ? 1 : PAUSE); // vier Minuten vor Mitternacht wartet niemand drei Wochen
  if (q.id === 'plan' && opt === 1) thin(s, x.foe, SAP);
  else if (q.id === 'parade' && opt === 1) thin(s, x.foe, LEAVE);
  if (pal >= 0 && atWar(s, s.player, x.foe) && !atWar(s, pal, x.foe)) { openWar(s, pal, x.foe).help = s.player; s.events.push({ type: 'callToArms', ally: pal, helps: s.player, against: x.foe }); }
  return true;
}

/** Aufgaben, die gute Tage zählen. */
export const SAGA_DAYS: ReadonlySet<string> = new Set(['vow', 'seize', 'calmly', 'court', 'comb', 'light', 'stand']);
/** Stand der laufenden Aufgabe für die Anzeige; verändert nichts. */
export function sagaProgress(s: GameState): { id: string; have: number; goal: number; left: number } | null {
  const x = s.saga, q = sagaTask(x?.task?.id);
  if (!x || !q) return null;
  const have = x.task!.held ?? (SAGA_DAYS.has(q.id) ? 0 : q.have(s, x));
  return { id: q.id, have: Math.max(0, Math.min(x.task!.goal, have)), goal: x.task!.goal, left: Math.max(0, x.task!.until - s.day) };
}
/** Ab so wenigen Tagen Spielraum mahnt die Geschichte einmal, frühestens nach ebenso vielen Tagen. */
const SOON = 60;
/** Tage, die höchstens noch verloren gehen dürfen: Aufgaben mit guten Tagen brauchen den Rest der Frist selbst. */
const sagaSlack = (s: GameState): number => { const q = sagaProgress(s); return q ? q.left - (SAGA_DAYS.has(q.id) ? q.goal - q.have : 0) : Infinity; };
function remind(s: GameState, x: Saga): void {
  const k = x.task!;
  if (k.soon || s.day - began(k) < SOON || sagaSlack(s) > SOON) return;
  k.soon = true; s.events.push({ type: 'saga', how: 'soon', id: k.id });
}
function interlude(s: GameState, x: Saga): void {
  remind(s, x);
  const side = sideScene(s, x);
  if (side) { x.at = side.id; x.open = true; s.events.push({ type: 'saga', how: 'scene', id: side.id }); }
}
/** Täglich: Szenen öffnen, Aufgaben prüfen. */
export function sagaStep(s: GameState): void {
  const x = s.saga, p = s.player;
  if (x?.end && p >= 0) { post(s, x); return; }
  if (!x || p < 0 || s.result) return;
  if (s.exile || !s.countries[p].alive) return;
  const ch = x.due === undefined ? (sagaScene(x.at) ?? sagaTask(x.at))?.ch : undefined;
  if (ch) x.ch = ch; // Spielstände aus der Zeit mit fünf Kapiteln
  if (x.open) return;
  if (x.due !== undefined) {
    if (s.day < x.due || (!quiet(s) && s.day < x.due + PATIENCE)) return;
    const q = sagaScene(x.at)!;
    delete x.due;
    if (q.ch !== x.ch && !q.during) { x.ch = q.ch; s.events.push({ type: 'saga', how: 'chapter', id: String(q.ch) }); }
    enter(s, x, q.id);
    x.open = true;
    s.events.push({ type: 'saga', how: 'scene', id: q.id });
    return;
  }
  const q = sagaTask(x.task?.id);
  if (!q) return;
  if (WOO.has(q.id)) x.task!.base = Math.min(x.task!.base, COUNT[q.id](s, x)); // kühlt ein alter Freund ab, zählt ein neuer trotzdem
  const have = q.have(s, x), won = have >= x.task!.goal, late = s.day >= x.task!.until;
  if (q.id === 'war') {
    const lost = !won && beaten(s, x);
    if (!won && !late && !lost) { interlude(s, x); return; }
    // Ein Frieden zählt nur als Sieg, wenn das eigene Land gehalten hat; dauert der Krieg zu lang oder geht er verloren, beendet ihn der Zirkel
    if (!won) for (const w of [...s.wars]) if ((w.a === p || w.b === p) && (w.a === x.foe || w.b === x.foe || lost)) makePeace(s, w.a, w.b);
    settle(s, x, q, won && (gone(s, x.foe) || s.stats[p].cells >= 0.97 * (x.land ?? 0)));
  } else if (q.id === 'strike' && !won && !gone(s, x.foe) && !atWar(s, p, x.foe)) settle(s, x, q, false); // Frieden ohne Sieg: Der Zirkel ist entkommen
  else if ((q.id === 'strike' || q.id === 'comb') && !won && beaten(s, x)) { x.task!.down = (x.task!.down ?? 0) + 1; if (late || x.task!.down >= DOWN_DAYS) settle(s, x, q, false); } // eine Hauptstadt lässt sich zurückholen
  else if (won || late) settle(s, x, q, won);
  else {
    delete x.task!.down;
    interlude(s, x);
  }
}
function settle(s: GameState, x: Saga, q: SagaTask, won: boolean): void {
  x.log.push({ id: q.id, opt: won ? 0 : 1, day: s.day });
  if (q.id === 'hunt' && won) x.found = true;
  if (q.id === 'muster' && won) thin(s, x.foe, MUSTER);
  if (q.id === 'vigil' && won) clue(s, x);
  if (q.id === 'bait' && !won) delete x.lie; // Voss hat die Lüge durchschaut
  s.events.push({ type: 'saga', how: won ? 'won' : 'lost', id: q.id });
  // Fällt der Saal zu schnell, war er nur Kulisse, und die Suche nach Voss geht weiter
  const quick = won && q.id === 'strike' && s.day - began(x.task!) < DECOY_DAYS;
  // Ging alles schneller als gedacht, kommt das Zwischenspiel eben danach
  const side = won && !fighting(s) && !x.log.some((l) => l.day >= began(x.task!) && sagaScene(l.id)?.during) ? nextSide(x, q.id, (id) => LOOSE.has(id)) : undefined;
  delete x.task;
  if (side) x.after = q.won;
  go(s, x, side ? side.id : quick ? 'decoy' : won ? q.won : q.lost, LOOSE_GAP);
}
