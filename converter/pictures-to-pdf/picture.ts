// What a JPEG, a PNG or a WebP says of itself, from its bytes, and a JPEG with nothing in it but the picture.
import { named } from '../../kit/pages-words.ts';

export interface Facts {
  type: 'image/jpeg' | 'image/png' | 'image/webp'; width: number; height: number;
  /** Words beside the picture: a date, a place, a camera, a title. */
  notes: boolean;
  /** More than one picture: only the first one becomes a page. */
  moves: boolean;
  /** What a phone puts behind a photo: a short film, or the extra brightness of HDR. */
  behind: boolean;
  /** A WebP that was made smaller with a loss, as a photo. It goes in as a JPEG. */
  photo: boolean;
  /** 16 bits for a colour, or a PNG or a WebP with more colours than sRGB. */
  deep: boolean; wide: boolean;
  /** Four colours, for a printer. */
  print: boolean;
}
/** The bytes of a JPEG that a PDF can hold as they are. `turn`: the mark that turns it, 1 is upright. `colours`: 1 grey, 3 colour, 4 print. `profile`: its own colours, when they are not sRGB. */
export interface Jpeg { bytes: Uint8Array<ArrayBuffer>[]; turn: number; colours: number; profile: Uint8Array<ArrayBuffer> | null }

const text = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
const view = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const isWide = (profile: Uint8Array) => { let s = ''; for (const c of profile.subarray(0, 20_000)) if (c) s += String.fromCharCode(c); return !/sRGB/.test(s); };
const joined = (all: Uint8Array[]) => { const b = new Uint8Array(all.reduce((n, a) => n + a.length, 0)); let at = 0; for (const a of all) { b.set(a, at); at += a.length; } return b; };

/** The mark in EXIF that says how to turn the picture. A broken one says nothing. */
function turnOf(b: Uint8Array): number {
  try {
    const v = view(b), little = b[0] === 0x49, at = v.getUint32(4, little);
    for (let n = v.getUint16(at, little), i = 0; i < n; i++) { const e = at + 2 + i * 12; if (v.getUint16(e, little) === 0x112) { const turn = v.getUint16(e + 8, little); return turn >= 1 && turn <= 8 ? turn : 1; } }
  } catch { /* cut */ }
  return 1;
}
/** Goes through a JPEG up to its end. What is no part of the picture stays out. null: it is broken, or of a kind that a PDF does not hold. */
export function jpeg(b: Uint8Array<ArrayBuffer>, f?: Facts): Jpeg | null {
  const v = view(b), out: Uint8Array<ArrayBuffer>[] = [b.subarray(0, 2)], profile: Uint8Array[] = [], j: Jpeg = { bytes: out, turn: 1, colours: 0, profile: null };
  let plain = true;
  for (let at = 2; at + 2 <= b.length;) {
    if (b[at] !== 0xff) return null;
    const mark = b[at + 1]!;
    if (mark === 0xff) { at++; continue; }
    if (mark === 0xd9) {
      out.push(b.subarray(at, at + 2));
      if (f && b.length - at > 1000) f.behind = true;
      if (profile.length) { const all = joined(profile); if (isWide(all)) j.profile = all; }
      return j.colours && plain ? j : null;
    }
    if (at + 4 > b.length) return null;
    const end = at + 2 + v.getUint16(at + 2), from = at + 4, says = (word: string) => text(b, from, from + word.length) === word;
    if (end > b.length) return null;
    let keep = true;
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) {
      j.colours = b[from + 5]!; if (f) { f.height = v.getUint16(from + 1); f.width = v.getUint16(from + 3); f.print = j.colours === 4; }
      plain = [0xc0, 0xc1, 0xc2].includes(mark) && b[from] === 8 && [1, 3, 4].includes(j.colours); // the kinds that each reader of PDF knows
    } else if (mark === 0xe1) { keep = false; if (f) f.notes = true; if (says('Exif\0\0')) j.turn = turnOf(b.subarray(from + 6, end)); }
    else if (mark === 0xe2) { keep = false; if (says('ICC_PROFILE\0')) profile[b[from + 12]! - 1] = b.subarray(from + 14, end); }
    else if (mark !== 0xe0 && mark !== 0xee && mark >= 0xe0 && mark <= 0xef || mark === 0xfe) { keep = false; if (f && (mark === 0xed || mark === 0xfe)) f.notes = true; }
    if (keep) out.push(b.subarray(at, end));
    at = end;
    if (mark !== 0xda) continue;
    // the dots: up to the next mark that is no part of them
    let to = at;
    while (to + 1 < b.length && !(b[to] === 0xff && b[to + 1] !== 0 && !(b[to + 1]! >= 0xd0 && b[to + 1]! <= 0xd7))) to++;
    out.push(b.subarray(at, to)); at = to;
  }
  return null;
}
function png(b: Uint8Array, f: Facts): void {
  const v = view(b);
  for (let at = 8; at + 12 <= b.length;) {
    const size = v.getUint32(at), name = text(b, at + 4, at + 8), from = at + 8;
    if (name === 'IHDR') { f.width = v.getUint32(from); f.height = v.getUint32(from + 4); f.deep = b[from + 8] === 16; }
    else if (name === 'acTL') f.moves = v.getUint32(from) > 1;
    else if (name === 'iCCP') f.wide = !/^sRGB/.test(text(b, from, from + 79)); // its colours are packed: the name says what it is, and one that is not known counts as wide
    else if (name === 'eXIf' || name === 'tIME' || /^[tiz](EXt|TXt)$/.test(name)) f.notes = true;
    else if (name === 'IEND') return;
    at = from + size + 4;
  }
}
function webp(b: Uint8Array, f: Facts): void {
  const v = view(b), three = (at: number) => b[at]! | b[at + 1]! << 8 | b[at + 2]! << 16;
  for (let at = 12; at + 8 <= b.length;) {
    const name = text(b, at, at + 4), size = v.getUint32(at + 4, true), from = at + 8;
    if (name === 'VP8X') { f.moves = !!(b[from]! & 2); f.width = three(from + 4) + 1; f.height = three(from + 7) + 1; }
    else if (name === 'VP8 ') { f.photo = true; f.width ||= v.getUint16(from + 6, true) & 0x3fff; f.height ||= v.getUint16(from + 8, true) & 0x3fff; }
    else if (name === 'VP8L') { const bits = v.getUint32(from + 1, true); f.width ||= (bits & 0x3fff) + 1; f.height ||= (bits >>> 14 & 0x3fff) + 1; }
    else if (name === 'EXIF' || name === 'XMP ') f.notes = true;
    else if (name === 'ICCP') f.wide = isWide(b.subarray(from, from + size));
    else if (name === 'ANMF') { if (text(b, from + 16, from + 20) === 'VP8 ') f.photo = true; }
    at = from + size + (size & 1);
  }
}
/** null: it is none of the three, or it does not say how large it is. */
export function read(b: Uint8Array<ArrayBuffer>): Facts | null {
  const type = ({ JPEG: 'image/jpeg', PNG: 'image/png', WebP: 'image/webp' } as const)[named(b)];
  if (!type) return null;
  const f: Facts = { type, width: 0, height: 0, notes: false, moves: false, behind: false, photo: false, deep: false, wide: false, print: false };
  try { if (type === 'image/jpeg') jpeg(b, f); else if (type === 'image/png') png(b, f); else webp(b, f); } catch { /* it ends in the middle */ }
  return f.width && f.height ? f : null;
}
