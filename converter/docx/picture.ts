// The pictures of a document as each result can hold them: JPEG and PNG stay as they are, what the browser opens beside them becomes a PNG. For a worker.
import { named } from '../../kit/pages-words.ts';
import type { Picture } from '../../kit/doc.ts';

/** The most dots that are opened: more than that takes the room of a phone. */
const MOST = 80_000_000;
/** Size from the first bytes, before a browser takes room for the dots. */
export function sizeOf(b: Uint8Array): { width: number; height: number } | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), is = named(b);
  if (is === 'PNG') return b.length > 24 ? { width: v.getUint32(16), height: v.getUint32(20) } : null;
  if (is === 'GIF') return b.length > 10 ? { width: v.getUint16(6, true), height: v.getUint16(8, true) } : null;
  if (is === 'BMP') return b.length > 26 ? { width: Math.abs(v.getInt32(18, true)), height: Math.abs(v.getInt32(22, true)) } : null;
  if (is !== 'JPEG') return null;
  for (let at = 2; at + 9 < b.length && b[at] === 0xff;) {
    const mark = b[at + 1]!;
    if (mark === 0xff) { at++; continue; }
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return { width: v.getUint16(at + 7), height: v.getUint16(at + 5) };
    at += 2 + v.getUint16(at + 2);
  }
  return null;
}
/** The name of a kind that no browser draws, or nothing. */
export function kindOf(b: Uint8Array): string {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), is = named(b);
  if (b.length > 44 && v.getUint32(0, true) === 1 && v.getUint32(40, true) === 0x464d4520) return 'EMF';
  if (b.length > 18 && (v.getUint32(0, true) === 0x9ac6cdd7 || v.getUint32(0, true) === 0x00090001)) return 'WMF';
  return ['TIFF', 'HEIC', 'SVG', 'PSD', 'PDF'].includes(is) ? is : '';
}
export async function lookAt(data: Uint8Array<ArrayBuffer>): Promise<Picture | { not: string }> {
  const not = kindOf(data), size = sizeOf(data), is = named(data);
  if (not) return { not };
  if (size && size.width * size.height > MOST) return { not: 'very large' };
  const type = is === 'JPEG' ? 'image/jpeg' : is === 'PNG' ? 'image/png' : is === 'GIF' ? 'image/gif' : is === 'WebP' ? 'image/webp' : is === 'BMP' ? 'image/bmp' : '';
  const map = await createImageBitmap(new Blob([data], { type })).catch(() => null);
  if (!map) return { not: 'broken' };
  try {
    const { width, height } = map;
    // the plain kinds go in as they are, with no new loss. A PNG can stand in rows that jump, and a JPEG can be turned by a mark or have the four colours of print: those are drawn anew
    const jpeg = is === 'JPEG' && plainJpeg(data);
    if (jpeg) return { data: new Blob([jpeg], { type }), type: 'image/jpeg', width, height };
    if (is === 'PNG' && data[24]! <= 8 && data[28] === 0) return { data: new Blob([data], { type }), type: 'image/png', width, height };
    const canvas = new OffscreenCanvas(width, height), to = is === 'JPEG' ? 'image/jpeg' : 'image/png';
    canvas.getContext('2d')!.drawImage(map, 0, 0);
    return { data: await canvas.convertToBlob({ type: to, quality: .92 }), type: to, width, height };
  } finally { map.close(); }
}
/** The JPEG without its notes (Exif: a date, a place, a camera), or null when it must be drawn anew: it is turned by a mark, or has four colours. */
export function plainJpeg(b: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), away: [number, number][] = [];
  for (let at = 2; at + 10 < b.length && b[at] === 0xff;) {
    const mark = b[at + 1]!, next = at + 2 + v.getUint16(at + 2);
    if (mark === 0xff) { at++; continue; }
    if (mark === 0xe1) {
      const from = at + 10, low = b[from] === 0x49;
      if (String.fromCharCode(...b.subarray(at + 4, at + 8)) === 'Exif' && from + 10 < next) {
        const list = from + v.getUint32(from + 4, low);
        for (let i = 0; list + 2 < next && i < v.getUint16(list, low) && list + 14 + i * 12 <= next; i++) if (v.getUint16(list + 2 + i * 12, low) === 0x112 && v.getUint16(list + 10 + i * 12, low) > 1) return null;
      }
      away.push([at, next]);
    }
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) {
      if (b[at + 9] === 4) return null;
      const out = new Uint8Array(b.length - away.reduce((n, [f, t]) => n + t - f, 0));
      let from = 0, to = 0;
      for (const [f, t] of [...away, [b.length, b.length]] as [number, number][]) { out.set(b.subarray(from, f), to); to += f - from; from = t; }
      return out;
    }
    at = next;
  }
  return null;
}
