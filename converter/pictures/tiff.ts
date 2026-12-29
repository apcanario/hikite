// TIFF, read and written by hikite: no engine. It reads what cameras, scanners and print programs write; what it does not read, it names.
import { exif, isWide, text, view, xmp, type Facts } from './file.ts';

export interface Dots { data: Uint8ClampedArray<ArrayBuffer>; width: number; height: number }
type Tags = Map<number, number[]>;
const SIZE = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];
const HOW: Record<number, string> = { 2: 'an old fax', 3: 'a fax', 4: 'a fax', 6: 'an old kind of JPEG', 34712: 'JPEG 2000', 34887: 'LERC', 50000: 'Zstandard', 50001: 'WebP', 50002: 'JPEG XL', 34925: 'LZMA', 34661: 'JBIG' };

/** What is read here. Of any other tag only that it is there: Photoshop puts all its layers into one, and that can be hundreds of MB. */
const USED = new Set([254, 256, 257, 258, 259, 262, 266, 273, 274, 277, 278, 279, 284, 317, 320, 322, 323, 324, 325, 338, 339, 347, 700, 34675]);
/** The tags of one page as numbers, and where the next page stands. Lists that go out of the file are left out, and so is what would read more than `room` bytes: a broken file can name its own bytes again and again. */
function page(b: Uint8Array, at: number, room = b.length): { tags: Tags; next: number } {
  const v = view(b), little = b[0] === 0x49, tags: Tags = new Map(), n = v.getUint16(at, little);
  for (let i = 0; i < n; i++) {
    const e = at + 2 + i * 12, type = v.getUint16(e + 2, little), many = v.getUint32(e + 4, little), tag = v.getUint16(e, little), size = SIZE[type] ?? 0, from = size * many > 4 ? v.getUint32(e + 8, little) : e + 8;
    if (!USED.has(tag)) { tags.set(tag, []); continue; }
    if (!size || from + size * many > b.length || size * many > room) continue;
    room -= size * many;
    const list: number[] = [];
    for (let k = 0; k < many; k++) { const p = from + k * size; list.push(size === 1 ? b[p]! : size === 2 ? v.getUint16(p, little) : v.getUint32(p, little)); }
    tags.set(tag, list);
  }
  const end = at + 2 + n * 12;
  return { tags, next: end + 4 <= b.length ? v.getUint32(end, little) : 0 };
}
const first = (tags: Tags, tag: number, other: number) => tags.get(tag)?.[0] ?? other;
const words = (b: Uint8Array, tags: Tags, tag: number) => { const list = tags.get(tag); return list ? text(Uint8Array.from(list), 0, list.length) : ''; };

/** Why this page is not read, or nothing. */
function whyNot(tags: Tags): string {
  const how = first(tags, 259, 1), light = first(tags, 262, 0), bits = tags.get(258) ?? [1], form = first(tags, 339, 1);
  if (tags.has(50706) || light === 32803 || light === 34892) return 'the raw picture of a camera';
  if (![1, 5, 7, 8, 32773, 32946].includes(how)) return `a TIFF that is packed as ${HOW[how] ?? `kind ${how}`}`;
  if (form !== 1 || !bits.every(n => n === bits[0]) || ![1, 2, 4, 8, 16].includes(bits[0]!)) return `a TIFF with ${bits[0]} bits for each colour${form === 3 ? ', in numbers with a point' : ''}`;
  if (![1, 2].includes(first(tags, 317, 1))) return 'a TIFF of a kind for numbers and not for pictures';
  if (first(tags, 277, 1) > 8) return `a TIFF with ${first(tags, 277, 1)} numbers for each dot`;
  if (how === 7 && (light === 5 || first(tags, 284, 1) === 2 && first(tags, 277, 1) > 1)) return 'a TIFF with a JPEG inside of a kind for print';
  if (how !== 7 && (light === 6 || light > 6)) return 'a TIFF with a kind of colour that hikite does not read yet';
  return '';
}

export function tiff(b: Uint8Array, f: Facts): void {
  const v = view(b), little = b[0] === 0x49, start = v.getUint32(4, little), { tags, next } = page(b, start);
  exif(b, f);
  f.width = first(tags, 256, 0); f.height = first(tags, 257, 0);
  if (f.turn > 4) [f.width, f.height] = [f.height, f.width];
  f.deep = first(tags, 258, 1) > 8;
  f.alpha = tags.has(338) && first(tags, 338, 0) > 0;
  const profile = words(b, tags, 34675), more = words(b, tags, 700);
  if (profile && isWide(profile)) { f.wide = true; f.p3 = /Display P3/.test(profile.replaceAll('\0', '')); if (!f.p3) f.shift = 'profile'; }
  if (first(tags, 262, 0) === 5) { f.wide = true; f.shift = 'print'; }
  if (more) xmp(more, f);
  f.not = /^CR/.test(text(b, 8, 10)) || first(tags, 254, 0) & 1 && tags.has(330) ? 'the raw picture of a camera' : whyNot(tags);
  // the other pages: a small copy is none, and a ring of pages ends
  const seen = new Set([start]);
  for (let at = next; at && !seen.has(at) && seen.size < 10_000; ) { seen.add(at); try { const p = page(b, at, 1000); if (!(first(p.tags, 254, 0) & 1)) f.pages++; at = p.next; } catch { break; } }
}

function packbits(from: Uint8Array, size: number): Uint8Array {
  const out = new Uint8Array(size);
  let o = 0;
  for (let i = 0; i < from.length && o < size;) {
    const n = from[i++]!;
    if (n < 128) { out.set(from.subarray(i, i + Math.min(n + 1, size - o)), o); i += n + 1; o += n + 1; } else if (n > 128) { out.fill(from[i++] ?? 0, o, o + 257 - n); o += 257 - n; }
  }
  if (o < size) throw new Error('short');
  return out;
}
function lzw(from: Uint8Array, size: number): Uint8Array {
  const out = new Uint8Array(size), before = new Uint16Array(4097), last = new Uint8Array(4097), long = new Uint16Array(4097);
  for (let i = 0; i < 256; i++) { last[i] = i; long[i] = 1; }
  let bits = 9, next = 258, old = -1, hold = 0, have = 0, o = 0;
  for (const byte of from) {
    hold = (hold << 8 | byte) & 0xffffff; have += 8;
    if (have < bits) continue;
    have -= bits;
    const code = hold >>> have & (1 << bits) - 1;
    if (code === 257 || o >= size) break;
    if (code === 256) { bits = 9; next = 258; old = -1; continue; }
    if (code > next || code === next && old < 0) throw new Error('lzw');
    const put = (of: number) => { let at = o + long[of]!; o = at; for (let c = of, n = long[of]!; n > 0; n--) { if (--at < size) out[at] = last[c]!; c = before[c]!; } };
    if (old >= 0 && next < 4096) {
      // the new word is the old one and the first letter of this one
      let c = code === next ? old : code; while (long[c]! > 1) c = before[c]!;
      before[next] = old; last[next] = last[c]!; long[next] = long[old]! + 1; next++;
    }
    put(code); old = code;
    if (next + 1 >= 1 << bits && bits < 12) bits++;
  }
  if (o < size) throw new Error('short');
  return out;
}
/** Unpacks not more than `size`: a small file can hold a very large one. */
async function inflate(from: Uint8Array, size: number): Promise<Uint8Array> {
  const out = new Uint8Array(size), stream = new Blob([from.slice()]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  let o = 0;
  while (o < size) { const { done, value } = await stream.read(); if (done) throw new Error('short'); out.set(value.subarray(0, size - o), o); o += value.length; }
  void stream.cancel().catch(() => {});
  return out;
}
/** A JPEG inside: the browser opens it. Its tables can stand one time for all pieces, and Adobe's mark says if the three colours are red, green and blue. */
async function jpeg(from: Uint8Array, tables: number[] | undefined, light: number, wide: number, high: number): Promise<Uint8Array> {
  const mark = light === 2 ? [0xff, 0xee, 0, 14, 65, 100, 111, 98, 101, 0, 100, 0, 0, 0, 0, 0] : [], shared = tables ? tables.slice(2, -2) : [];
  const picture = await createImageBitmap(new Blob([new Uint8Array([0xff, 0xd8, ...mark, ...shared]), from.slice(2)], { type: 'image/jpeg' })), pen = new OffscreenCanvas(wide, high).getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(picture, 0, 0);
  picture.close();
  return new Uint8Array(pen.getImageData(0, 0, wide, high).data.buffer);
}

/** Colours that were made darker by what is see-through get their own strength again. */
export function strong(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) { const a = data[i + 3]!; if (a && a < 255) for (let k = 0; k < 3; k++) data[i + k] = data[i + k]! * 255 / a; }
}

/** The dots of the first page, upright. */
export async function openTiff(b: Uint8Array): Promise<Dots> {
  const v = view(b), little = b[0] === 0x49, { tags } = page(b, v.getUint32(4, little)), get = (tag: number, other: number) => first(tags, tag, other);
  if (whyNot(tags)) throw new Error('not read');
  const width = get(256, 0), height = get(257, 0), how = get(259, 1), light = get(262, 0), bits = get(258, 1), samples = get(277, 1), planes = get(284, 1) === 2 ? samples : 1, apart = planes > 1 ? 1 : samples;
  const tiled = tags.has(322), wide = tiled ? get(322, 0) : width, high = tiled ? get(323, 0) : Math.min(height, get(278, height)), starts = tags.get(tiled ? 324 : 273), sizes = tags.get(tiled ? 325 : 279), extra = get(338, 0), map = tags.get(320);
  const colours = light === 2 || light === 6 ? 3 : light === 5 ? 4 : 1;
  if (!starts || !sizes || !wide || !high || samples < colours && how !== 7 || light === 3 && !map) throw new Error('no dots');
  const across = Math.ceil(width / wide), down = Math.ceil(height / high), out = new Uint8ClampedArray(width * height * 4), row = Math.ceil(wide * apart * bits / 8), most = (1 << bits) - 1;
  if (starts.length < across * down * planes) throw new Error('short');
  for (let i = 3; i < out.length; i += 4) out[i] = 255;
  for (let n = 0; n < across * down * planes; n++) {
    const plane = Math.floor(n / (across * down)), x0 = n % across * wide, y0 = Math.floor(n % (across * down) / across) * high, rows = tiled ? high : Math.min(high, height - y0), size = row * rows;
    let from = b.subarray(starts[n], starts[n]! + sizes[n]!);
    if (starts[n]! + sizes[n]! > b.length || how === 1 && from.length < size) throw new Error('short');
    if (how === 7) { // it comes as dots of four colours
      const dots = await jpeg(from, tags.get(347), light, wide, rows);
      for (let y = 0; y < rows && y0 + y < height; y++) out.set(dots.subarray(y * wide * 4, (y * wide + Math.min(wide, width - x0)) * 4), ((y0 + y) * width + x0) * 4);
      continue;
    }
    if (get(266, 1) === 2) from = from.map(c => { let r = 0; for (let k = 0; k < 8; k++) { r = r << 1 | c & 1; c >>= 1; } return r; }); // each byte stands the other way round, before it is unpacked
    const raw = how === 1 ? from.slice(0, size) : how === 5 ? lzw(from, size) : how === 32773 ? packbits(from, size) : await inflate(from, size), deep = new DataView(raw.buffer, raw.byteOffset, raw.length);
    if (get(317, 1) === 2 && how !== 1 && how !== 32773) for (let y = 0; y < rows; y++) {
      if (bits === 8) for (let i = y * row + apart; i < (y + 1) * row; i++) raw[i] = raw[i]! + raw[i - apart]!;
      else if (bits === 16) for (let i = y * row + apart * 2; i < (y + 1) * row; i += 2) deep.setUint16(i, deep.getUint16(i, little) + deep.getUint16(i - apart * 2, little), little);
    }
    /** One number of a dot, from 0 to 255; for a list of colours its place in the list. */
    const at = (y: number, i: number) => bits === 8 ? raw[y * row + i]! : bits === 16 ? raw[y * row + i * 2 + (little ? 1 : 0)]! : raw[y * row + (i * bits >> 3)]! >> 8 - bits - (i * bits & 7) & most, scale = bits < 8 && light !== 3 ? 255 / most : 1;
    for (let y = 0; y < rows && y0 + y < height; y++) for (let x = 0; x < wide && x0 + x < width; x++) {
      const o = ((y0 + y) * width + x0 + x) * 4;
      for (let s = 0; s < apart; s++) {
        const which = plane + s, value = at(y, x * apart + s) * scale;
        if (which === colours && extra) out[o + 3] = value;
        else if (which >= colours) continue;
        else if (light === 5) { if (which < 3) out[o + which] = 255 - value; else for (let k = 0; k < 3; k++) out[o + k] = out[o + k]! * (255 - value) / 255; } // simple, with no profile of a printer
        else if (light === 2) out[o + which] = value;
        else if (light === 3) { const i = at(y, x * apart + s), n = map!.length / 3; out[o] = map![i]! >> 8; out[o + 1] = map![n + i]! >> 8; out[o + 2] = map![2 * n + i]! >> 8; }
        else out[o] = out[o + 1] = out[o + 2] = light === 0 ? 255 - value : value;
      }
    }
  }
  if (extra === 1) strong(out);
  return upright({ data: out, width, height }, get(274, 1));
}
/** 2 to 8: how it lies in the file. */
function upright({ data, width, height }: Dots, turn: number): Dots {
  if (turn < 2 || turn > 8) return { data, width, height };
  const swap = turn > 4, w = swap ? height : width, h = swap ? width : height, from = new Uint32Array(data.buffer), to = new Uint32Array(w * h), end = width * height;
  // where the first dot stands in the file, and the way to the next one and to the next row
  const [start, right, down] = ([[width - 1, -1, width], [end - 1, -1, -width], [end - width, 1, -width], [0, width, 1], [end - width, -width, 1], [end - 1, -width, -1], [width - 1, width, -1]] as const)[turn - 2]!;
  for (let y = 0, o = 0; y < h; y++) for (let x = 0, i = start + y * down; x < w; x++, i += right) to[o++] = from[i]!;
  return { data: new Uint8ClampedArray(to.buffer), width: w, height: h };
}

const ROWS = 256;
/** Writes a TIFF with every dot as it is: red, green and blue, and what is see-through when there is some. Packed as Deflate, which nothing loses. */
export async function writeTiff(width: number, height: number, clear: boolean, take: (top: number, rows: number) => Uint8ClampedArray): Promise<Blob> {
  const n = clear ? 4 : 3, strips: Uint8Array<ArrayBuffer>[] = [];
  for (let top = 0; top < height; top += ROWS) {
    const rows = Math.min(ROWS, height - top), data = take(top, rows), raw = new Uint8Array(width * rows * n);
    // each number less that of the dot before it: that packs better
    for (let y = 0, o = 0; y < rows; y++) for (let x = 0; x < width; x++) { const i = (y * width + x) * 4; for (let k = 0; k < n; k++) raw[o++] = data[i + k]! - (x ? data[i - 4 + k]! : 0); }
    strips.push(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()));
  }
  const many = strips.length, tags: [number, number, number[]][] = [
    [256, 4, [width]], [257, 4, [height]], [258, 3, Array(n).fill(8)], [259, 3, [8]], [262, 3, [2]], [273, 4, []], [274, 3, [1]], [277, 3, [n]], [278, 4, [ROWS]], [279, 4, strips.map(s => s.length)], [282, 5, [72, 1]], [283, 5, [72, 1]], [284, 3, [1]], [296, 3, [2]], [317, 3, [2]], ...clear ? [[338, 3, [2]] as [number, number, number[]]] : [],
  ];
  const more = 8 + 2 + tags.length * 12 + 4, head = new Uint8Array(more + many * 8 + 32), v = view(head);
  let at = more, from = head.length;
  tags.find(t => t[0] === 273)![2] = strips.map(s => { const here = from; from += s.length + (s.length & 1); return here; });
  if (from > 0xffffffff) throw new Error('large');
  v.setUint16(0, 0x4949); v.setUint16(2, 42, true); v.setUint32(4, 8, true); v.setUint16(8, tags.length, true);
  for (const [i, [tag, type, list]] of tags.entries()) {
    const e = 10 + i * 12, size = type === 3 ? 2 : 4, put = (p: number, x: number) => size === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true);
    v.setUint16(e, tag, true); v.setUint16(e + 2, type, true); v.setUint32(e + 4, type === 5 ? 1 : list.length, true);
    let p = e + 8;
    if (list.length * size > 4) { v.setUint32(p, at, true); p = at; at += list.length * size; }
    for (const [k, x] of list.entries()) put(p + k * size, x);
  }
  return new Blob([head, ...strips.flatMap(s => s.length & 1 ? [s, new Uint8Array(1)] : [s])], { type: 'image/tiff' });
}
