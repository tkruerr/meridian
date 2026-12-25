import type { Scenario, ScenarioCountry } from '../sim/types';

/** Kartenzusätze (public/data/modern-extras.json): Gelände, Städte [de, en, Zelle, Tsd. Einwohner], Rohstoffe [Art, Zelle]. */
export interface ScenarioExtras { relief: string; cities: [string, string, number, number][]; deposits: [number, number][] }

export interface ScenarioMeta {
  id: string;
  width: number;
  height: number;
  startDate: string;
  countries: ScenarioCountry[];
  rle: string; // Base64 der Uint16-Lauflängenkodierung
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

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function buildScenario(meta: ScenarioMeta, extras?: ScenarioExtras): Scenario {
  const bytes = base64ToBytes(meta.rle);
  const grid = decodeRle(new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2), meta.width * meta.height);
  const { rle: _rle, ...rest } = meta;
  void _rle;
  if (!extras) return { ...rest, grid };
  const rb = base64ToBytes(extras.relief);
  const relief = Uint8Array.from(decodeRle(new Uint16Array(rb.buffer, rb.byteOffset, rb.byteLength / 2), meta.width * meta.height));
  return { ...rest, grid, relief, cities: extras.cities, deposits: extras.deposits };
}

export async function loadScenario(id: string, baseUrl = './data/'): Promise<Scenario> {
  const res = await fetch(`${baseUrl}${id}.json`);
  if (!res.ok) throw new Error(`Szenario "${id}" konnte nicht geladen werden`);
  const ex = await fetch(`${baseUrl}${id}-extras.json`);
  if (!ex.ok) throw new Error(`Kartenzusätze zu "${id}" konnten nicht geladen werden`);
  return buildScenario((await res.json()) as ScenarioMeta, (await ex.json()) as ScenarioExtras);
}
