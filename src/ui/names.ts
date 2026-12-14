// Kurze Anzeigenamen für Länder mit langen offiziellen Namen (Schlüssel: Natural-Earth-Kürzel).
// Gilt für Karte, Protokoll, Panels und Rangliste; gespeichert wird weiter der offizielle Name.
export const SHORT_NAMES: Record<string, { de: string; en: string }> = {
  CH1: { de: 'China', en: 'China' }, US1: { de: 'USA', en: 'USA' }, GB1: { de: 'Großbritannien', en: 'UK' },
  COD: { de: 'DR Kongo', en: 'DR Congo' }, COG: { de: 'Kongo', en: 'Congo' }, CAF: { de: 'Zentralafrika', en: 'C. African Rep.' },
  ARE: { de: 'VAE', en: 'UAE' }, BIH: { de: 'Bosnien', en: 'Bosnia' }, DOM: { de: 'Dom. Republik', en: 'Dominican Rep.' },
  CYN: { de: 'Nordzypern', en: 'N. Cyprus' }, FSM: { de: 'Mikronesien', en: 'Micronesia' },
};

export function countryName(c: { tag: string; name: { de: string; en: string } }, lang: 'de' | 'en'): string {
  return SHORT_NAMES[c.tag]?.[lang] ?? c.name[lang];
}
