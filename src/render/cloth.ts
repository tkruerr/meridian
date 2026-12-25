// Fahnentuch je Tradition (hell, dunkel), gleich auf der Karte und in den Fenstern.

import type { LoreId } from '../sim';

export const CLOTH: Record<LoreId, [light: string, dark: string]> = { guard: ['#2d5f95', '#1c3f69'], storm: ['#a63a34', '#6e2226'], lion: ['#7d2b45', '#4f182d'], scout: ['#3f7a55', '#265038'], breach: ['#6b5a43', '#42372a'], chase: ['#3b7f95', '#235262'] };
