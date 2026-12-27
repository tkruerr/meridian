// Flaggen als ein Bild (flags.webp, 14 je Zeile, je 128 × 96, verlustfrei gepackt, damit keine Farbe in die Nachbarflagge läuft), gerastert aus flag-icons (MIT-Lizenz, Panayiotis Lipiridis).
// Somaliland und Nordzypern (hinten angehängt) sind selbst gezeichnet. Ein Land ohne Flagge im Bild zeigt seine Landesfarbe.
import sheet from './flags.webp';

const TAGS = 'AFG AGO ALB AND ARE ARG ARM ATG AU1 AUT AZE BDI BEL BEN BFA BGD BGR BHR BHS BIH BLR BLZ BOL BRA BRB BRN BTN BWA CAF CAN CH1 CHE CHL CIV CMR COD COG COL COM CPV CRI CU1 CYP CZE DEU DJI DMA DN1 DOM DZA ECU EGY ERI ESP EST ETH FI1 FJI FR1 FSM GAB GB1 GEO GHA GIN GMB GNB GNQ GRC GRD GTM GUY HND HRV HTI HUN IDN IND IRL IRN IRQ IS1 ISL ITA JAM JOR JPN KA1 KEN KGZ KHM KIR KNA KOR KOS KWT LAO LBN LBR LBY LCA LIE LKA LSO LTU LUX LVA MAR MCO MDA MDG MDV MEX MHL MKD MLI MLT MMR MNE MNG MOZ MRT MUS MWI MYS NAM NER NGA NIC NL1 NOR NPL NRU NZ1 OMN PAK PAN PER PHL PLW PNG POL PRK PRT PRY QAT ROU RUS RWA SAH SAU SDN SDS SEN SGP SLB SLE SLV SMR SOM SRB STP SUR SVK SVN SWE SWZ SYC SYR TCD TGO THA TJK TKM TLS TON TTO TUN TUR TUV TWN TZA UGA UKR URY US1 UZB VAT VCT VEN VNM VUT WSM YEM ZAF ZMB ZWE SOL CYN'.split(' ');
const COLS = 14, ROWS = Math.ceil(TAGS.length / COLS);
const INDEX = new Map(TAGS.map((t, i) => [t, i]));
document.documentElement.style.setProperty('--flags', `url(${sheet})`);
document.documentElement.style.setProperty('--flags-size', `${COLS * 100}% ${ROWS * 100}%`);

/** Flagge mit einem Streifen in der Landesfarbe, damit man das Land auf der Karte wiederfindet. */
export function flagHtml(c: { tag: string; color: readonly number[] }, cls = ''): string {
  const i = INDEX.get(c.tag), col = `rgb(${c.color.join(',')})`;
  if (i === undefined) return `<span class="flag ${cls}" style="background:${col}"></span>`;
  return `<span class="flag real ${cls}" style="--c:${col};background-position:${((i % COLS) / (COLS - 1)) * 100}% ${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%"></span>`;
}

/** Bild mit allen Flaggen und der Platz einer Flagge darin, für die Fahnen auf der Karte. */
export const FLAG_SHEET: string = sheet;
export const FLAG_W = 128, FLAG_H = 96;
export function flagPlace(tag: string): [number, number] | null {
  const i = INDEX.get(tag);
  return i === undefined ? null : [(i % COLS) * FLAG_W, Math.floor(i / COLS) * FLAG_H];
}
