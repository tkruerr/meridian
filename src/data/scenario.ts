import type { Scenario, ScenarioCountry } from '../sim/types';

export interface ScenarioMeta {
  id: string;
  width: number;
  height: number;
  startDate: string;
  countries: ScenarioCountry[];
}

/** Entpackt die Lauflängenkodierung (Paare aus Wert und Länge). */
export function decodeRle(data: Uint16Array, size: number): Uint16Array {
  const out = new Uint16Array(size);
  let p = 0;
  for (let i = 0; i + 1 < data.length; i += 2) {
    out.fill(data[i], p, p + data[i + 1]);
    p += data[i + 1];
  }
  if (p !== size) throw new Error(`Weltdaten beschädigt: ${p} statt ${size} Zellen`);
  return out;
}

export function encodeRle(grid: Uint16Array): Uint16Array {
  const out: number[] = [];
  for (let i = 0; i < grid.length; ) {
    const v = grid[i];
    let n = 1;
    while (i + n < grid.length && grid[i + n] === v && n < 0xffff) n++;
    out.push(v, n);
    i += n;
  }
  return new Uint16Array(out);
}

export function buildScenario(meta: ScenarioMeta, bin: ArrayBuffer): Scenario {
  const grid = decodeRle(new Uint16Array(bin), meta.width * meta.height);
  return { ...meta, grid };
}

export async function loadScenario(id: string, baseUrl = './data/'): Promise<Scenario> {
  const [metaRes, binRes] = await Promise.all([fetch(`${baseUrl}${id}.json`), fetch(`${baseUrl}${id}.bin`)]);
  if (!metaRes.ok || !binRes.ok) throw new Error(`Szenario "${id}" konnte nicht geladen werden`);
  return buildScenario((await metaRes.json()) as ScenarioMeta, await binRes.arrayBuffer());
}
