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

export function withArticles(text: string): string {
  return text
    .replace(OWNER, (_, tags: string, n: string) => `${GEN[ARTICLE_NAMES.get(n)!]} ${tags}${n}`)
    .replace(AFTER, (all, word: string, tags: string, n: string) => {
      const g = ARTICLE_NAMES.get(n), low = word.toLowerCase();
      if (!g) return all;
      let out = low === 'nach' ? `in ${ACC[g]}` : `${low} ${DATIVE.has(low) ? DAT[g] : ACC[g]}`;
      out = JOIN[out] ?? out;
      if (word !== low) out = out[0].toUpperCase() + out.slice(1);
      return `${out} ${tags}${n}`;
    })
    // Am Satzanfang nur in der Einzahl: „Die USA bietet“ wäre falsch
    .replace(FIRST, (all, start: string, tags: string, n: string) => { const g = ARTICLE_NAMES.get(n)!; return g === 'p' ? all : `${start}${tags}${g === 'f' ? 'Die' : 'Der'} ${n}`; });
}
