// Freundschaften und Rivalitäten der heutigen Welt: Zuschlag auf die Grundhaltung zweier Länder (nur Startwelt „modern“).
// Grobe Spielwerte, keine politische Aussage. Sie halten nichts fest: Kriege, Bedrohung und Diplomatie verschieben alles.

import type { GameState } from './types';

/** Länder einer Gruppe stehen sich um so viele Punkte näher; gehören zwei zu mehreren Gruppen, zählt die engste. */
const FRIENDS: [number, string][] = [
  [45, 'US1 CAN GB1 AU1 NZ1'],
  [35, 'DEU FR1 NL1 BEL LUX AUT ITA ESP PRT IRL DN1 SWE FI1 EST LVA LTU POL CZE SVK SVN HRV HUN ROU BGR GRC CYP MLT'],
  [28, 'US1 CAN GB1 DEU FR1 NL1 BEL LUX ITA ESP PRT DN1 NOR ISL SWE FI1 EST LVA LTU POL CZE SVK SVN HRV HUN ROU BGR GRC TUR ALB MNE MKD'],
  [35, 'NOR SWE FI1 DN1 ISL'],
  [30, 'US1 JPN'], [30, 'US1 KOR'], [30, 'US1 IS1'], [20, 'US1 PHL'], [20, 'US1 TWN'], [25, 'CHE AUT DEU LIE'],
  [30, 'RUS BLR'], [20, 'RUS KA1 KGZ TJK BLR'], [20, 'RUS SRB'], [20, 'CH1 RUS'], [25, 'CH1 PRK'], [25, 'CH1 PAK'], [20, 'RUS PRK'],
  [25, 'SAU ARE KWT QAT BHR OMN'], [20, 'EGY SAU JOR ARE'], [30, 'TUR AZE'],
  [20, 'THA VNM IDN MYS PHL SGP KHM LAO BRN'],
  [22, 'BRA ARG URY PRY CHL'], [18, 'COL PER ECU BOL'], [18, 'GTM HND SLV NIC CRI PAN'], [20, 'CU1 VEN NIC'],
  [22, 'SEN CIV BEN TGO GHA NGA GMB SLE LBR GIN GNB CPV'], [22, 'MLI BFA NER'], [22, 'KEN UGA TZA RWA BDI'], [20, 'ZAF NAM BWA LSO SWZ MOZ ZWE ZMB'],
  [20, 'CMR GAB COG CAF TCD GNQ'], [20, 'IND BTN'], [15, 'IND BGD'],
];
/** Rivalen: jedes Land links mit jedem Land rechts. */
const RIVALS: [number, string, string][] = [
  [-60, 'RUS', 'UKR'], [-30, 'RUS', 'US1 GB1 POL EST LVA LTU FI1 SWE GEO MDA'], [-20, 'RUS', 'DEU FR1 NOR ROU CZE DN1'],
  [-60, 'PRK', 'KOR'], [-35, 'PRK', 'US1 JPN'], [-45, 'CH1', 'TWN'], [-20, 'CH1', 'IND JPN US1 VNM PHL'],
  [-50, 'IND', 'PAK'], [-45, 'ARM', 'AZE'], [-20, 'ARM', 'TUR'], [-50, 'IRN', 'IS1'], [-35, 'IRN', 'US1 SAU'], [-35, 'IS1', 'SYR LBN YEM'],
  [-45, 'SRB', 'KOS'], [-15, 'SRB', 'HRV BIH ALB'], [-20, 'GRC', 'TUR'], [-25, 'CYP', 'TUR CYN'], [-30, 'ETH', 'ERI'], [-15, 'ETH', 'EGY SOM'],
  [-30, 'DZA', 'MAR'], [-40, 'MAR', 'SAH'], [-35, 'SDN', 'SDS'], [-35, 'RWA', 'COD'], [-30, 'VEN', 'GUY US1'], [-20, 'CU1', 'US1'],
  [-20, 'AFG', 'PAK'], [-15, 'THA', 'KHM'], [-15, 'BOL', 'CHL'], [-15, 'COL', 'VEN'], [-25, 'SOM', 'SOL'],
];

/** Startwelt „Kalter Krieg“ (cold.ts): die beiden Lager samt Freunden. */
const C_WEST = 'US1 GB1 FR1 DEU ITA CAN NL1 BEL LUX ESP PRT DN1 NOR ISL GRC TUR JPN KOR AU1 NZ1 IS1 TWN', C_EAST = 'RUS CH1 BLR KA1 PRK CU1 MNG KGZ TJK UZB TKM VNM LAO SYR IRN VEN NIC SRB AGO MOZ';

const cache = new WeakMap<GameState['countries'], Int8Array>();

/** Zuschlag für das Paar a, b; 0 in allen anderen Startwelten. */
export function blocBonus(s: GameState, a: number, b: number): number {
  const cold = s.settings.mode === 'cold';
  if (s.settings.mode !== 'modern' && !cold) return 0;
  const n = s.countries.length;
  let m = cache.get(s.countries);
  if (!m) {
    m = new Int8Array(n * n);
    const id = new Map(s.countries.map((c) => [c.tag, c.id]));
    const ids = (l: string) => l.split(' ').map((t) => id.get(t)).filter((x) => x !== undefined);
    const M = m, put = (x: number, y: number, v: number) => { M[x * n + y] = v; M[y * n + x] = v; };
    for (const [v, l] of FRIENDS) { const g = ids(l); for (const x of g) for (const y of g) if (x !== y && v > M[x * n + y]) put(x, y, v); }
    for (const [v, l, r] of RIVALS) for (const x of ids(l)) for (const y of ids(r)) put(x, y, v);
    if (cold) for (const [x, y, v] of [[C_WEST, C_WEST, 50], [C_EAST, C_EAST, 50], [C_WEST, C_EAST, -45]] as const) for (const a1 of ids(x)) for (const b1 of ids(y)) if (a1 !== b1) put(a1, b1, v);
    cache.set(s.countries, m);
  }
  return m[a * n + b];
}
/** Alle Kürzel aus den Listen (für Tests). */
export const blocTags = (): string[] => [...new Set([...FRIENDS.map((x) => x[1]), ...RIVALS.flatMap((x) => [x[1], x[2]])].join(' ').split(' '))];
