// The typeface that goes into the file, from its bytes (TrueType): which letters it has, how wide each is, and a small copy with only the letters that are used.
// The page and the worker both measure with this, so what one sees is what is written.

export interface Face {
  /** The number of the drawing of a letter, 0 when the typeface has none. */
  glyph(letter: number): number;
  /** Width in thousandths of the size. */
  wide(text: string): number;
  advance(glyph: number): number;
  /** The same typeface with only these drawings. Each keeps its number, so what is made of two others still finds them. */
  small(glyphs: Iterable<number>): Uint8Array;
  up: number; down: number; box: number[];
}
/** How high a line is, and how far its foot lies over the lowest point: shares of the size. */
export const LINE = 1.15, UP = .905, DOWN = .212;

const KEPT = ['cvt ', 'fpgm', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'prep']; // what a reader of PDF asks for

export function face(bytes: Uint8Array): Face {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), tables = new Map<string, Uint8Array>();
  for (let i = 0, at = 12; i < view.getUint16(4); i++, at += 16) tables.set(String.fromCharCode(...bytes.subarray(at, at + 4)), bytes.subarray(view.getUint32(at + 8), view.getUint32(at + 8) + view.getUint32(at + 12)));
  const of = (name: string) => { const t = tables.get(name)!; return new DataView(t.buffer, t.byteOffset, t.byteLength); };
  const head = of('head'), hhea = of('hhea'), hmtx = of('hmtx'), loca = of('loca'), cmap = of('cmap'), glyf = tables.get('glyf')!, many = of('maxp').getUint16(4), unit = head.getUint16(18), long = head.getInt16(50) === 1, widths = hhea.getUint16(34);
  const start = (g: number) => long ? loca.getUint32(g * 4) : loca.getUint16(g * 2) * 2;
  // the list of letters: the table for all of Unicode's first plane, form 4
  const letters = new Map<number, number>();
  for (let i = 0; i < cmap.getUint16(2); i++) {
    const at = cmap.getUint32(8 + i * 8);
    if (cmap.getUint16(at) !== 4 || letters.size) continue;
    const pieces = cmap.getUint16(at + 6) / 2;
    for (let p = 0; p < pieces; p++) {
      const end = cmap.getUint16(at + 14 + p * 2), from = cmap.getUint16(at + 16 + (pieces + p) * 2), by = cmap.getUint16(at + 16 + (2 * pieces + p) * 2), far = at + 16 + (3 * pieces + p) * 2, off = cmap.getUint16(far);
      for (let c = from; c <= end && c < 0xffff; c++) {
        const raw = off ? cmap.getUint16(far + off + (c - from) * 2) : c, g = off && !raw ? 0 : (raw + by) & 0xffff;
        if (g) letters.set(c, g);
      }
    }
  }
  const glyph = (letter: number) => letters.get(letter) ?? 0, advance = (g: number) => hmtx.getUint16(Math.min(g, widths - 1) * 4) * 1000 / unit;

  function small(glyphs: Iterable<number>): Uint8Array {
    const keep = new Set([0]), add = (g: number) => {
      if (g >= many || g && keep.has(g)) return;
      keep.add(g);
      const at = start(g);
      if (start(g + 1) === at) return;
      const one = new DataView(glyf.buffer, glyf.byteOffset + at, start(g + 1) - at);
      if (one.getInt16(0) >= 0) return;
      // a letter with an accent is made of two others
      for (let i = 10, more = true; more;) { const flags = one.getUint16(i); add(one.getUint16(i + 2)); i += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0); more = !!(flags & 0x20); }
    };
    add(0);
    for (const g of glyphs) add(g);
    const places = new DataView(new ArrayBuffer((many + 1) * 4)), parts: Uint8Array[] = [];
    let size = 0;
    for (let g = 0; g < many; g++) {
      places.setUint32(g * 4, size);
      if (!keep.has(g)) continue;
      const one = glyf.subarray(start(g), start(g + 1)), room = new Uint8Array(Math.ceil(one.length / 4) * 4);
      room.set(one); parts.push(room); size += room.length;
    }
    places.setUint32(many * 4, size);
    const drawings = new Uint8Array(size), top = tables.get('head')!.slice();
    parts.reduce((at, p) => { drawings.set(p, at); return at + p.length; }, 0);
    new DataView(top.buffer).setUint32(8, 0); new DataView(top.buffer).setInt16(50, 1); // the sum is written at the end; the places are long
    const own = new Map(KEPT.filter(n => tables.has(n)).map(n => [n, n === 'glyf' ? drawings : n === 'loca' ? new Uint8Array(places.buffer) : n === 'head' ? top : tables.get(n)!]));
    return sheet(own);
  }
  return { glyph, advance, small, wide: text => { let sum = 0; for (const c of text) sum += advance(glyph(c.codePointAt(0)!)); return sum; }, up: hhea.getInt16(4) * 1000 / unit, down: hhea.getInt16(6) * 1000 / unit, box: [36, 38, 40, 42].map(i => head.getInt16(i) * 1000 / unit) };
}
/** The file of a typeface from its tables. */
function sheet(tables: Map<string, Uint8Array>): Uint8Array {
  const n = tables.size, power = 2 ** Math.floor(Math.log2(n)), all = [...tables].sort(([a], [b]) => a < b ? -1 : 1);
  const out = new Uint8Array(12 + n * 16 + all.reduce((sum, [, t]) => sum + Math.ceil(t.length / 4) * 4, 0)), view = new DataView(out.buffer);
  const sum = (from: number, length: number) => { let s = 0; for (let i = from; i < from + length; i += 4) s = (s + view.getUint32(i)) >>> 0; return s; };
  view.setUint32(0, 0x10000); view.setUint16(4, n); view.setUint16(6, power * 16); view.setUint16(8, Math.log2(power)); view.setUint16(10, (n - power) * 16);
  let at = 12 + n * 16, top = 0;
  for (const [i, [name, t]] of all.entries()) {
    const entry = 12 + i * 16, room = Math.ceil(t.length / 4) * 4;
    out.set(t, at);
    for (let c = 0; c < 4; c++) out[entry + c] = name.charCodeAt(c);
    view.setUint32(entry + 4, sum(at, room)); view.setUint32(entry + 8, at); view.setUint32(entry + 12, t.length);
    if (name === 'head') top = at;
    at += room;
  }
  view.setUint32(top + 8, (0xB1B0AFBA - sum(0, out.length)) >>> 0);
  return out;
}
/** Words from right to left would go into the file backwards: nothing here orders them. */
const BACK = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;
/** The letters of a text that cannot go into the file, each one time. A line break can. */
export const lacks = (own: Face, text: string) => [...new Set(text)].filter(c => c !== '\n' && (BACK.test(c) || !own.glyph(c.codePointAt(0)!)));
/** What comes with a paste and nobody sees: a soft hyphen, a space of no width, a tab. */
export const clean = (text: string) => text.replace(/\r\n?/g, '\n').replace(/\p{Cf}/gu, '').replace(/[^\P{Cc}\n]/gu, ' ');
