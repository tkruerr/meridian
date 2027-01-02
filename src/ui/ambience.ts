// Umgebungsklang: Was man auf der Karte sieht, hört man leise. Hier entsteht nur die Mischung, den Klang macht audio.ts.
import type { FaunaKind } from '../render/fauna';

/** Lautstärken von 0 bis 1. Meer, Wind, Regen, Schneewind und Stadt laufen durch, der Rest sind einzelne Rufe. */
export interface Scene { sea: number; wind: number; rain: number; snow: number; town: number; front: number; birds: number; jungle: number; bugs: number; gulls: number; crowd: number; fire: number; clock: number }
export const SILENCE: Scene = { sea: 0, wind: 0, rain: 0, snow: 0, town: 0, front: 0, birds: 0, jungle: 0, bugs: 0, gulls: 0, crowd: 0, fire: 0, clock: 0 };
/**
 * Was gerade im Bild ist. sea, green, desert, jungle: Anteile der Fläche; rain: dichteste Wolke, Schnee zählt nicht; fights: Gefechte;
 * lat: Breite der Bildmitte; season: 1 im tiefsten Winter des Nordens, -1 im Sommer; people: größte Stadt im Bild in Tsd. Einwohnern.
 */
export interface Sight { scale: number; sea: number; rain: number; fights: number; green: number; desert: number; jungle: number; lat: number; season: number; people: number; herd: FaunaKind | '' }

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Aus der Ferne trägt der Wind, aus der Nähe hört man Brandung, Regen, Tiere und die Front. */
export function mix({ scale, sea, rain, fights, green, desert, jungle, lat, season, people }: Sight): Scene {
  const near = clamp((scale - 0.7) / 3.3), close = clamp((scale - 1.5) / 2), wet = clamp(rain), winter = season * (lat < 0 ? -1 : 1), far = Math.abs(lat);
  const cold = clamp((far - 52 + 12 * winter) / 12);
  const front = fights > 0 ? clamp(0.35 + fights * 0.13) * clamp((scale - 0.5) / 2.5) : 0;
  const calm = close * (1 - 0.8 * wet) * (1 - 0.8 * clamp(front)); // bei Regen und Geschützfeuer schweigen die Tiere
  return {
    sea: clamp(sea * 1.3) * near,
    wind: (0.55 * (1 - near) + 0.25 * near * (1 - clamp(sea))) * (1 - 0.6 * cold * near),
    rain: wet * clamp((scale - 0.9) / 2),
    snow: cold * near * (1 - 0.7 * clamp(sea)),
    town: clamp((people - 800) / 6000) * clamp((scale - 2.5) / 2.5),
    front,
    birds: clamp(green * 1.6) * (1 - cold) * calm,
    jungle: clamp(jungle * 2) * calm,
    bugs: clamp((green + desert) * 1.4) * clamp((38 - far) / 12) * clamp(0.6 - winter) * calm,
    crowd: 0, fire: 0, clock: 0, // nur in Szenen
    gulls: 4 * clamp(sea) * (1 - clamp(sea)) * (1 - cold) * calm, // Küste, nicht offenes Meer
  };
}

/** Umgebung zu gezeichneten Szenen auf dem Startbildschirm und in Filmen. Namen wie in SceneKind (scenes.ts) und Shot (filmset.ts); 'Name:Bild' gilt nur für ein Bild davon. */
const AIR: Record<string, Partial<Scene>> = {
  land: { wind: 0.4, birds: 0.5 }, sea: { sea: 0.8, gulls: 0.4 }, air: { wind: 1 }, winter: { snow: 0.9 }, beach: { sea: 0.9, front: 0.4 }, shield: { wind: 0.4, bugs: 0.5 }, desert: { wind: 0.8 },
  deep: { sea: 0.45 }, drop: { wind: 0.9 }, strait: { sea: 0.7, gulls: 0.7 }, fort: { wind: 0.5, front: 0.3 },
  dawn: { birds: 0.9 }, nuke: { wind: 0.7, front: 0.8 }, parade: { town: 0.8 }, defeat: { wind: 0.7, rain: 0.4 }, flood: { rain: 1, sea: 0.5 }, revolt: { town: 1 }, vote: { town: 0.6 }, city: { town: 0.7, birds: 0.3 }, ice: { snow: 1 },
  battle: { front: 0.9 }, visit: { birds: 0.3 }, dive: { sea: 0.5 }, raft: { sea: 0.7 }, boat: { sea: 0.7, gulls: 0.4 }, angling: { sea: 0.4, birds: 0.6 }, floe: { snow: 0.6, sea: 0.4 }, dog: { birds: 0.3, wind: 0.3 },
  sheep: { birds: 0.6 }, geese: { birds: 0.6 }, bike: { birds: 0.6, wind: 0.2 }, golf: { birds: 0.8 }, balloon: { wind: 0.6, birds: 0.3 }, climb: { wind: 0.9 }, rope: { wind: 0.6 }, roof: { wind: 0.4, town: 0.5 }, snowball: { snow: 0.4 }, curl: { snow: 0.3 },
  arrival: { wind: 0.5 }, square: { town: 0.9, birds: 0.2 }, soapbox: { town: 0.7, birds: 0.3 }, podium: { town: 0.8 }, ramp: { town: 0.7 }, fireworks: { town: 0.9 }, newyear: { town: 0.7, snow: 0.2 }, wall: { wind: 0.5, birds: 0.2 }, tower: { wind: 0.6, town: 0.4 },
  seek: { birds: 0.6 }, scent: { birds: 0.6 }, sweep: { wind: 0.4, bugs: 0.3 }, tour: { birds: 0.4, wind: 0.2 }, trip: { sea: 0.4, birds: 0.3 }, drake: { wind: 0.6 }, cargo: { wind: 0.7 }, span: { wind: 0.3, birds: 0.4 },
  cave: { jungle: 0.2 }, lion: { bugs: 0.7, birds: 0.2 }, hunt: { jungle: 0.8, bugs: 0.4 }, photo: { bugs: 0.5, birds: 0.4 }, lamp: { sea: 0.8, wind: 0.5 }, bridge: { wind: 0.4, birds: 0.2 }, flee: { bugs: 0.4, wind: 0.3 }, homeward: { wind: 0.4 },
  phone: { clock: 0.5 }, plot: { fire: 0.6 }, cell: { clock: 0.4 }, ballot: { crowd: 0.5 }, table: { clock: 0.35 }, leave: { clock: 0.5 }, council: { crowd: 0.45 },
  lead: { fire: 0.7 }, feast: { crowd: 0.6 }, outage: { town: 0.4, wind: 0.3 }, blaze: { fire: 1, wind: 0.5 }, rat: { birds: 0.6 }, train: { wind: 0.3, birds: 0.4 }, sock: { crowd: 0.4 },
  coin: { clock: 0.5 }, veil: { wind: 0.4, birds: 0.3 }, glyph: { jungle: 0.4 }, quiz: { crowd: 0.35 }, still: { snow: 0.5, fire: 0.4 }, egg: { birds: 0.8 }, gourd: { crowd: 0.6, birds: 0.3 },
  soda: { sea: 0.6, gulls: 0.4 }, fair: { crowd: 0.8 }, junction: { wind: 0.3, birds: 0.3 }, conga: { crowd: 0.7 }, maze: { birds: 0.4, bugs: 0.3 }, pong: { crowd: 0.6 }, mosaic: {}, gridlock: { crowd: 0.4 }, paddock: { birds: 0.5 }, orchard: { birds: 0.5, crowd: 0.3 }, anagram: { wind: 0.5, crowd: 0.3 }, canteen: { fire: 0.6, crowd: 0.4, bugs: 0.2 }, suitcase: { clock: 0.4 }, atlas: { clock: 0.4 },
  passes: { crowd: 0.4 }, tug: { crowd: 0.6, bugs: 0.3 }, race: { crowd: 0.9 }, tick: { clock: 1 }, salon: { clock: 0.35 }, newsroom: { crowd: 0.4, clock: 0.4 }, court: { crowd: 0.3, clock: 0.3 },
  sale: { crowd: 0.5 }, shadow: { crowd: 0.25 }, zodiac: { bugs: 0.3, wind: 0.2 }, magic: { crowd: 0.4 }, incog: { town: 0.4, crowd: 0.6 }, premiere: { crowd: 0.4 }, barter: { crowd: 0.8 },
  dark: { wind: 0.3, bugs: 0.3 }, circus: { crowd: 0.7 }, morse: { wind: 0.6, fire: 0.4 }, dud: { birds: 0.3, wind: 0.2 }, pancake: { birds: 0.3, clock: 0.3 }, penpal: { fire: 0.4, wind: 0.2 }, radio: { bugs: 0.3, wind: 0.2 },
  coup: { town: 0.7 }, hall: { crowd: 0.8 }, coon: { clock: 0.6 }, safe: { clock: 0.4 }, cipher: { clock: 0.3 }, museum: { rain: 0.4 }, crane: { wind: 0.5 },
  tvduel: { crowd: 0.3 }, kick: { crowd: 1 }, lanes: { sea: 0.6 }, sneak: { bugs: 0.4 }, proving: { wind: 0.3 }, crest: { clock: 0.3 }, cup: { crowd: 0.5 },
  loaf: { town: 0.3, birds: 0.3 }, salvo: { wind: 0.3 }, 'parting:friend': { birds: 0.8 }, 'parting:peace': { birds: 0.8 }, 'parting:fund': { birds: 0.5 }, 'parting:ally': { bugs: 0.4, wind: 0.2 }, 'parting:no1': { clock: 0.4 },
  'parting:no2': { clock: 0.7 }, 'parting:no3': { bugs: 0.4, wind: 0.2 }, 'parting:bye1': { clock: 0.4 }, 'parting:bye2': { crowd: 0.4 }, 'midnight:1': { crowd: 0.6, clock: 0.8 }, 'midnight:2': { crowd: 0.7 }, 'midnight:3': { crowd: 0.4, snow: 0.4, sea: 0.3 },
  'midnight:4': { town: 0.5, clock: 0.8, snow: 0.2 }, 'echo:f1': { town: 0.4, gulls: 0.4 }, 'echo:f2': { wind: 0.7 }, 'echo:f3': { crowd: 0.3 }, 'echo:f4': { clock: 0.7 }, 'echo:g1': { crowd: 0.3, bugs: 0.4 }, 'echo:g2': { clock: 0.5, fire: 0.3 },
  'echo:g3': { crowd: 0.4, birds: 0.2 }, 'echo:h1': { crowd: 0.3, clock: 0.3 }, 'echo:h2': { crowd: 0.6 }, 'echo:h3': { crowd: 1, town: 0.5 },
  'conquest:c1': { sea: 0.2 }, 'conquest:c2': { fire: 0.6, clock: 0.3 }, 'conquest:c3': { clock: 0.4 }, 'conquest:c4': { clock: 0.6 }, 'conquest:c5': { wind: 0.5, birds: 0.4 }, 'conquest:e1': { crowd: 0.4, birds: 0.4 }, 'conquest:e2': { sea: 0.35, birds: 0.6 }, 'conquest:e3': { town: 0.6, wind: 0.2 }, 'conquest:e4': { clock: 0.4 }, 'conquest:m1': { clock: 0.5 }, 'conquest:m2': { crowd: 0.35 },
  'rally:0': { crowd: 0.8, town: 0.5 }, 'rally:1': { crowd: 0.5, birds: 0.5 }, 'rally:2': { sea: 0.5, gulls: 0.8, crowd: 0.4 }, 'rally:3': { crowd: 1 }, 'rally:4': { rain: 0.6, town: 0.5, crowd: 0.3 }, 'rally:5': { crowd: 0.5, birds: 0.5 },
  'signing:1': { sea: 0.4, birds: 0.4 }, 'signing:2': { crowd: 0.9 }, 'signing:3': { rain: 0.9 }, 'signing:4': { fire: 0.4, clock: 0.5 }, 'signing:5': { birds: 0.7 }, 'signing:6': { wind: 0.4 }, 'signing:7': { birds: 0.4, wind: 0.3 },
  'op:blitz': { wind: 0.4, front: 0.4 }, 'op:barrage': { front: 1 }, 'op:laststand': { wind: 0.3, front: 0.6 }, 'op:regroup': { fire: 0.8, bugs: 0.3 }, 'op:ambush': { birds: 0.4, bugs: 0.3 }, 'op:airlift': { wind: 0.7 }, 'op:partisans': { bugs: 0.6 }, 'op:feint': { wind: 0.4 },
  'caper:steal': { clock: 0.7 }, 'caper:unrest': { crowd: 0.7 }, 'caper:smear': { town: 0.5 }, 'tiding:strike': { crowd: 0.3, birds: 0.2 }, 'tiding:mine': { wind: 0.4, birds: 0.3 }, 'tiding:base': { crowd: 0.6 }, 'tiding:refuse': { clock: 0.7 }, 'tiding:calm': { town: 0.3, birds: 0.4 }, 'tiding:gift': { birds: 0.5 },
  'upshot:joy': { crowd: 0.8, bugs: 0.2 }, 'upshot:anger': { rain: 0.7, crowd: 0.8 }, 'upshot:spent': { clock: 0.4 }, 'upshot:recruits': { crowd: 0.6 }, 'upshot:leave': { birds: 0.6 }, 'upshot:build': { town: 0.4, wind: 0.3 }, 'upshot:friends': { birds: 0.6 }, 'upshot:cold': { snow: 0.7 }, 'upshot:worry': { town: 0.6, crowd: 0.3 }, 'upshot:calm': { sea: 0.3, birds: 0.4, bugs: 0.3 }, 'upshot:bread': { crowd: 0.5, town: 0.3 }, 'upshot:loot': { town: 0.3, wind: 0.3 }, 'upshot:guns': { wind: 0.3 }, 'upshot:spirit': { fire: 0.8, crowd: 0.5 },
  'exact:appeal': { clock: 0.4, fire: 0.3 }, 'exact:cells': { fire: 0.5 }, 'exact:arms': { wind: 0.4 }, 'exact:sabotage': { bugs: 0.5, wind: 0.2 }, tale: { wind: 0.3, birds: 0.3 },
  'moment:w0': { clock: 1 }, 'moment:w1': { wind: 0.3, crowd: 0.4 }, 'moment:w2': { clock: 0.5 }, 'moment:w3': { clock: 0.4 }, 'moment:w4': { wind: 0.5, town: 0.3 }, 'moment:p0': { birds: 0.5 }, 'moment:p1': { birds: 0.7 }, 'moment:p2': { birds: 0.7 }, 'moment:p3': { town: 1 }, 'moment:p4': { birds: 0.6, wind: 0.2 }, 'moment:p5': { fire: 0.6, crowd: 0.4 }, 'moment:a0': { crowd: 0.7 }, 'moment:a1': { birds: 0.4, wind: 0.3 }, 'moment:a2': { crowd: 0.9, bugs: 0.2 }, 'moment:a3': { crowd: 0.4, birds: 0.4 },
  'tiding:hail': { crowd: 0.5, birds: 0.3 }, 'tiding:due': { crowd: 0.3 }, 'tiding:aid': { wind: 0.4 }, 'tiding:stir': { town: 0.5 },
  'verdict:sanction': { wind: 0.4 }, 'verdict:aid': { crowd: 0.5 }, 'verdict:freetrade': { crowd: 0.5, birds: 0.4 }, 'verdict:science': { crowd: 0.4 }, 'verdict:health': { crowd: 0.35 }, 'verdict:disarm': { birds: 0.7 }, 'verdict:nonuke': { crowd: 0.4, birds: 0.5 }, 'verdict:no1': { clock: 0.8 }, 'verdict:no2': { crowd: 0.5 }, 'verdict:no3': { crowd: 0.5 }, 'tiding:neutral': { birds: 0.5, wind: 0.2 }, 'tiding:move': { bugs: 0.5 },
  'firstday:f1': { clock: 0.5 }, 'firstday:f2': { town: 0.4, wind: 0.3 }, 'firstday:f3': { town: 0.5 }, 'firstday:f4': { fire: 0.7, crowd: 0.5 }, 'firstday:f5': { clock: 0.3, crowd: 0.3 }, 'firstday:f6': { crowd: 0.4 }, 'firstday:f7': { crowd: 0.3, birds: 0.3 }, 'longnight:a1': { crowd: 0.6 }, 'longnight:a2': { crowd: 0.4, bugs: 0.3 }, 'longnight:a3': { birds: 0.4, wind: 0.2 }, 'longnight:a4': { wind: 0.6 }, 'longnight:l1': { clock: 0.6 }, 'longnight:l2': { bugs: 0.4, wind: 0.2 }, 'longnight:l3': { wind: 0.5 }, 'longnight:l4': { wind: 0.3, town: 0.3 }, 'longnight:v1': { crowd: 0.6 }, 'longnight:v2': { clock: 0.8 }, 'longnight:v3': { crowd: 0.8 }, 'longnight:v4': { crowd: 0.6 },
  'afield:reserve': { front: 0.6, wind: 0.2 }, 'afield:flankWin': { birds: 0.4, front: 0.2 }, 'afield:flankLose': { front: 0.5, wind: 0.3 }, 'afield:pull': { fire: 0.6, bugs: 0.3 }, 'afield:go': { front: 0.4, wind: 0.3 }, bows: { crowd: 0.6 }, 'bows:5': { clock: 0.8 }, 'carpet:w1': { wind: 0.5 }, 'carpet:w2': { crowd: 0.5, birds: 0.3 }, 'carpet:w3': { town: 0.6 }, 'carpet:w4': { crowd: 0.7 }, 'carpet:q1': { clock: 0.9 }, 'carpet:q2': { clock: 0.5, birds: 0.4 }, 'carpet:q3': { clock: 0.4, crowd: 0.25 },
  'daybreak:x1': { town: 0.4, clock: 0.6 }, 'daybreak:x2': { wind: 0.4, town: 0.3 }, 'daybreak:x3': { wind: 0.5 }, 'daybreak:x4': { clock: 0.5, crowd: 0.2 }, 'daybreak:y1': { crowd: 0.6, birds: 0.3 }, 'daybreak:y2': { crowd: 0.7 }, 'daybreak:y3': { town: 0.4, birds: 0.4 }, 'daybreak:y4': { crowd: 0.7 }, 'daybreak:p21': { clock: 0.4, bugs: 0.3 }, 'daybreak:p22': { town: 0.9, birds: 0.2 }, 'daybreak:p23': { wind: 0.4, birds: 0.3 }, 'daybreak:p24': { crowd: 0.6 }, 'daybreak:p25': { birds: 0.6 }, 'daybreak:p26': { crowd: 0.5 }, 'daybreak:p31': { birds: 0.9 }, 'daybreak:p32': { crowd: 0.6 },
  'plaza:war1': { town: 0.4, clock: 0.2 }, 'plaza:war2': { crowd: 0.4, wind: 0.2 }, 'plaza:war3': { town: 0.9 }, 'plaza:defend1': { crowd: 0.7, town: 0.4 }, 'plaza:defend2': { wind: 0.4, town: 0.3 }, 'plaza:unrest1': { crowd: 1 }, 'plaza:unrest2': { crowd: 0.8 }, 'plaza:holiday1': { crowd: 0.8, birds: 0.3 }, 'plaza:holiday2': { crowd: 0.8, birds: 0.3 }, 'plaza:good1': { crowd: 1 }, 'plaza:good2': { crowd: 0.9 }, 'plaza:good3': { crowd: 0.8 }, 'plaza:ok1': { crowd: 0.5 }, 'plaza:ok2': { crowd: 0.4, birds: 0.3 }, 'plaza:ok3': { crowd: 0.25, wind: 0.2 }, 'plaza:bad1': { crowd: 0.3, wind: 0.3 }, 'plaza:bad2': { wind: 0.4 }, 'plaza:bad3': { crowd: 0.5, wind: 0.2 },
  'redline:r1': { clock: 0.6 }, 'redline:r2': { sea: 0.2 }, 'redline:r3': { clock: 0.8 }, 'redline:w1': { crowd: 0.7 }, 'redline:w2': { crowd: 0.5 }, 'redline:l1': { clock: 0.9 }, 'redline:l2': { clock: 0.7 }, 'redline:d1': { birds: 0.4, crowd: 0.3 }, 'redline:d2': { birds: 0.4 },
  'rung:u1': { wind: 0.3, birds: 0.3 }, 'rung:u2': { wind: 0.6 }, 'rung:u3': { birds: 0.5, town: 0.2 }, 'rung:d1': { birds: 0.4 }, 'rung:d2': { clock: 0.4 }, 'rung:d3': { wind: 0.4 }, 'rung:s1': { birds: 0.5 }, 'rung:s2': { clock: 0.5 }, 'rung:s3': { birds: 0.4, town: 0.2 },
  'signing:9': { wind: 0.6, crowd: 0.3 }, 'signing:10': { clock: 0.7 }, 'signing:11': { crowd: 0.35 }, 'signing:12': { wind: 0.3, crowd: 0.3 }, 'signing:13': { fire: 0.5 }, 'signing:14': { bugs: 0.3, birds: 0.3 },
  'moment:w5': { crowd: 0.25, wind: 0.3 }, 'moment:w6': { fire: 0.5 }, 'moment:w7': { clock: 0.6 }, 'moment:w8': { clock: 0.4 }, 'moment:w9': { birds: 0.5, wind: 0.3 }, 'moment:w10': { wind: 0.4, birds: 0.2 }, 'moment:a4': { crowd: 0.8 }, 'moment:a5': { fire: 0.5, crowd: 0.3 }, 'moment:a6': { birds: 0.4, town: 0.3 }, 'moment:a7': { birds: 0.7 }, 'moment:a8': { crowd: 0.5 }, 'moment:a9': { crowd: 1 }, 'moment:p6': { birds: 0.7 }, 'moment:p7': { birds: 0.4, wind: 0.4 }, 'moment:p8': { birds: 0.5 }, 'moment:p9': { birds: 0.9 }, 'moment:p10': { crowd: 0.5 }, 'moment:p11': { crowd: 0.6, fire: 0.3 },
  'accord:a1': { crowd: 0.4 }, 'accord:a2': { crowd: 0.4 }, 'accord:a3': { birds: 0.5, wind: 0.2 }, 'accord:a4': { crowd: 0.6 }, 'accord:a5': { crowd: 0.3, clock: 0.3 },
  'entrance:e1': { wind: 0.4, crowd: 0.4 }, 'entrance:e2': { sea: 0.7, gulls: 0.5 }, 'entrance:e3': { wind: 0.7, birds: 0.3 }, 'entrance:e4': { birds: 0.6, crowd: 0.3 }, 'entrance:e5': { town: 0.5, crowd: 0.4 },
  'ashore:a1': { sea: 0.8, gulls: 0.5 }, 'ashore:a2': { sea: 0.8, gulls: 0.4 }, 'ashore:a3': { sea: 0.7, birds: 0.3 }, 'ashore:a4': { sea: 0.7, gulls: 0.3 }, 'ashore:u1': { town: 0.6, wind: 0.4 }, 'ashore:u2': { town: 0.8 }, 'ashore:u3': { crowd: 0.9, town: 0.5 }, 'ashore:u4': { bugs: 0.4, wind: 0.2 },
  poll: { crowd: 0.45 }, 'poll:p1': { crowd: 0.3, clock: 0.3 }, 'poll:p3': { clock: 0.5, crowd: 0.2 }, 'poll:p5': { crowd: 0.6 },
  'liftoff:f1': { birds: 0.5, wind: 0.2 }, 'liftoff:f2': { wind: 0.5 }, 'liftoff:f3': { wind: 0.7 }, 'liftoff:f4': { bugs: 0.4, crowd: 0.5 }, // im All (o_…) bleibt es still
  stash: { clock: 0.5 }, 'stash:h2': { clock: 0.3 }, 'stash:h3': { sea: 0.2, clock: 0.3 },
  'nabbed:n1': { wind: 0.5 }, 'nabbed:n2': { sea: 0.2, birds: 0.3 }, 'nabbed:n3': { wind: 0.5, birds: 0.4 }, 'nabbed:n4': { fire: 0.4, bugs: 0.5 },
  'movein:m1': { clock: 0.5 }, 'movein:m2': { clock: 0.6 }, 'movein:m3': { clock: 0.3, birds: 0.2 }, 'movein:m4': { clock: 0.7 }, 'movein:m5': { town: 0.4, birds: 0.3 },
  'tipoff:t1': { town: 0.5 }, 'tipoff:t2': { birds: 0.5, wind: 0.2 }, 'tipoff:t3': { birds: 0.4, wind: 0.3 }, 'tipoff:t4': { clock: 0.4, town: 0.2 }, 'tipoff:t5': { clock: 0.4 },
  match: { crowd: 0.35 }, champs: { crowd: 1 },
};
export const AIR_KEYS = Object.keys(AIR);
export function airOf(shot: string): Scene { return { ...SILENCE, ...(AIR[shot] ?? AIR[shot.split(':')[0]]) }; }
