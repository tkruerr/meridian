// Die Musikstücke von Meridian als Noten. audio.ts spielt sie; hier steht nur, was gespielt wird.
//
// Jede Stimmung hat mehrere Stücke, die sich mit kurzen Pausen abwechseln. Das Meridian-Thema (THEME) klingt auf dem
// Startbildschirm in d-Moll, im Krieg als Marsch und im Goldenen Zeitalter in D-Dur.
import { capitalBesieged, type GameState } from '../sim';

export type Mood = 'peace' | 'war' | 'title' | 'golden' | 'gloom' | 'play' | 'tense' | 'grand' | 'end' | 'lost'; // die letzten fünf nur in Zwischensequenzen, end und lost zum Schluss einer Partie
/** Ton als MIDI-Nummer, Schlag, Länge in Schlägen. */
export type Tune = readonly (readonly [number, number, number])[];
export type Lead = 'flute' | 'horn' | 'strings' | 'reed' | 'pizz';
/** Was unter der Melodie läuft. late: gezupfte Töne erst in der zweiten Hälfte. */
export type Pulse = 'late' | 'pluck' | 'drum' | 'timpani' | 'march' | 'heart' | 'waltz' | 'oompah' | 'tick';
export interface Piece {
  id: string;
  chords: number[][]; // Akkorde als MIDI-Noten, der tiefste Ton zuerst
  scale: number[]; // Vorrat für erfundene Melodien
  sec: number; // so lange dauert ein Akkord
  beats: number; // Schläge je Akkord
  lead: Lead;
  pulse: Pulse;
  dark?: boolean; // dumpfere Flächen
  dry?: boolean; // ganz ohne Flächen
  tune?: readonly Tune[]; // feste Melodie, ein Takt je Akkord; ohne sie erfindet phrase() eine
  rounds: number; // Durchgänge, bis das nächste Stück an der Reihe ist
}

/** Das Meridian-Thema auf dem Startbildschirm, ein Takt je Akkord. */
export const THEME: readonly Tune[] = [
  [[62, 0, 1.5], [65, 1.5, 0.5], [69, 2, 2]], [[70, 0, 1.5], [69, 1.5, 0.5], [65, 2, 2]], [[72, 0, 1.5], [70, 1.5, 0.5], [69, 2, 2]], [[67, 0, 1.5], [69, 1.5, 0.5], [64, 2, 2]],
  [[67, 0, 1.5], [70, 1.5, 0.5], [74, 2, 2]], [[74, 0, 1], [72, 1, 1], [69, 2, 2]], [[70, 0, 1], [69, 1, 1], [67, 2, 1], [65, 3, 1]], [[64, 0, 2], [61, 2, 2]],
];

const DORIAN = [62, 64, 65, 67, 69, 71, 72, 74, 76], A_MINOR = [57, 59, 60, 62, 64, 65, 68, 69, 71];
export const PIECES: Record<Mood, readonly Piece[]> = {
  title: [
    { id: 'meridian', sec: 4.8, beats: 4, lead: 'horn', pulse: 'timpani', rounds: 1, tune: THEME, scale: [61, 62, 64, 65, 67, 69, 70, 72, 74],
      chords: [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64], [43, 50, 58, 62], [50, 57, 62, 65], [46, 53, 58, 62], [45, 52, 57, 61]] }, // Dm · B♭ · F · C · Gm · Dm · B♭ · A
  ],
  peace: [
    { id: 'land', sec: 9, beats: 4, lead: 'flute', pulse: 'late', rounds: 2, scale: DORIAN,
      chords: [[50, 57, 60, 64], [46, 53, 57, 62], [53, 57, 60, 64], [48, 55, 59, 64], [43, 55, 59, 62], [45, 52, 60, 64], [46, 53, 58, 62], [45, 52, 57, 62]] },
    { id: 'waltz', sec: 5.4, beats: 6, lead: 'reed', pulse: 'waltz', rounds: 2, scale: [60, 62, 64, 65, 67, 69, 70, 72, 74], // Walzer in F-Dur
      chords: [[41, 53, 57, 60], [40, 52, 55, 60], [50, 53, 57, 62], [46, 53, 58, 62], [41, 53, 57, 60], [43, 50, 58, 62], [48, 55, 58, 64], [41, 53, 57, 60]],
      tune: [[[72, 0, 2], [69, 2, 1], [65, 3, 3]], [[67, 0, 2], [64, 2, 1], [67, 3, 3]], [[69, 0, 2], [74, 2, 1], [69, 3, 3]], [[70, 0, 2], [69, 2, 1], [65, 3, 3]],
        [[72, 0, 2], [77, 2, 1], [72, 3, 3]], [[74, 0, 2], [72, 2, 1], [70, 3, 3]], [[67, 0, 2], [70, 2, 1], [64, 3, 3]], [[65, 0, 6]]] },
    { id: 'fields', sec: 6, beats: 4, lead: 'flute', pulse: 'pluck', rounds: 3, scale: [62, 64, 66, 67, 69, 71, 72, 74, 76], // G-Dur
      chords: [[43, 55, 59, 62], [42, 54, 57, 62], [40, 52, 55, 59], [48, 55, 60, 64], [43, 55, 59, 62], [47, 54, 59, 62], [48, 55, 60, 64], [50, 57, 62, 66]] },
    { id: 'harbor', sec: 5, beats: 6, lead: 'strings', pulse: 'waltz', rounds: 2, scale: [60, 62, 63, 65, 67, 69, 70, 72, 74], // schaukelt in B-Dur
      chords: [[46, 53, 58, 62], [41, 53, 57, 60], [43, 50, 58, 62], [51, 58, 63, 67], [48, 55, 60, 63], [41, 53, 57, 60], [51, 58, 63, 67], [46, 53, 58, 62]],
      tune: [[[70, 0, 2], [74, 2, 1], [77, 3, 3]], [[72, 0, 2], [69, 2, 1], [65, 3, 3]], [[70, 0, 2], [67, 2, 1], [74, 3, 3]], [[75, 0, 1], [74, 1, 1], [72, 2, 1], [70, 3, 3]],
        [[72, 0, 2], [75, 2, 1], [67, 3, 3]], [[69, 0, 1], [70, 1, 1], [72, 2, 1], [65, 3, 3]], [[67, 0, 2], [70, 2, 1], [63, 3, 3]], [[62, 0, 3], [70, 3, 3]]] },
    { id: 'hearth', sec: 8, beats: 4, lead: 'reed', pulse: 'late', rounds: 2, scale: [60, 62, 64, 65, 67, 69, 71, 72, 74], // ruhiger Abend in C-Dur
      chords: [[48, 55, 60, 64], [40, 52, 55, 59], [41, 53, 57, 60], [45, 52, 57, 60], [50, 57, 62, 65], [43, 55, 59, 62], [41, 53, 57, 60], [48, 55, 60, 64]] },
  ],
  war: [
    { id: 'front', sec: 9, beats: 4, lead: 'flute', pulse: 'drum', dark: true, rounds: 2, scale: A_MINOR,
      chords: [[45, 52, 55, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 56], [50, 57, 62, 65], [45, 52, 57, 60], [41, 53, 57, 60], [40, 52, 56, 59]] },
    { id: 'march', sec: 4, beats: 4, lead: 'horn', pulse: 'march', dark: true, rounds: 3, scale: [61, 62, 64, 65, 67, 69, 70, 72, 74], // das Thema als Marsch
      chords: [[50, 57, 62, 65], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 65], [43, 50, 58, 62], [45, 52, 57, 61], [50, 57, 62, 65]],
      tune: [[[62, 0, 1.5], [65, 1.5, 0.5], [69, 2, 2]], [[69, 0, 1], [67, 1, 1], [65, 2, 2]], [[70, 0, 1.5], [69, 1.5, 0.5], [65, 2, 2]], [[67, 0, 1], [65, 1, 1], [64, 2, 2]],
        [[62, 0, 1.5], [65, 1.5, 0.5], [69, 2, 2]], [[74, 0, 2], [70, 2, 2]], [[69, 0, 1], [67, 1, 1], [64, 2, 2]], [[62, 0, 4]]] },
    { id: 'night', sec: 8, beats: 4, lead: 'strings', pulse: 'heart', dark: true, rounds: 2, scale: [59, 60, 63, 64, 66, 67, 69, 71, 72], // lange Nacht in e-Moll
      chords: [[40, 52, 55, 59], [48, 52, 55, 60], [45, 52, 57, 60], [47, 54, 59, 63], [40, 52, 55, 59], [43, 55, 59, 62], [45, 52, 57, 60], [47, 54, 59, 63]] },
    { id: 'convoy', sec: 4.4, beats: 4, lead: 'horn', pulse: 'timpani', dark: true, rounds: 3, scale: [60, 62, 63, 65, 66, 67, 69, 70, 72, 74], // schwere Kolonne in g-Moll
      chords: [[43, 50, 58, 62], [51, 58, 63, 67], [41, 53, 57, 60], [50, 57, 62, 66], [43, 50, 58, 62], [48, 55, 60, 63], [50, 57, 62, 66], [43, 50, 58, 62]],
      tune: [[[67, 0, 2], [70, 2, 1], [67, 3, 1]], [[70, 0, 1.5], [67, 1.5, 0.5], [63, 2, 2]], [[65, 0, 1], [67, 1, 1], [69, 2, 2]], [[69, 0, 1], [66, 1, 1], [62, 2, 2]],
        [[74, 0, 2], [70, 2, 2]], [[72, 0, 1.5], [70, 1.5, 0.5], [67, 2, 2]], [[69, 0, 1], [72, 1, 1], [66, 2, 2]], [[67, 0, 4]]] },
  ],
  golden: [
    { id: 'glory', sec: 4.8, beats: 4, lead: 'horn', pulse: 'pluck', rounds: 2, scale: [62, 64, 66, 67, 69, 71, 73, 74, 76], // das Thema in D-Dur
      chords: [[50, 57, 62, 66], [43, 55, 59, 62], [47, 54, 59, 62], [45, 52, 57, 61], [40, 52, 55, 59], [50, 57, 62, 66], [43, 55, 59, 62], [45, 52, 57, 61]],
      tune: [[[62, 0, 1.5], [66, 1.5, 0.5], [69, 2, 2]], [[71, 0, 1.5], [69, 1.5, 0.5], [67, 2, 2]], [[74, 0, 1.5], [73, 1.5, 0.5], [71, 2, 2]], [[69, 0, 1.5], [71, 1.5, 0.5], [64, 2, 2]],
        [[67, 0, 1.5], [71, 1.5, 0.5], [76, 2, 2]], [[74, 0, 1], [73, 1, 1], [69, 2, 2]], [[71, 0, 1], [69, 1, 1], [67, 2, 2]], [[69, 0, 2], [73, 2, 2]]] },
    { id: 'jubilee', sec: 4.4, beats: 6, lead: 'strings', pulse: 'waltz', rounds: 3, scale: [62, 64, 66, 67, 69, 71, 72, 74, 76], // Festwalzer in G-Dur
      chords: [[43, 55, 59, 62], [50, 57, 62, 66], [40, 52, 55, 59], [48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [50, 57, 62, 66], [43, 55, 59, 62]],
      tune: [[[74, 0, 3], [71, 3, 3]], [[69, 0, 2], [71, 2, 1], [74, 3, 3]], [[76, 0, 2], [74, 2, 1], [71, 3, 3]], [[72, 0, 2], [71, 2, 1], [67, 3, 3]],
        [[71, 0, 2], [74, 2, 1], [79, 3, 3]], [[76, 0, 2], [74, 2, 1], [72, 3, 3]], [[69, 0, 2], [72, 2, 1], [66, 3, 3]], [[67, 0, 6]]] },
  ],
  gloom: [
    { id: 'ashes', sec: 8, beats: 4, lead: 'strings', pulse: 'heart', dark: true, rounds: 2, scale: [59, 60, 62, 63, 65, 67, 68, 70, 71, 72], // c-Moll
      chords: [[48, 55, 60, 63], [44, 51, 56, 60], [41, 53, 56, 60], [43, 50, 55, 59], [48, 55, 60, 63], [51, 58, 63, 67], [44, 51, 56, 60], [43, 50, 55, 59]],
      tune: [[[67, 0, 2], [65, 2, 1], [63, 3, 1]], [[60, 0, 4]], [[65, 0, 2], [63, 2, 1], [60, 3, 1]], [[59, 0, 4]], [[67, 0, 2], [72, 2, 2]], [[70, 0, 2], [67, 2, 2]], [[68, 0, 1], [67, 1, 1], [63, 2, 2]], [[62, 0, 4]]] },
    { id: 'homesick', sec: 7, beats: 4, lead: 'reed', pulse: 'late', dark: true, rounds: 2, scale: A_MINOR,
      chords: [[45, 52, 57, 60], [40, 52, 55, 59], [41, 53, 57, 60], [48, 55, 60, 64], [50, 57, 62, 65], [45, 52, 57, 60], [40, 52, 56, 59], [45, 52, 57, 60]] },
  ],
  play: [
    { id: 'tiptoe', sec: 2.2, beats: 4, lead: 'pizz', pulse: 'oompah', dry: true, rounds: 3, scale: [67, 69, 71, 72, 74, 76, 77, 79], // C-Dur
      chords: [[48, 55, 60, 64], [45, 52, 57, 60], [50, 57, 62, 65], [43, 55, 59, 62], [48, 55, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [48, 55, 60, 64]],
      tune: [[[72, 0, 0.5], [76, 0.5, 0.5], [79, 1, 1], [76, 2, 1], [72, 3, 1]], [[69, 0, 0.5], [72, 0.5, 0.5], [76, 1, 1], [72, 2, 2]], [[74, 0, 0.5], [77, 0.5, 0.5], [74, 1, 1], [69, 2, 2]], [[71, 0, 1], [74, 1, 1], [67, 2, 2]],
        [[72, 0, 0.5], [76, 0.5, 0.5], [79, 1, 1], [76, 2, 2]], [[77, 0, 1], [76, 1, 0.5], [74, 1.5, 0.5], [72, 2, 2]], [[74, 0, 0.5], [72, 0.5, 0.5], [71, 1, 1], [67, 2, 2]], [[72, 0, 1], [67, 1, 1], [72, 2, 2]]] },
    { id: 'stroll', sec: 2.5, beats: 4, lead: 'reed', pulse: 'oompah', dry: true, rounds: 3, scale: [64, 66, 67, 69, 71, 72, 74, 76], // G-Dur
      chords: [[43, 55, 59, 62], [50, 57, 62, 66], [40, 52, 55, 59], [48, 55, 60, 64], [43, 55, 59, 62], [48, 55, 60, 64], [50, 57, 62, 66], [43, 55, 59, 62]],
      tune: [[[67, 0, 1], [71, 1, 0.5], [69, 1.5, 0.5], [67, 2, 1], [74, 3, 1]], [[69, 0, 1], [66, 1, 1], [69, 2, 2]], [[71, 0, 1], [67, 1, 1], [64, 2, 2]], [[72, 0, 1], [71, 1, 0.5], [69, 1.5, 0.5], [67, 2, 2]],
        [[74, 0, 0.5], [71, 0.5, 0.5], [74, 1, 1], [71, 2, 2]], [[76, 0, 1], [72, 1, 1], [67, 2, 2]], [[74, 0, 1], [72, 1, 0.5], [71, 1.5, 0.5], [69, 2, 2]], [[67, 0, 4]]] },
  ],
  grand: [
    { id: 'minuet', sec: 2.1, beats: 3, lead: 'flute', pulse: 'waltz', dry: true, rounds: 3, scale: [62, 64, 66, 67, 69, 71, 73, 74, 76], // Menuett in D-Dur für Empfänge und Verhandlungen
      chords: [[50, 57, 62, 66], [43, 55, 59, 62], [45, 52, 57, 61], [50, 57, 62, 66], [47, 54, 59, 62], [40, 52, 55, 59], [45, 52, 57, 61], [50, 57, 62, 66]],
      tune: [[[74, 0, 1], [69, 1, 1], [66, 2, 1]], [[71, 0, 1], [69, 1, 0.5], [67, 1.5, 0.5], [71, 2, 1]], [[69, 0, 1], [73, 1, 1], [76, 2, 1]], [[74, 0, 2], [69, 2, 1]],
        [[71, 0, 1], [74, 1, 1], [71, 2, 1]], [[67, 0, 1], [71, 1, 0.5], [69, 1.5, 0.5], [67, 2, 1]], [[69, 0, 1], [67, 1, 1], [64, 2, 1]], [[62, 0, 3]]] },
    { id: 'gavotte', sec: 2.6, beats: 4, lead: 'reed', pulse: 'pluck', dry: true, rounds: 3, scale: [64, 65, 67, 69, 70, 72, 74, 76, 77], // Gavotte in F-Dur
      chords: [[41, 53, 57, 60], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [43, 50, 58, 62], [48, 55, 60, 64], [41, 53, 57, 60]],
      tune: [[[69, 0, 1], [72, 1, 1], [77, 2, 1], [72, 3, 1]], [[76, 0, 1], [74, 1, 0.5], [72, 1.5, 0.5], [67, 2, 2]], [[74, 0, 1], [69, 1, 1], [65, 2, 2]], [[70, 0, 0.5], [72, 0.5, 0.5], [74, 1, 1], [70, 2, 2]],
        [[72, 0, 1], [69, 1, 1], [65, 2, 2]], [[70, 0, 1], [69, 1, 0.5], [67, 1.5, 0.5], [74, 2, 2]], [[72, 0, 1], [70, 1, 1], [64, 2, 2]], [[65, 0, 4]]] },
  ],
  end: [
    { id: 'homecoming', sec: 5, beats: 4, lead: 'horn', pulse: 'timpani', rounds: 2, scale: [61, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79], // das Thema kommt in D-Dur nach Hause
      chords: [[50, 57, 62, 66], [45, 52, 57, 61], [47, 54, 59, 62], [42, 54, 57, 61], [43, 55, 59, 62], [50, 57, 62, 66], [40, 52, 55, 59], [45, 52, 57, 61], [43, 55, 59, 62], [50, 57, 62, 66]],
      tune: [[[62, 0, 1.5], [66, 1.5, 0.5], [69, 2, 2]], [[76, 0, 1.5], [73, 1.5, 0.5], [69, 2, 2]], [[71, 0, 1.5], [74, 1.5, 0.5], [78, 2, 2]], [[73, 0, 1], [71, 1, 1], [69, 2, 2]],
        [[71, 0, 1.5], [69, 1.5, 0.5], [67, 2, 2]], [[69, 0, 1], [74, 1, 1], [78, 2, 2]], [[79, 0, 1], [76, 1, 1], [71, 2, 2]], [[73, 0, 2], [76, 2, 2]], [[74, 0, 1.5], [71, 1.5, 0.5], [67, 2, 2]], [[74, 0, 4]]] },
  ],
  lost: [
    { id: 'candle', sec: 7, beats: 4, lead: 'strings', pulse: 'heart', dark: true, rounds: 2, scale: [61, 62, 64, 65, 67, 69, 70, 72, 74], // das Thema verklingt in d-Moll
      chords: [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [45, 52, 57, 61], [50, 57, 62, 65], [43, 50, 58, 62], [45, 52, 57, 61], [50, 57, 62, 65]],
      tune: [[[69, 0, 2], [65, 2, 2]], [[67, 0, 3], [64, 3, 1]], [[65, 0, 2], [62, 2, 2]], [[61, 0, 4]],
        [[69, 0, 1.5], [70, 1.5, 0.5], [74, 2, 2]], [[70, 0, 2], [67, 2, 2]], [[69, 0, 1], [67, 1, 1], [64, 2, 2]], [[62, 0, 4]]] },
  ],
  tense: [
    { id: 'wire', sec: 6, beats: 8, lead: 'strings', pulse: 'tick', dark: true, rounds: 2, scale: [61, 62, 64, 65, 67, 69, 70, 72, 74], // d-Moll
      chords: [[50, 57, 62, 65], [50, 57, 62, 65], [46, 53, 58, 62], [45, 52, 57, 61], [50, 57, 62, 65], [43, 50, 58, 62], [40, 52, 55, 58], [45, 52, 57, 61]] },
    { id: 'footsteps', sec: 5, beats: 8, lead: 'pizz', pulse: 'tick', dark: true, rounds: 2, scale: A_MINOR, // a-Moll, gezupft
      chords: [[45, 52, 57, 60], [45, 52, 57, 60], [41, 53, 57, 60], [40, 52, 56, 59], [45, 52, 57, 60], [50, 57, 62, 65], [41, 53, 57, 60], [40, 52, 56, 59]] },
  ],
};
/** Heitere, spannende und feierliche Szenen haben eigene Musik; in allen anderen läuft die der Lage leise weiter. Namen wie in Shot (filmset.ts). */
const SCENES: Partial<Record<Mood, string>> = {
  play: 'roof rope raft haggle geese conga maze pong mosaic gridlock paddock orchard anagram canteen vitrine pet golf atlas zodiac sale penpal floats climb visitor tug train town sock soda snowball sheep salon ribbon rat race prank praline photo parcel pancake movie marbles magic loaf lion kick junction gourd four feast fair egg dog curl cup crest crane coon cogs circus cheek cake boat bike barter balloon arena angling quiz seek scent sweep premiere quest tour lander parting:no1 parting:no2 parting:no3 echo:f1 echo:f2 echo:f3 echo:f4 echo:h2 match',
  tense: 'sneak shadow safe countdown dud heist hunt coup crisis cell plot blaze flee dark incog outage lineup cipher shred salvo caper bluff phone veil fake lanes intern op stash tipoff nabbed',
  grand: 'table deal hall council signing palace arrival evening album museum newyear midnight moment:p moment:a carpet:w bows:1 bows:2 bows:3 bows:4 daybreak:y daybreak:p overlord parting:friend parting:peace parting:fund parting:ally parting:bye1 parting:bye2 echo:g1 echo:g2 echo:g3 entrance accord poll champs liftoff:o_sat liftoff:o_human liftoff:o_lab',
};
const BY_SCENE = new Map<string, Mood>(Object.entries(SCENES).flatMap(([m, l]) => l.split(' ').map((k) => [k, m as Mood] as const)));
export const sceneMood = (shot: string): Mood | null => BY_SCENE.get(shot) ?? BY_SCENE.get(shot.replace(/\d+$/, '')) ?? BY_SCENE.get(shot.split(':')[0]) ?? null; // 'moment:p' gilt für p1, p2 …
export const midiHz = (m: number): number => 440 * 2 ** ((m - 69) / 12);

export interface Note { m: number; at: number; dur: number }
/** Rhythmen erfundener Melodien in Sechsteln eines Akkords: jede endet auf einem langen Ton. */
const RHYTHMS = [[1, 1.5, 2, 3], [1, 2, 2.5, 3, 4], [1.5, 2, 3], [0.5, 1, 2, 3.5]];
/**
 * Eine kurze Melodie zum Akkord: Sie beginnt nahe dem letzten Ton, geht in kleinen Schritten und endet auf einem Akkordton.
 * Töne, die sich mit dem Akkord reiben (ein Halbton daneben), lässt sie aus. sec: Dauer des Akkords.
 */
export function phrase(chord: number[], scale: number[], from: number, rnd: () => number = Math.random, sec = 9): Note[] {
  const pc = new Set(chord.map((m) => m % 12)), rub = (m: number) => !pc.has(m % 12) && (pc.has((m + 1) % 12) || pc.has((m + 11) % 12));
  const ok = scale.filter((m) => !rub(m)), home = ok.filter((m) => pc.has(m % 12)), k6 = sec / 6;
  const near = (list: number[], x: number) => list.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), list[0]);
  if (!home.length) return [];
  const beat = RHYTHMS[Math.floor(rnd() * RHYTHMS.length)], dir = rnd() < 0.5 ? 1 : -1;
  let i = ok.indexOf(near(home, from));
  return beat.map((at, k) => {
    const last = k === beat.length - 1;
    if (k) i += (k * 2 <= beat.length ? dir : -dir) * (rnd() < 0.25 ? 2 : 1); // erst weg, dann zurück
    i = Math.max(0, Math.min(ok.length - 1, i));
    return { m: last ? near(home, ok[i]) : ok[i], at: at * k6, dur: last ? k6 * 2.4 : (beat[k + 1] - at) * k6 + 0.9 };
  });
}

/** Pause zwischen zwei Stücken in Sekunden: Stille gehört dazu, sonst ermüdet die Musik. */
export const BREATH = 7;
/** Welche Musik zur Lage passt: Not geht vor Krieg, Krieg vor Glanz. */
export function moodFor(s: GameState): Mood {
  const p = s.player;
  if (p < 0) return 'peace';
  const c = s.countries[p];
  if (s.exile || !c.alive) return 'gloom';
  if (s.wars.some((w) => w.a === p || w.b === p)) return s.owner[c.capital] !== p || capitalBesieged(s, p) ? 'gloom' : 'war';
  return s.golden?.cur && (s.golden.until ?? 0) > s.day ? 'golden' : 'peace';
}
