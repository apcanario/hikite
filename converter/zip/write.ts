// Writes a ZIP: each file packed by the browser (Deflate), or as it is when that is not smaller. ZIP64 where a number does not fit into the first form: over 4 GB, or over 65,535 files.
import { add, deflate, end, pieces, shrinks, START, type Done, type Item, type Step } from './pack.ts';

const WIDE = 0xffffffff, MANY = 0xffff;
/** One file as it stands in the ZIP. */
export interface Packed extends Done { method: 0 | 8; body: Blob }

export async function packOne({ name, data }: Item, step: Step): Promise<Packed> {
  if (!data) return { name, folder: true, size: 0, sum: 0, method: 0, body: new Blob() };
  let sum = START;
  const read = async function* () { for await (const bytes of pieces(data, name)) { sum = add(sum, bytes); step(bytes.length); yield bytes; } };
  const small = await shrinks(data, name) ? await deflate(read()) : undefined;
  if (!small) for await (const _ of read()) { /* only its sum */ }
  const packs = !!small && small.size < data.size;
  return { name, folder: false, size: data.size, sum: end(sum), method: packs ? 8 : 0, body: packs ? small : data };
}

const letters = (name: string) => new TextEncoder().encode(name);
/** Lays the packed files behind each other, with the head of each and the list at the end. */
export const lay = (files: Packed[], at?: Date): Blob => new Blob(laid(files, at), { type: 'application/zip' });
export function laid(files: Packed[], at = new Date()): (Blob | Uint8Array<ArrayBuffer>)[] {
  const time = at.getHours() << 11 | at.getMinutes() << 5 | at.getSeconds() >> 1, date = Math.max(0, at.getFullYear() - 1980) << 9 | at.getMonth() + 1 << 5 | at.getDate();
  const parts: (Blob | Uint8Array<ArrayBuffer>)[] = [], list: Uint8Array<ArrayBuffer>[] = [];
  let place = 0;
  /** A head (`own`), or a line of the list. What is too large for its place says so there, and stands whole in a field of ZIP64. */
  const record = (f: Packed, own: boolean): Uint8Array<ArrayBuffer> => {
    const name = letters(f.folder ? `${f.name}/` : f.name), large = f.size >= WIDE || f.body.size >= WIDE;
    const wide = [...large ? [f.size, f.body.size] : [], ...!own && place >= WIDE ? [place] : []], extra = wide.length ? 4 + wide.length * 8 : 0;
    const b = new Uint8Array((own ? 30 : 46) + name.length + extra), v = new DataView(b.buffer), from = own ? 4 : 6, version = wide.length ? 45 : 20;
    v.setUint32(0, own ? 0x04034b50 : 0x02014b50, true); if (!own) v.setUint16(4, version, true);
    // 0x800: the name is UTF-8
    for (const [i, n] of [version, 0x800, f.method, time, date].entries()) v.setUint16(from + i * 2, n, true);
    v.setUint32(from + 10, f.sum, true); v.setUint32(from + 14, large ? WIDE : f.body.size, true); v.setUint32(from + 18, large ? WIDE : f.size, true);
    v.setUint16(from + 22, name.length, true); v.setUint16(from + 24, extra, true);
    if (!own) { v.setUint32(38, f.folder ? 0x10 : 0, true); v.setUint32(42, Math.min(place, WIDE), true); }
    b.set(name, own ? 30 : 46);
    if (extra) { const e = b.length - extra; v.setUint16(e, 1, true); v.setUint16(e + 2, extra - 4, true); for (const [i, n] of wide.entries()) v.setBigUint64(e + 4 + i * 8, BigInt(n), true); }
    return b;
  };
  for (const f of files) {
    const own = record(f, true);
    list.push(record(f, false)); parts.push(own, f.body);
    place += own.length + f.body.size;
  }
  const size = list.reduce((n, b) => n + b.length, 0), count = files.length, wide = place >= WIDE || size >= WIDE || count >= MANY;
  if (wide) {
    const v = new DataView(new ArrayBuffer(76));
    v.setUint32(0, 0x06064b50, true); v.setBigUint64(4, 44n, true); v.setUint16(12, 45, true); v.setUint16(14, 45, true);
    for (const [i, n] of [count, count, size, place].entries()) v.setBigUint64(24 + i * 8, BigInt(n), true);
    v.setUint32(56, 0x07064b50, true); v.setBigUint64(64, BigInt(place + size), true); v.setUint32(72, 1, true);
    list.push(new Uint8Array(v.buffer));
  }
  const last = new DataView(new ArrayBuffer(22));
  last.setUint32(0, 0x06054b50, true); for (const o of [8, 10]) last.setUint16(o, Math.min(count, MANY), true); last.setUint32(12, Math.min(size, WIDE), true); last.setUint32(16, Math.min(place, WIDE), true);
  return [...parts, ...list, new Uint8Array(last.buffer)];
}
