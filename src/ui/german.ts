// Ländernamen mit Artikel: Aus „die Hauptstadt von Schweiz“ wird „die Hauptstadt der Schweiz“, aus „in Iran“ wird „im Iran“.
// Wirkt auf fertige deutsche Texte, damit Übersetzungen weiter schlicht „von {{c}}“ schreiben können.

const NAMES = {
  f: ['Republik Zypern', 'Republik Moldau', 'Schweiz', 'Türkei', 'Ukraine', 'Mongolei', 'Slowakei', 'Elfenbeinküste', 'Westsahara', 'Vatikanstadt', 'DR Kongo', 'Dom. Republik'],
  m: ['Iran', 'Irak', 'Libanon', 'Südsudan', 'Sudan', 'Jemen', 'Kongo', 'Niger', 'Tschad', 'Kosovo', 'Oman', 'Senegal'],
  p: ['USA', 'Niederlande', 'Philippinen', 'Malediven', 'Seychellen', 'Komoren', 'Bahamas', 'Salomonen', 'Marshallinseln', 'VAE'],
} as const;
type Gender = keyof typeof NAMES;
export const ARTICLE_NAMES = new Map<string, Gender>((Object.keys(NAMES) as Gender[]).flatMap((g) => NAMES[g].map((n) => [n, g] as const)));

const GEN = { f: 'der', m: 'des', p: 'der' }, DAT = { f: 'der', m: 'dem', p: 'den' }, ACC = { f: 'die', m: 'den', p: 'die' };
const JOIN: Record<string, string> = { 'in dem': 'im', 'von dem': 'vom', 'zu dem': 'zum', 'zu der': 'zur', 'bei dem': 'beim' };
const DATIVE = new Set(['von', 'aus', 'mit', 'in', 'zu', 'bei', 'gegenüber']);
// Nach diesen Wörtern heißt es „der Schweiz“, sonst „von der Schweiz“
const OWNED = 'Armee|Armeen|Baustelle|Befreiung|Einladung|Felder|Flotte|Gebiet|Geleitzug|Grenzland|Hauptstadt|Heer|Hände|Kredit|Krieg|Regierung|Schiffe|Seite|Ultimatum|Unabhängigkeit|Vasall|Vormacht';
const NAME = [...ARTICLE_NAMES.keys()].map((n) => n.replace('.', '\\.')).join('|');
const TAGS = '((?:<[^>]+>)*)', END = '(?![\\p{L}-])';
const OWNER = new RegExp(`(?<=(?<!\\p{L})(?:${OWNED}) )von ${TAGS}(${NAME})${END}`, 'gu');
const AFTER = new RegExp(`(?<![\\p{L}-])(von|aus|mit|in|zu|bei|gegenüber|nach|gegen|für|durch|um|auf|an|ohne|über) ${TAGS}(${NAME})${END}`, 'giu');
const FIRST = new RegExp(`(^|[.!?:] )${TAGS}(${NAME})(?=(?:<[^>]+>)* \\p{Ll})`, 'gu');
// Länder in der Mehrzahl: „Die USA bieten“ statt „USA bietet“, auch nach „und“
const ODD: Record<string, string> = { ist: 'sind', hat: 'haben', will: 'wollen', muss: 'müssen', kann: 'können', mag: 'mögen', wird: 'werden', wurde: 'wurden', würde: 'würden', möchte: 'möchten', tritt: 'treten', verlässt: 'verlassen', hält: 'halten', gibt: 'geben', gilt: 'gelten', überlässt: 'überlassen', schlägt: 'schlagen', übernimmt: 'übernehmen', nimmt: 'nehmen', sieht: 'sehen', umwirbt: 'umwerben', wirbt: 'werben', lässt: 'lassen', lädt: 'laden', bietet: 'bieten', bittet: 'bitten', meldet: 'melden', bereitet: 'bereiten', betrachtet: 'betrachten', verhandelt: 'verhandeln', sammelt: 'sammeln', versammelt: 'versammeln', wartet: 'warten', zweifelt: 'zweifeln', fordert: 'fordern', liefert: 'liefern' };
const EVEN = 'führt|stellt|blufft|lehnt|steigt|baut|legt|schließt|spottet|geht|kommt|steckt|dankt|schickt|zieht|steht|verliert|zahlt|sperrt|lenkt|grollt|öffnet|traut|kehrt|bleibt|hasst|gehört|beginnt|vollendet|setzt|plant|erhebt|erklärt|verurteilt|erhöht|lernt|liegt|sitzt|braucht|deckt|kämpft|sucht|kündigt|grenzt'.split('|');
const PLURAL = new Map([...Object.entries(ODD), ...EVEN.map((v) => [v, v.replace(/e?t$/, 'en')] as [string, string])]);
const VERB = [...PLURAL.keys()].join('|');
const MANY = new RegExp(`(^|[.!?:] )${TAGS}(${NAMES.p.join('|')})((?:<[^>]+>)*) (${VERB})(?!\\p{L})([^.!?]*)`, 'gu');
const AND = new RegExp(`(?<= und )(${VERB})(?!\\p{L})`, 'gu');

export function withArticles(text: string): string {
  return text
    .replace(OWNER, (_, tags: string, n: string) => `${GEN[ARTICLE_NAMES.get(n)!]} ${tags}${n}`)
    .replace(AFTER, (all, word: string, tags: string, n: string) => {
      const g = ARTICLE_NAMES.get(n), low = word.toLowerCase();
      if (!g) return all;
      let out = low === 'nach' ? `in ${ACC[g]}` : `${low} ${DATIVE.has(low) ? DAT[g] : ACC[g]}`;
      out = JOIN[out] ?? out;
      if (word !== low) out = out[0].toUpperCase() + out.slice(1);
      return `${out} ${tags}${n}${n === 'Niederlande' && DATIVE.has(low) ? 'n' : ''}`;
    })
    .replace(MANY, (_, start: string, tags: string, n: string, end: string, v: string, rest: string) => `${start}${tags}Die ${n}${end} ${PLURAL.get(v)}${rest.replace(AND, (x) => PLURAL.get(x)!)}`)
    // Übrige Verben in der Mehrzahl sind unbekannt: dann lieber ohne Artikel
    .replace(FIRST, (all, start: string, tags: string, n: string) => { const g = ARTICLE_NAMES.get(n)!; return g === 'p' ? all : `${start}${tags}${g === 'f' ? 'Die' : 'Der'} ${n}`; });
}
