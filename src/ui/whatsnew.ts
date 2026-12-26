// „Neu im Spiel“ auf dem Startbildschirm: kurze Karten mit Bild, das Neueste zuerst.

import { artHtml } from './art';
import { lang } from './i18n';

type Entry = { art: string; de: [string, string]; en: [string, string] };
export const NEWS: Entry[] = [
  { art: 'university', de: ['Leichter verstehen', 'Deine Berater führen dich im ersten Spiel Schritt für Schritt. Das Fragezeichen öffnet die Spielhilfe mit Suche und einem Knopf, der dir die richtige Stelle zeigt.'], en: ['Easier to understand', 'Your advisers guide you step by step in your first game. The question mark opens the game guide, with a search and a button that shows you the right place.'] },
  { art: 'safe', de: ['Die Kampagne', 'Im Tresor deines Vorgängers liegt eine Karte mit einem Datum. Finde in fünf Kapiteln den Verräter in den eigenen Reihen. Sechs Enden warten.'], en: ['The campaign', 'Your predecessor’s safe holds a map with a date on it. Over five chapters, find the traitor in your own ranks. Six endings await.'] },
  { art: 'chess', de: ['Klügere Gegner', 'Sie sammeln Truppen, greifen gemeinsam an, schützen ihre Hauptstadt und halten zu ihren Freunden. Deine Aufklärung warnt dich vor einem Aufmarsch.'], en: ['Smarter opponents', 'They mass troops, attack together, guard their capital and stand by their friends. Your reconnaissance warns you of a build-up.'] },
  { art: 'clash', de: ['Ein neues Gesicht', 'Der Startbildschirm zeigt Kriegsszenen. Die Karte hat Gebirge, Wälder und Meerestiefen, und Gefechte siehst du aus der Nähe.'], en: ['A new look', 'The title screen shows war scenes. The map has mountains, forests and ocean depths, and you can watch battles up close.'] },
  { art: 'skycity', de: ['Die Karte lebt', 'Stadtbilder zeigen deine Gebäude, Frachter fahren auf den Handelswegen, Raketen ziehen ihre Bahn. Auf langsamen Geräten stellst du die Grafik auf „Einfach“.'], en: ['The map is alive', 'Cityscapes show your buildings, freighters sail the trade routes and missiles arc across the sky. On slow devices, set graphics to “Simple”.'] },
  { art: 'warplan', de: ['Taktik an der Front', 'Gib Armeen eine Haltung, schneide den Feind vom Nachschub ab und nimm ganze Kessel gefangen. In großen Schlachten gibst du den Befehl.'], en: ['Tactics at the front', 'Give armies a stance, cut the enemy off from supply and capture whole pockets. In great battles you give the order.'] },
  { art: 'tank', de: ['Truppen und Generäle', 'Gebirgsjäger, Artillerie, Panzer und Flotten ziehen mit eigenen Generälen los. Dazu kommen Luftschläge, Raketen und Atomwaffen.'], en: ['Troops and generals', 'Mountain troops, artillery, tanks and fleets march under their own generals. Air strikes, missiles and nuclear weapons join them.'] },
  { art: 'memorial', de: ['Frieden verhandeln', 'Forderungen kosten Punkte, Ultimaten haben eine Frist, und Kriegsziele zählen im Vertrag. Auf Gipfeln triffst du den richtigen Ton.'], en: ['Negotiate peace', 'Demands cost points, ultimatums have a deadline, and war aims count in the treaty. At summits you strike the right tone.'] },
  { art: 'summit', de: ['Staat und Kabinett', 'Berufe Leute mit Stärken und Schwächen, höre auf die Kräfte im Land und gib jedes Jahr eine Losung aus. Nach dem Untergang geht es im Exil weiter.'], en: ['State and cabinet', 'Appoint people with strengths and weaknesses, listen to the forces at home and set a motto every year. After defeat you carry on in exile.'] },
  { art: 'port', de: ['Städte und Handel', 'Baue Städte aus und gib ihnen Rollen. Handle mit Nahrung, Öl, Eisen und Seltenen Erden, schließe Abkommen und nimm Kredite auf.'], en: ['Cities and trade', 'Develop cities and give them roles. Trade food, oil, iron and rare earths, sign agreements and take out loans.'] },
  { art: 'expo', de: ['Weltrat und Weltwunder', 'Stimme im Weltrat ab und gründe einen Staatenbund. Um jedes Weltwunder läuft ein Wettrennen, denn es gibt es nur einmal.'], en: ['World Council and wonders', 'Vote in the World Council and found a league of states. Every wonder is a race, because each exists only once.'] },
  { art: 'lab', de: ['Forschung und Aufträge', 'Geistesblitze beschleunigen die Forschung vom Berufsheer bis zur Mondbasis. Reichsziele und Aufträge bringen dauerhafte Vorteile.'], en: ['Research and missions', 'Insights speed up research, from professional soldiers to a moon base. Ambitions and missions bring lasting benefits.'] },
  { art: 'trophy', de: ['Herausforderungen', 'Vierzehn Partien mit Ziel und Sternen warten im Startmenü, dazu jeden Tag eine neue Partie des Tages.'], en: ['Challenges', 'Fourteen games with a goal and stars await in the start menu, plus a new game of the day every day.'] },
];

export function newsList(esc: (v: unknown) => string): string {
  return NEWS.map((x) => { const [h, p] = x[lang()]; return `<li>${artHtml(x.art)}<div><b>${esc(h)}</b><p>${esc(p)}</p></div></li>`; }).join('');
}
