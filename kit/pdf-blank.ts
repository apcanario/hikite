// A typeface with no drawings, made here: one letter for each word that the typeface of the PDF cannot write, as wide as that word. The word is drawn over it as a picture,
// and the file says which word stands there, so it is found and copied as any other. No page in here.
const START = 0x4e00; // the signs of China: a line can break before and after each of them, and none is torn apart
/** So many words fit in one of these typefaces. */
export const ROOM = 0x9fff - START;
export const letterOf = (at: number) => String.fromCharCode(START + at);
/** Stands behind each word, with no width: PDFium, the reader of Chrome, leaves out a text of one letter that has no drawing. */
export const END = '\u2060';
export const placeOf = (letter: string) => letter.charCodeAt(0) - START;
/** `widths`: of each word, in thousandths of the size. `space`: that of a space. The heights are those of Liberation Sans, so lines stay as they are. `name`: another one for each, for the engine takes two with one name for the same. */
export function blank(widths: number[], space: number, name = 'blank'): Uint8Array {
  const many = widths.length + 3, up = 905, down = -212, gap = 33, tables: [string, DataView][] = [];
  const add = (name: string, size: number, fill: (v: DataView) => void) => { const v = new DataView(new ArrayBuffer(size)); fill(v); tables.push([name, v]); };
  const words = (v: DataView, from: number, ...all: number[]) => all.forEach((n, i) => v.setUint16(from + i * 2, n & 0xffff));
  // the space, the end of a word, the words, and the end that the format wants
  add('cmap', 60, v => {
    words(v, 0, 0, 1, 3, 1, 0, 12); words(v, 12, 4, 48, 0, 8, 8, 2, 0);
    words(v, 26, 0x20, 0x2060, START + Math.max(0, widths.length - 1), 0xffff, 0, 0x20, 0x2060, START, 0xffff, 1 - 0x20, 2 - 0x2060, 3 - START, 1, 0, 0, 0, 0);
  });
  add('glyf', 4, () => {});
  add('head', 54, v => { v.setUint32(0, 0x10000); v.setUint32(4, 0x10000); v.setUint32(12, 0x5f0f3cf5); words(v, 16, 3, 1000); words(v, 36, 0, down, 1000, up, 0, 8, 2, 1, 0); });
  add('hhea', 36, v => { v.setUint32(0, 0x10000); words(v, 4, up, down, gap, 65535); v.setUint16(34, many); });
  add('hmtx', many * 4, v => [0, space, 0, ...widths].forEach((w, i) => v.setUint16(i * 4, Math.min(65535, Math.round(w)))));
  add('loca', (many + 1) * 4, () => {});
  add('maxp', 32, v => { v.setUint32(0, 0x10000); v.setUint16(4, many); });
  add('name', 18 + name.length * 2, v => { words(v, 0, 0, 1, 18, 3, 1, 0x409, 6, name.length * 2, 0); [...name].forEach((c, i) => v.setUint16(18 + i * 2, c.charCodeAt(0))); });
  add('post', 32, v => v.setUint32(0, 0x30000));
  const out = new Uint8Array(12 + tables.length * 16 + tables.reduce((n, [, t]) => n + Math.ceil(t.byteLength / 4) * 4, 0)), v = new DataView(out.buffer);
  v.setUint32(0, 0x10000); words(v, 4, tables.length, 128, 3, tables.length * 16 - 128);
  let at = 12 + tables.length * 16;
  for (const [i, [tag, t]] of tables.entries()) {
    [...tag].forEach((c, n) => { out[12 + i * 16 + n] = c.charCodeAt(0); });
    v.setUint32(12 + i * 16 + 8, at); v.setUint32(12 + i * 16 + 12, t.byteLength);
    out.set(new Uint8Array(t.buffer), at); at += Math.ceil(t.byteLength / 4) * 4;
  }
  return out;
}
/** The letters that a typeface (TrueType) has a drawing for, from its own list. */
export function lettersOf(bytes: Uint8Array): Set<number> {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), found = new Set<number>();
  let cmap = 0;
  for (let i = 0; i < v.getUint16(4); i++) if (v.getUint32(12 + i * 16) === 0x636d6170) cmap = v.getUint32(12 + i * 16 + 8);
  for (let i = 0; i < v.getUint16(cmap + 2); i++) {
    const at = cmap + v.getUint32(cmap + 8 + i * 8), n = v.getUint16(at + 6) / 2;
    if (v.getUint16(at) !== 4) continue;
    for (let p = 0; p < n; p++) {
      const to = v.getUint16(at + 14 + p * 2), from = v.getUint16(at + 16 + (n + p) * 2), by = v.getUint16(at + 16 + (2 * n + p) * 2), far = at + 16 + (3 * n + p) * 2, off = v.getUint16(far);
      for (let c = from; c <= to && c < 0xffff; c++) { const raw = off ? v.getUint16(far + off + (c - from) * 2) : c; if (off && !raw ? 0 : raw + by & 0xffff) found.add(c); }
    }
  }
  return found;
}
