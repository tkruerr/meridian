// Lange Fenster haben Seiten statt einer endlosen Liste: oben ein Reiter je Thema, darunter nur, was dazugehört.

import type { WindowId } from './windows';

export const PAGE_WIN = {
  tree: 'research', swap: 'research', knall: 'research', feats: 'research', towns: 'cities', guests: 'cities', found: 'cities', hearts: 'cities', goods: 'trade', deals: 'trade', firms: 'trade', power: 'trade', money: 'trade',
  rule: 'state', house: 'state', purse: 'state', laws: 'state', name: 'state', forces: 'military', dragon: 'military', plans: 'military', works: 'military', arms: 'military', tasks: 'spy', upset: 'spy', hall: 'council', powers: 'council', union: 'council', mail: 'council', saga: 'missions', aims: 'missions', ideas: 'missions', path: 'missions', play: 'missions', medals: 'missions',
} as const satisfies Record<string, WindowId>;
export type PageId = keyof typeof PAGE_WIN;
/** Symbol je Seite, Namen aus ICONS in main.ts. */
export const PAGE_ICON: Record<PageId, string> = {
  tree: 'FlaskConical', swap: 'Handshake', knall: 'Cog', feats: 'Rocket', towns: 'Building2', guests: 'Plane', found: 'Tent', hearts: 'HeartHandshake', goods: 'ArrowLeftRight', deals: 'Handshake', firms: 'Factory', power: 'Hand', money: 'Coins',
  rule: 'Landmark', house: 'House', purse: 'Coins', laws: 'Scale', name: 'Crown', forces: 'Users', dragon: 'Flame', plans: 'Target', works: 'Castle', arms: 'Rocket', tasks: 'Eye', upset: 'Megaphone', hall: 'Vote', powers: 'Landmark', union: 'HeartHandshake', mail: 'BookOpen', saga: 'BookOpen', aims: 'ListChecks', ideas: 'Lightbulb', path: 'Flag', play: 'Footprints', medals: 'Medal',
};
export interface Paged { top: string; pages: Partial<Record<PageId, string>> } // top steht über jeder Seite; leere Seiten fallen weg

export const isPage = (x: string | undefined): x is PageId => !!x && Object.hasOwn(PAGE_WIN, x);
/** Die gewünschte Seite, sonst die erste. */
export const pickPage = (list: readonly PageId[], want?: PageId): PageId => (want && list.includes(want) ? want : list[0]);
