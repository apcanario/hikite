// Reads a ZIP of a stranger: the list at its end, and one file at a time out of it, counted and checked while it unpacks. Nothing in it is run or opened.
// It reads pieces of the file, never all of it, and also ZIP64. kit/zip-read.ts takes the whole file into memory and asks for no sum, so this reader stands here (backlog 212).
import { cp437, namer, parts } from './names.ts';

/** Why it did not go. `file`: the name of the file in the ZIP. */
export type Why = 'no-zip' | 'broken' | 'parts' | 'many' | 'locked' | 'method' | 'sum' | 'longer' | 'shorter' | 'large' | 'unread' | 'write';
export class Bad extends Error {
  why: Why; file: string;
  constructor(why: Why, file = '') { super(why); this.why = why; this.file = file; }
}

export interface Entry {
  /** The safe path, with "/" between folders. */
  name: string;
  /** The name as it stands in the ZIP, when it is another one. */
  was?: string;
  folder: boolean; size: number; packed: number; method: number; sum: number; at: number;
  locked: boolean; link: boolean;
}
export interface Listing {
  entries: Entry[];
  /** The bytes before the list: no file of it goes further. */
  end: number;
  comments: boolean;
  /** A name said nothing of its letters and is no UTF-8: it is read as DOS wrote it, and can look wrong. */
  guessed: boolean;
}

export const MOST_FILES = 100_000;
const MOST_LIST = 64_000_000;
/** How a file is packed, in words, for the ways that do not go. */
export const METHODS: Record<number, string> = { 1: 'Shrink', 6: 'Implode', 9: 'Deflate64', 12: 'BZip2', 14: 'LZMA', 93: 'Zstandard', 95: 'XZ', 98: 'PPMd', 99: 'AES' };
export const canUnpack = (e: Entry) => !e.locked && (e.method === 0 || e.method === 8);

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
export const add = (sum: number, bytes: Uint8Array) => { for (let i = 0; i < bytes.length; i++) sum = TABLE[(sum ^ bytes[i]!) & 255]! ^ sum >>> 8; return sum; };

async function piece(file: Blob, from: number, to: number): Promise<DataView<ArrayBuffer>> {
  if (from < 0 || to > file.size || to < from) throw new Bad('broken');
  const bytes = await file.slice(from, to).arrayBuffer().catch(() => { throw new Bad('unread'); });
  return new DataView(bytes);
}
const long = (v: DataView, at: number) => { const n = v.getBigUint64(at, true); if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new Bad('broken'); return Number(n); };

/** The record at the end, also the long form (ZIP64): how many files, where the list is, and how long it is. */
async function end(file: Blob): Promise<{ count: number; size: number; from: number; before: number; comment: boolean; wide: boolean }> {
  const tail = await piece(file, Math.max(0, file.size - 65_557 - 20), file.size), base = file.size - tail.byteLength;
  let found = -1;
  for (let at = tail.byteLength - 22; at >= 0; at--) {
    if (tail.getUint32(at, true) !== 0x06054b50) continue;
    const rest = tail.byteLength - at - 22, says = tail.getUint16(at + 20, true);
    if (says === rest) { found = at; break; }
    if (says < rest && found < 0) found = at; // something was put after the ZIP
  }
  if (found < 0) {
    const start = file.size >= 4 ? (await piece(file, 0, 4)).getUint32(0, true) : 0;
    throw new Bad(start === 0x04034b50 || start === 0x08074b50 ? 'broken' : 'no-zip');
  }
  let count = tail.getUint16(found + 10, true), size = tail.getUint32(found + 12, true), from = tail.getUint32(found + 16, true), before = base + found;
  const comment = tail.getUint16(found + 20, true) > 0;
  if (tail.getUint16(found + 4, true) % 0xffff || tail.getUint16(found + 6, true) % 0xffff) throw new Bad('parts');
  let wide = false;
  if (found >= 20 && tail.getUint32(found - 20, true) === 0x07064b50) {
    if (tail.getUint32(found - 4, true) > 1) throw new Bad('parts');
    let at = long(tail, found - 12);
    let record = at + 56 <= file.size ? await piece(file, at, at + 56) : null;
    // bytes before the ZIP move it: then the record stands right before its locator
    if (record?.getUint32(0, true) !== 0x06064b50) { at = base + found - 76; record = await piece(file, Math.max(0, at), Math.max(0, at) + 56); }
    if (record.getUint32(0, true) !== 0x06064b50) throw new Bad('broken');
    count = long(record, 32); size = long(record, 40); from = long(record, 48); before = at; wide = true;
  }
  return { count, size, from, before, comment, wide };
}

/** The extra fields of one record, by their number. */
function extras(v: DataView<ArrayBuffer>, from: number, length: number): Map<number, DataView<ArrayBuffer>> {
  const found = new Map<number, DataView<ArrayBuffer>>();
  for (let at = from; at + 4 <= from + length;) {
    const size = v.getUint16(at + 2, true);
    if (at + 4 + size > from + length) break;
    found.set(v.getUint16(at, true), new DataView(v.buffer, v.byteOffset + at + 4, size));
    at += 4 + size;
  }
  return found;
}
const bytesOf = (v: DataView<ArrayBuffer>) => new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
const strict = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function nameOf(letters: Uint8Array, flags: number, extra: Map<number, DataView<ArrayBuffer>>): { name: string; guessed: boolean } {
  if (flags & 0x800) return { name: new TextDecoder().decode(letters), guessed: false };
  // the same name in UTF-8, in a field of its own, and the sum of the old one beside it
  const second = extra.get(0x7075);
  if (second && second.byteLength > 5 && second.getUint8(0) === 1 && second.getUint32(1, true) === (add(0xffffffff, letters) ^ 0xffffffff) >>> 0) return { name: new TextDecoder().decode(bytesOf(second).subarray(5)), guessed: false };
  try { return { name: strict.decode(letters), guessed: false }; } catch { return { name: cp437(letters), guessed: true }; }
}

export async function list(file: Blob): Promise<Listing> {
  const last = await end(file);
  if (last.count > MOST_FILES) throw new Bad('many');
  if (last.size > MOST_LIST) throw new Bad('many');
  const from = last.before - last.size, shift = from - last.from; // shift: bytes that were put before the ZIP
  if (from < 0 || shift < 0) throw new Bad('broken');
  // a file that begins as a ZIP and has its list somewhere else is a cut one, and the end that was found is that of a ZIP inside it
  if (shift && file.size >= 4 && (await piece(file, 0, 4)).getUint32(0, true) === 0x04034b50) throw new Bad('broken');
  const v = await piece(file, from, last.before), name = namer(), entries: Entry[] = [];
  let at = 0, records = 0, comments = last.comment, guessed = false;
  while (at + 46 <= v.byteLength && v.getUint32(at, true) === 0x02014b50) {
    const host = v.getUint8(at + 5), flags = v.getUint16(at + 8, true), method = v.getUint16(at + 10, true), sum = v.getUint32(at + 16, true), letters = v.getUint16(at + 28, true), more = v.getUint16(at + 30, true), note = v.getUint16(at + 32, true);
    if (at + 46 + letters + more + note > v.byteLength) throw new Bad('broken');
    let packed = v.getUint32(at + 20, true), size = v.getUint32(at + 24, true), offset = v.getUint32(at + 42, true);
    const extra = extras(v, at + 46 + letters, more), wide = extra.get(1);
    // ZIP64: each number that does not fit stands here, in this order
    let w = 0;
    const take = () => { if (!wide || w + 8 > wide.byteLength) throw new Bad('broken'); w += 8; return long(wide, w - 8); };
    if (size === 0xffffffff) size = take();
    if (packed === 0xffffffff) packed = take();
    if (offset === 0xffffffff) offset = take();
    const read = nameOf(new Uint8Array(v.buffer, v.byteOffset + at + 46, letters), flags, extra), attributes = v.getUint32(at + 38, true);
    const folder = /[\\/]$/.test(read.name) || host === 0 && (attributes & 0x10) !== 0 && !size;
    if (note) comments = true;
    if (read.guessed) guessed = true;
    at += 46 + letters + more + note;
    records++;
    if (folder && !parts(read.name).length) continue;
    const safe = name(read.name, folder), was = read.name.replace(/\/$/, '');
    entries.push({ name: safe, ...safe === was ? {} : { was: read.name }, folder, size, packed, method, sum, at: offset + shift, locked: (flags & 1) !== 0, link: host === 3 && (attributes >>> 28) === 10 });
    if (entries.length > MOST_FILES) throw new Bad('many');
  }
  // the list ends where the end says, and holds as many as it says
  if (at !== v.byteLength || (last.wide ? records !== last.count : records % 65_536 !== last.count)) throw new Bad('broken');
  return { entries, end: from, comments, guessed };
}

/** The bytes of one file, piece by piece. It stops as soon as more comes than the ZIP says, and at the end it asks for the length and the sum. */
export async function* unpack(file: Blob, entry: Entry, listEnd: number): AsyncGenerator<Uint8Array<ArrayBuffer>> {
  const fail = (why: Why) => new Bad(why, entry.name);
  if (entry.locked) throw fail('locked');
  if (entry.method !== 0 && entry.method !== 8) throw fail('method');
  const head = await piece(file, entry.at, entry.at + 30);
  if (head.getUint32(0, true) !== 0x04034b50) throw fail('broken');
  const start = entry.at + 30 + head.getUint16(26, true) + head.getUint16(28, true);
  if (start + entry.packed > listEnd) throw fail('broken');
  let stream = file.slice(start, start + entry.packed).stream() as ReadableStream<Uint8Array<ArrayBuffer>>;
  // small pieces: a browser unpacks each piece that it gets in one go, and 1.5 MB of packed zeros are 1.5 GB
  const small = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({ transform(bytes, to) { for (let at = 0; at < bytes.length; at += 16_384) to.enqueue(bytes.subarray(at, at + 16_384)); } });
  if (entry.method === 8) stream = stream.pipeThrough(small).pipeThrough(new DecompressionStream('deflate-raw'));
  const reader = stream.getReader();
  let length = 0, sum = 0xffffffff;
  try {
    for (;;) {
      const { done, value } = await reader.read().catch(() => { throw fail('broken'); });
      if (done) break;
      length += value.length;
      if (length > entry.size) throw fail('longer');
      sum = add(sum, value);
      yield value;
    }
  } finally { void reader.cancel().catch(() => {}); }
  if (length < entry.size) throw fail('shorter');
  if ((sum ^ 0xffffffff) >>> 0 !== entry.sum) throw fail('sum');
}

/** One file as a Blob. `most`: what there is room for, asked before the work: the length in the ZIP is the limit while it unpacks. */
export async function blobOf(file: Blob, entry: Entry, listEnd: number, most: number, type = '', step: (bytes: number) => void = () => {}): Promise<Blob> {
  if (entry.size > most) throw new Bad('large', entry.name);
  const all: Uint8Array<ArrayBuffer>[] = [];
  for await (const bytes of unpack(file, entry, listEnd)) { all.push(bytes); step(bytes.length); }
  return new Blob(all, { type });
}
