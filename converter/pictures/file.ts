// What a file says of itself, from its bytes. Its name and the type that the browser gives are not asked: both can lie.
import { heic } from './heic.ts';
import { tiff } from './tiff.ts';

/** What goes in, and what comes out. */
export type Kind = 'image/heic' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/tiff' | 'image/bmp';
export type Goal = Exclude<Kind, 'image/heic'> | 'application/pdf';
export interface Facts {
  type: Kind; width: number; height: number;
  /** It can hold see-through parts. If it does, only its dots say. */
  alpha: boolean;
  /** It moves: an APNG, an animated WebP, a HEIC with a film. */
  moves: boolean;
  /** A phone put a short film, or the extra brightness of HDR, into the photo. */
  live: boolean; hdr: boolean;
  date: boolean; place: boolean; camera: boolean;
  /** Words that are none of these three: a title, a program, a copyright. */
  notes: boolean;
  /** The mark that says how to turn it: 1 is upright. */
  turn: number;
  /** More colours than sRGB, or 16 bits for each. */
  wide: boolean; deep: boolean;
  /** Its colours are those of Display P3, as a phone writes them. Only for what this tool opens itself. */
  p3: boolean;
  /** All its colours change a little, for hikite opens it and does not turn them by their own profile, or they are those of print. */
  shift: '' | 'profile' | 'print';
  /** How many pictures or pages it holds. */
  pages: number;
  /** What it is, when it is of a kind that this tool does not read: "a TIFF that is packed as a fax". */
  not: string;
}
export const text = (b: Uint8Array, from: number, to: number) => { let s = ''; for (let i = from; i < Math.min(to, b.length); i++) s += String.fromCharCode(b[i]!); return s; };
export const view = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** The name of what is in the bytes, for a file that this tool does not read too. */
export function named(b: Uint8Array): string {
  const at = (from: number, word: string) => text(b, from, from + word.length) === word;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'JPEG';
  if (at(0, '\x89PNG\r\n\x1a\n')) return 'PNG';
  if (at(0, 'RIFF') && at(8, 'WEBP')) return 'WebP';
  if (at(4, 'ftyp')) { const of = text(b, 8, 32); return /avif|avis/.test(of) ? 'AVIF' : /hei|hev|mif1|msf1/.test(of) ? 'HEIC' : 'MP4'; }
  if (at(0, 'GIF8')) return 'GIF';
  if (at(0, 'BM')) return 'BMP';
  if (at(0, 'II*\0') || at(0, 'MM\0*')) return 'TIFF';
  if (at(0, 'II+\0') || at(0, 'MM\0+')) return 'BigTIFF';
  if (at(0, '%PDF')) return 'PDF';
  if (at(0, '8BPS')) return 'PSD';
  if (at(0, 'PK\x03\x04')) return 'ZIP';
  if (/<svg[\s>]/i.test(text(b, 0, 1000))) return 'SVG';
  return '';
}

/** Tags that say how the picture is stored, and nothing of a person: size, dots for each inch, version, colour space. */
const FORM = new Set([0xfe, 0xff, 0x10a, 0x11d, 0x129, 0x13d, 0x13e, 0x13f, 0x140, 0x142, 0x143, 0x144, 0x145, 0x14a, 0x152, 0x153, 0x15b, 0x2bc, 0x8773, 0x100, 0x101, 0x102, 0x103, 0x106, 0x111, 0x115, 0x116, 0x117, 0x11a, 0x11b, 0x11c, 0x128, 0x201, 0x202, 0x212, 0x213, 0x214, 0x9000, 0x9101, 0x9102, 0xa000, 0xa001, 0xa002, 0xa003, 0xa005]);
/** EXIF: a small TIFF. A broken one says nothing, and the picture is still good. */
export function exif(b: Uint8Array, f: Facts): void {
  if (text(b, 0, 6) === 'Exif\0\0') b = b.subarray(6);
  const v = view(b), little = b[0] === 0x49;
  const each = (at: number, does: (tag: number, value: number) => void) => {
    for (let n = v.getUint16(at, little), i = 0; i < n; i++) { const e = at + 2 + i * 12; does(v.getUint16(e, little), v.getUint16(e + 2, little) === 3 ? v.getUint16(e + 8, little) : v.getUint32(e + 8, little)); }
  };
  const pages: number[] = [];
  const part = (at: number, does: (tag: number, value: number) => void) => { try { each(at, does); } catch { /* cut or broken: what was read stands, and the next part has its own turn */ } };
  try {
    part(v.getUint32(4, little), (tag, value) => {
      if (tag === 0x112) f.turn = value >= 1 && value <= 8 ? value : 1;
      else if (tag === 0x132) f.date = true;
      else if (tag === 0x10f || tag === 0x110) f.camera = true;
      else if (tag === 0x8769 || tag === 0x8825) pages.push(tag, value);
      else if (!FORM.has(tag)) f.notes = true;
    });
    for (let i = 0; i < pages.length; i += 2) part(pages[i + 1]!, own => {
      if (pages[i] === 0x8825) { if (own === 2 || own === 4) f.place = true; }
      else if (own >= 0x9003 && own <= 0x9012 || own >= 0x9290 && own <= 0x9292) f.date = true;
      else if (own === 0x9286 || own === 0x927c || own === 0xa420 || own === 0xa430) f.notes = true;
      else if (!FORM.has(own)) f.camera = true; // the lens, the light, a serial number
    });
  } catch { /* it has no head */ }
}
export function xmp(words: string, f: Facts): void {
  f.notes = true;
  if (/MotionPhoto|MicroVideo/.test(words)) f.live = true;
  if (/hdrgm:|HDRGainMap/.test(words)) f.hdr = true;
  if (/GPSLatitude|GPSLongitude/.test(words)) f.place = true;
  if (/DateTimeOriginal|CreateDate|DateCreated/.test(words)) f.date = true;
  if (/tiff:(Make|Model)/.test(words)) f.camera = true;
}
/** A profile that is not sRGB. Its name stands in it in letters of one or two bytes. */
export const isWide = (words: string) => !/sRGB/.test(words.replaceAll('\0', ''));

function jpeg(b: Uint8Array, f: Facts): void {
  const v = view(b);
  for (let at = 2; at + 4 <= b.length;) {
    if (b[at] !== 0xff) return;
    const mark = b[at + 1]!;
    if (mark === 0xff) { at++; continue; }
    if (mark === 0xda) return; // the dots begin
    if (mark === 0x01 || mark >= 0xd0 && mark <= 0xd8) { at += 2; continue; }
    const end = at + 2 + v.getUint16(at + 2), from = at + 4, says = (word: string) => text(b, from, from + word.length) === word;
    if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc && end <= b.length) { f.height = v.getUint16(from + 1); f.width = v.getUint16(from + 3); if (b[from + 5] === 4) f.wide = true; }
    else if (mark === 0xe1 && says('Exif\0')) exif(b.subarray(from, end), f);
    else if (mark === 0xe1 && says('http://ns.adobe.com/')) xmp(text(b, from, end), f);
    else if (mark === 0xe2 && says('ICC_PROFILE\0') && b[from + 12] === 1) f.wide ||= isWide(text(b, from, end));
    else if (mark === 0xed || mark === 0xfe) f.notes = true;
    at = end;
  }
}
/** The profile in a PNG is packed, and the name before it is free words. One that does not open counts as wide: what is not known is said. */
async function unpacked(b: Uint8Array): Promise<string> {
  const open = new Blob([b.slice(b.indexOf(0) + 2)]).stream().pipeThrough(new DecompressionStream('deflate'));
  const from = open.getReader();
  let words = '';
  // its name stands at the start; the rest is not unpacked, for a small file can hold a very large one
  try { while (words.length < 20_000) { const { done, value } = await from.read(); if (done) break; words += text(value, 0, 20_000); } } catch { return words; }
  void from.cancel().catch(() => {});
  return words;
}
async function png(b: Uint8Array, f: Facts): Promise<void> {
  const v = view(b);
  for (let at = 8; at + 12 <= b.length;) {
    const size = v.getUint32(at), name = text(b, at + 4, at + 8), from = at + 8, end = from + size;
    if (name === 'IHDR') { f.width = v.getUint32(from); f.height = v.getUint32(from + 4); f.deep = b[from + 8] === 16; f.alpha = b[from + 9]! >= 4; }
    else if (name === 'tRNS') f.alpha = true;
    else if (name === 'acTL') f.moves = v.getUint32(from) > 1;
    else if (name === 'eXIf') exif(b.subarray(from, end), f);
    else if (name === 'iCCP') f.wide = isWide(await unpacked(b.subarray(from, end)));
    else if (name === 'tIME') f.date = true;
    else if (/^[tiz](EXt|TXt)$/.test(name)) { const words = text(b, from, end); if (words.startsWith('XML:com.adobe.xmp')) xmp(words, f); else f.notes = true; }
    else if (name === 'IEND') return;
    at = end + 4;
  }
}
function webp(b: Uint8Array, f: Facts): void {
  const v = view(b), three = (at: number) => b[at]! | b[at + 1]! << 8 | b[at + 2]! << 16;
  for (let at = 12; at + 8 <= b.length;) {
    const name = text(b, at, at + 4), size = v.getUint32(at + 4, true), from = at + 8, end = from + size;
    if (name === 'VP8X') { f.alpha = !!(b[from]! & 0x10); f.moves = !!(b[from]! & 0x02); f.width = three(from + 4) + 1; f.height = three(from + 7) + 1; }
    else if (name === 'VP8 ' && !f.width) { f.width = v.getUint16(from + 6, true) & 0x3fff; f.height = v.getUint16(from + 8, true) & 0x3fff; }
    else if (name === 'VP8L') { const bits = v.getUint32(from + 1, true); if (!f.width) { f.width = (bits & 0x3fff) + 1; f.height = (bits >>> 14 & 0x3fff) + 1; } f.alpha ||= !!(bits >>> 28 & 1); }
    else if (name === 'EXIF') exif(b.subarray(from, end), f);
    else if (name === 'XMP ') xmp(text(b, from, end), f);
    else if (name === 'ICCP') f.wide = isWide(text(b, from, end));
    at = end + (size & 1);
  }
}
/** The size, and if it can be see-through. A height below zero says that the first row stands first. */
function bmp(b: Uint8Array, f: Facts): void {
  const v = view(b), head = v.getUint32(14, true);
  if (head === 12) { f.width = v.getUint16(18, true); f.height = v.getUint16(20, true); return; }
  f.width = v.getInt32(18, true); f.height = Math.abs(v.getInt32(22, true));
  f.alpha = head >= 56 && v.getUint32(66, true) !== 0;
  f.wide = head >= 108 && /^(DEBM|KNIL)$/.test(text(b, 70, 74)); // a profile of its own
}
const READERS: Record<string, [Kind, (b: Uint8Array, f: Facts) => void | Promise<void>]> = { JPEG: ['image/jpeg', jpeg], PNG: ['image/png', png], WebP: ['image/webp', webp], HEIC: ['image/heic', heic], TIFF: ['image/tiff', tiff], BMP: ['image/bmp', bmp] };

/** The facts of a picture that this tool knows. null: it is none of them, or it does not say how large it is. */
export async function read(b: Uint8Array): Promise<Facts | null> {
  const reader = READERS[named(b)];
  if (!reader) return null;
  const f: Facts = { type: reader[0], width: 0, height: 0, alpha: false, moves: false, live: false, hdr: false, date: false, place: false, camera: false, notes: false, turn: 1, wide: false, deep: false, p3: false, shift: '', pages: 1, not: '' };
  try { await reader[1](b, f); } catch { /* it ends in the middle of its head */ }
  return f.width > 0 && f.height > 0 || f.not ? f : null;
}
