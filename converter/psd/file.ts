// What a PSD says of itself at its head, before any space is taken for its picture: size, colours, layers, and if it has a flat picture at all.
// The name of the file and the type that the browser gives are not asked.

/** The limits. A file that passes one is refused with a sentence, before it is unpacked. */
export const LIMIT = {
  /** The bytes of the file. */
  file: 1024 ** 3,
  /** The bytes of the picture when it is unpacked: 10,000 by 10,000 dots of 8 bits, a quarter of that at 32 bits. */
  picture: 400_000_000,
  /** One side. */
  side: 30_000,
  /** Layers that have dots of their own. */
  layers: 500,
  /** All that the file lists: the layers, the groups, the hidden mark at the end of each group, and empty layers. */
  records: 2000,
  /** The bytes of all layers together when they are unpacked. */
  all: 1_600_000_000,
};
/** The room for one dot: four values of 8, 16 or 32 bits. */
export const dotBytes = (depth: number) => depth > 8 ? depth / 2 : 4;
export type Mode = 'bitmap' | 'grey' | 'indexed' | 'rgb' | 'cmyk';
const MODES: Record<number, Mode> = { 0: 'bitmap', 1: 'grey', 2: 'indexed', 3: 'rgb', 4: 'cmyk' };
const OTHER: Record<number, string> = { 7: 'many channels of its own', 8: 'duotone', 9: 'Lab' };
export interface Head {
  width: number; height: number; depth: number; mode: Mode;
  /** The layers that the head counts. In a file of 16 or 32 bits they stand further on, and the count here is 0. */
  layers: number;
  /** The flat picture is there. Without it: 'none', the file was saved without one; 'packed', it is packed in a way that hikite does not read. */
  flat: 'yes' | 'none' | 'packed';
  /** The profile of its colours, when it is one for red, green and blue. */
  profile?: Uint8Array;
}
/** A file that is not taken. `why`: 'empty', 'other' (no PSD), 'broken', 'mode' (with `says`), 'large' (with `says`), 'layers' (with `says`). */
export class Refused extends Error {
  why: 'empty' | 'other' | 'broken' | 'mode' | 'large' | 'layers'; says: string;
  constructor(why: Refused['why'], says = '') { super(why); this.why = why; this.says = says; }
}

export function read(b: Uint8Array): Head {
  if (!b.length) throw new Refused('empty');
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), word = (at: number) => String.fromCharCode(...b.subarray(at, at + 4));
  if (word(0) !== '8BPS') throw new Refused('other');
  if (b.length > LIMIT.file) throw new Refused('large', 'file');
  let at = 0;
  /** `n` bytes must be there. */
  const need = (n: number) => { if (n < 0 || at + n > b.length) throw new Refused('broken'); };
  const skip = (n: number) => { need(n); at += n; };
  const u16 = () => { skip(2); return v.getUint16(at - 2); };
  const u32 = () => { skip(4); return v.getUint32(at - 4); };
  skip(4);
  const version = u16();
  if (version !== 1 && version !== 2) throw new Refused('broken');
  /** A large file (PSB) writes the long lengths in 8 bytes. */
  const long = () => { const high = version === 2 ? u32() : 0, low = u32(); return high * 2 ** 32 + low; };
  skip(6);
  const channels = u16(), height = u32(), width = u32(), depth = u16(), number = u16(), mode = MODES[number];
  if (!width || !height || !channels || channels > 57 || ![1, 8, 16, 32].includes(depth)) throw new Refused('broken');
  if (width > LIMIT.side || height > LIMIT.side || width * height * dotBytes(depth) > LIMIT.picture) throw new Refused('large', `${width.toLocaleString('en')} by ${height.toLocaleString('en')} dots${depth > 8 ? ` at ${depth} bits` : ''}`);
  if (!mode) { if (OTHER[number]) throw new Refused('mode', OTHER[number]); throw new Refused('broken'); }
  skip(u32()); // the list of colours

  let profile: Uint8Array | undefined, noFlat = false;
  const resources = u32(), end = at + resources;
  need(resources);
  while (at + 12 <= end) {
    if (word(at) !== '8BIM' && word(at) !== 'MeSa') break;
    at += 4;
    const id = u16(), name = b[at]! + 1;
    skip(name + (name & 1));
    const size = u32(), from = at;
    skip(size);
    if (id === 1039 && size > 132 && word(from + 16) === 'RGB ') profile = b.slice(from, at);
    if (id === 1057 && size > 4) noFlat = !b[from + 4]; // the mark "this file has a real flat picture"
    if (size & 1) at++;
  }
  at = end;

  let layers = 0;
  const section = long(), after = at + section;
  need(section);
  if (section) {
    const info = long();
    need(info);
    if (info >= 2) layers = Math.abs(v.getInt16(at));
  }
  if (layers > LIMIT.records) throw new Refused('layers', 'records');
  at = after;

  let flat: Head['flat'] = 'none';
  if (at + 2 <= b.length && !noFlat) {
    const packed = u16(), row = depth === 1 ? Math.ceil(width / 8) : width * depth / 8;
    // a flat picture that ends too early is a broken file, not a picture with a white foot
    if (packed === 0) need(row * height * channels);
    else if (packed === 1) {
      let all = 0;
      for (let i = 0; i < height * channels; i++) all += version === 2 ? u32() : u16();
      need(all);
    }
    flat = packed < 2 ? 'yes' : 'packed';
  }
  return { width, height, depth, mode, layers, flat, profile };
}
