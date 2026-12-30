// Writes a 7z, and reads back what it wrote. The form of the file is that of 7-Zip and this code is our own; what packs is the engine in lzma/.
// Files under 1 MB lie together in blocks, so that what they share is packed one time. A larger one has a block of its own. What does not get smaller is stored as it is.
import { DICTIONARY, lzma } from './lzma.ts';
import { add, Bin, end, pieces, shrinks, START, type Done, type Item, type Step } from './pack.ts';
import { Bad } from './read.ts';

const LARGE = 1 << 20, BLOCK = 1 << 24;
/** Under this much, all is packed at the level that is small and slow. */
const SOON = 10_000_000;
const MAGIC = [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c];
/** The numbers of the form: what comes next in the head. */
const IS = { end: 0, head: 1, streams: 4, files: 5, packs: 6, blocks: 7, inside: 8, size: 9, sum: 10, block: 11, sizes: 12, count: 13, noBytes: 14, noFolder: 15, names: 17, marks: 21 } as const;
/** 8 MB, as LZMA2 writes the size of its dictionary. */
const PROP = 22;

interface Block { packed: Blob; copy: boolean; files: Done[] }

/** A number takes one byte, or more when it is large: the first bits of the first byte say how many. */
export function number(n: number): number[] {
  for (let more = 0; more < 8; more++) if (n < 2 ** (7 * (more + 1))) {
    const low = Array.from({ length: more }, (_, i) => Math.floor(n / 2 ** (8 * i)) % 256);
    return [256 - 2 ** (8 - more) + Math.floor(n / 2 ** (8 * more)), ...low];
  }
  throw new RangeError('too large a number');
}
const four = (n: number) => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24];
const bits = (all: boolean[]) => { const b = new Array<number>(Math.ceil(all.length / 8)).fill(0); all.forEach((on, i) => { if (on) b[i >> 3]! |= 128 >> (i & 7); }); return b; };
const sumOf = (bytes: Uint8Array) => end(add(START, bytes));

function headOf(blocks: Block[], all: Done[]): Uint8Array<ArrayBuffer> {
  const b: number[] = [IS.head], put = (...more: number[]) => { for (const n of more) b.push(n); }, each = (list: number[][]) => { for (const l of list) put(...l); };
  if (blocks.length) {
    put(IS.streams, IS.packs, ...number(0), ...number(blocks.length), IS.size); each(blocks.map(x => number(x.packed.size))); put(IS.end);
    // one way to pack for each block: 0 is a copy, 0x21 is LZMA2 with one byte of its own
    put(IS.blocks, IS.block, ...number(blocks.length), 0); each(blocks.map(x => x.copy ? [1, 0x01, 0x00] : [1, 0x21, 0x21, 1, PROP]));
    put(IS.sizes); each(blocks.map(x => number(x.files.reduce((n, f) => n + f.size, 0)))); put(IS.end);
    put(IS.inside, IS.count); each(blocks.map(x => number(x.files.length)));
    put(IS.size); each(blocks.flatMap(x => x.files.slice(0, -1).map(f => number(f.size))));
    put(IS.sum, 1); each(blocks.flatMap(x => x.files.map(f => four(f.sum)))); put(IS.end, IS.end);
  }
  put(IS.files, ...number(all.length));
  const none = all.filter(f => !f.size), field = (is: number, inside: number[]) => { put(is, ...number(inside.length)); for (const n of inside) b.push(n); };
  if (none.length) { field(IS.noBytes, bits(all.map(f => !f.size))); if (none.some(f => !f.folder)) field(IS.noFolder, bits(none.map(f => !f.folder))); }
  const names: number[] = [0];
  for (const f of all) { for (let i = 0; i < f.name.length; i++) { const c = f.name.charCodeAt(i); names.push(c & 255, c >> 8); } names.push(0, 0); }
  field(IS.names, names);
  // a folder or a file, as Windows marks them: some programs take an empty folder for a file without it
  field(IS.marks, [1, 0, ...all.flatMap(f => four(f.folder ? 0x10 : 0x20))]);
  put(IS.end, IS.end);
  return new Uint8Array(b);
}

export async function seven(items: Item[], module: WebAssembly.Module, step: Step): Promise<{ made: Blob; all: Done[] }> {
  const engine = lzma(module), level = items.reduce((n, i) => n + (i.data?.size ?? 0), 0) <= SOON ? 6 : 1, blocks: Block[] = [], all: Done[] = [];
  let bin = new Bin(), files: Done[] = [], filled = 0, to: ReturnType<typeof engine.pack> | undefined;
  const close = () => { if (!to) return; to.end(); blocks.push({ packed: bin.blob(), copy: false, files }); to = undefined; bin = new Bin(); files = []; filled = 0; };
  // what has no bytes stands first, as 7-Zip does it: py7zr mixes up the files when an empty one stands inside a block
  for (const { name, data } of [...items.filter(i => !i.data?.size), ...items.filter(i => i.data?.size)]) {
    const done: Done = { name, folder: !data, size: data?.size ?? 0, sum: 0 };
    all.push(done);
    if (!data?.size) continue;
    let sum = START;
    const large = data.size > LARGE, copy = !await shrinks(data, name);
    if (large || filled + data.size > BLOCK) close();
    if (!copy && !to) to = engine.pack(level, bytes => bin.put(bytes));
    for await (const bytes of pieces(data, name)) { sum = add(sum, bytes); to?.put(bytes); step(bytes.length); }
    done.sum = end(sum);
    if (copy) { blocks.push({ packed: data, copy, files: [done] }); continue; }
    files.push(done); filled += data.size;
    if (large) close();
  }
  close();
  const head = headOf(blocks, all), start = new DataView(new ArrayBuffer(32)), bytes = new Uint8Array(start.buffer);
  bytes.set(MAGIC); start.setUint8(7, 4);
  start.setBigUint64(12, BigInt(blocks.reduce((n, x) => n + x.packed.size, 0)), true); start.setBigUint64(20, BigInt(head.length), true); start.setUint32(28, sumOf(head), true);
  start.setUint32(8, sumOf(bytes.subarray(12)), true);
  return { made: new Blob([bytes, ...blocks.map(x => x.packed), head], { type: 'application/x-7z-compressed' }), all };
}

/** Reads the head of a 7z that `seven` wrote. It knows no other form: a 7z of another program can hold more (backlog 210). */
export function readHead(b: Uint8Array): { packs: number[]; blocks: { copy: boolean; size: number }[]; files: Done[] } {
  let at = 0;
  const no = () => new Bad('broken'), byte = () => { if (at >= b.length) throw no(); return b[at++]!; }, must = (...all: number[]) => { for (const n of all) if (byte() !== n) throw no(); };
  const num = () => { const first = byte(); let more = 0; while (more < 8 && first & 128 >> more) more++; let n = 0; for (let i = 0; i < more; i++) n += byte() * 2 ** (8 * i); return n + (first & 127 >> more) * 2 ** (8 * more); };
  const times = <T>(n: number, f: (i: number) => T): T[] => { if (n > b.length) throw no(); return Array.from({ length: n }, (_, i) => f(i)); };
  const flags = (n: number) => { const all = times(Math.ceil(n / 8), byte); return times(n, i => !!(all[i >> 3]! & 128 >> (i & 7))); };
  let packs: number[] = [], blocks: { copy: boolean; size: number }[] = [], sizes: number[] = [], sums: number[] = [];
  must(IS.head);
  if (b[at] === IS.streams) {
    must(IS.streams, IS.packs, 0); const count = num(); must(IS.size); packs = times(count, num); must(IS.end, IS.blocks, IS.block);
    if (num() !== count) throw no(); must(0);
    const copies = times(count, () => { must(1); if (byte() === 0x01) { must(0); return true; } must(0x21, 1, PROP); return false; });
    must(IS.sizes); blocks = copies.map(copy => ({ copy, size: num() })); must(IS.end, IS.inside, IS.count);
    const counts = times(count, num); must(IS.size);
    for (const [i, n] of counts.entries()) { let left = blocks[i]!.size; for (const s of times(n - 1, num)) { sizes.push(s); left -= s; } if (left <= 0) throw no(); sizes.push(left); }
    must(IS.sum, 1); sums = sizes.map(() => (byte() + byte() * 256 + byte() * 65_536 + byte() * 2 ** 24)); must(IS.end, IS.end);
  }
  must(IS.files);
  const count = num(); let empty: boolean[] = times(count, () => false), file: boolean[] = [];
  if (b[at] === IS.noBytes) { at++; num(); empty = flags(count); file = empty.filter(Boolean).map(() => false); if (b[at] === IS.noFolder) { at++; num(); file = flags(file.length); } }
  must(IS.names); num(); must(0);
  let full = 0, bare = 0;
  const files = times(count, (i): Done => {
    let name = ''; for (;;) { const c = byte() + byte() * 256; if (!c) break; name += String.fromCharCode(c); }
    return empty[i] ? { name, folder: !file[bare++], size: 0, sum: 0 } : { name, folder: false, size: sizes[full]!, sum: sums[full++]! };
  });
  must(IS.marks); num(); must(1, 0); for (const f of files) must(...four(f.folder ? 0x10 : 0x20));
  must(IS.end, IS.end);
  if (at !== b.length || full !== sizes.length) throw no();
  return { packs, blocks, files };
}

/** Opens a new 7z again: the head, and each file with its name, its length and its sum. An error when one is not as the original. */
export async function check(made: Blob, all: Done[], module: WebAssembly.Module, step: Step): Promise<void> {
  const start = new DataView(await made.slice(0, 32).arrayBuffer()), long = Number(start.getBigUint64(12, true)), from = 32 + long;
  const head = new Uint8Array(await made.slice(from).arrayBuffer());
  if (MAGIC.some((n, i) => start.getUint8(i) !== n) || start.getUint32(8, true) !== sumOf(new Uint8Array(start.buffer, 12)) || Number(start.getBigUint64(20, true)) !== head.length || start.getUint32(28, true) !== sumOf(head)) throw new Bad('broken');
  const { packs, blocks, files } = readHead(head), full = files.filter(f => f.size);
  if (files.length !== all.length || files.some((f, i) => f.name !== all[i]!.name || f.folder !== all[i]!.folder || f.size !== all[i]!.size || f.sum !== all[i]!.sum)) throw new Bad('broken');
  const engine = lzma(module);
  let place = 32, now = 0;
  for (const [i, block] of blocks.entries()) {
    let left = full[now]?.size ?? 0, sum = START, came = 0, ended = block.copy;
    const take = (bytes: Uint8Array<ArrayBuffer>) => {
      came += bytes.length; step(bytes.length);
      if (came > block.size) throw new Bad('longer', full[now]?.name);
      for (let at = 0; at < bytes.length;) {
        const some = bytes.subarray(at, at + left);
        sum = add(sum, some); at += some.length; left -= some.length;
        if (!left) { if (end(sum) !== full[now]!.sum) throw new Bad('sum', full[now]!.name); left = full[++now]?.size ?? 0; sum = START; }
      }
    };
    const to = block.copy ? undefined : engine.open(DICTIONARY, take);
    for await (const bytes of pieces(made.slice(place, place += packs[i]!))) {
      if (!to) { take(bytes); continue; }
      if (ended) throw new Bad('broken');
      const said = to.put(bytes);
      if (said === 2) throw new Bad('broken', full[now]?.name);
      ended = said === 1;
    }
    if (!ended || came !== block.size) throw new Bad('shorter', full[now]?.name);
  }
  if (place !== from || now !== full.length) throw new Bad('broken');
}
