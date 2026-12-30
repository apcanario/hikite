// What the two writers share: the pieces of a file, their sum, and a place for what comes out that does not fill the memory.
import { add, Bad } from './read.ts';

/** One line of a new archive, with its safe name. With no `data` it is an empty folder. */
export interface Item { name: string; data?: Blob }
/** What stands in the archive for it: `sum` is that of the original, counted while it was read. */
export interface Done { name: string; folder: boolean; size: number; sum: number }
export type Step = (bytes: number) => void;

const PIECE = 1 << 20;
/** The bytes of a file, 1 MB at a time. A file that is gone, or that is another one now, is an error with its name. */
export async function* pieces(data: Blob, name = ''): AsyncGenerator<Uint8Array<ArrayBuffer>> {
  for (let at = 0; at < data.size; at += PIECE) yield new Uint8Array(await data.slice(at, at + PIECE).arrayBuffer().catch(() => { throw new Bad('unread', name); }));
}
/** The sum that ZIP and 7z ask for, piece by piece. */
export const START = 0xffffffff;
export const end = (sum: number) => (sum ^ START) >>> 0;
export { add };

/** What comes out goes from the memory into a Blob, 4 MB at a time: the browser may lay a Blob on the disk. */
export class Bin {
  #blobs: Blob[] = []; #now: Uint8Array<ArrayBuffer>[] = []; #held = 0;
  size = 0;
  put(bytes: Uint8Array<ArrayBuffer>): void {
    this.#now.push(bytes); this.#held += bytes.length; this.size += bytes.length;
    if (this.#held > 4 * PIECE) this.#flush();
  }
  #flush(): void { this.#blobs.push(new Blob(this.#now)); this.#now = []; this.#held = 0; }
  blob(): Blob { this.#flush(); return new Blob(this.#blobs); }
}

/** Deflate, by the browser. */
export async function deflate(data: AsyncIterable<Uint8Array<ArrayBuffer>>): Promise<Blob> {
  const by = new CompressionStream('deflate-raw'), to = by.writable.getWriter(), bin = new Bin();
  const out = (async () => { const from = (by.readable as ReadableStream<Uint8Array<ArrayBuffer>>).getReader(); for (;;) { const { done, value } = await from.read(); if (done) return; bin.put(value); } })();
  out.catch(() => {}); // a fault while reading is told by the loop below
  try { for await (const bytes of data) await to.write(bytes); await to.close(); } catch (e) { void to.abort().catch(() => {}); throw e; }
  await out;
  return bin.blob();
}

/** A photo, a film or a PDF is packed already: to pack it again takes long and gives nothing. Three small pieces of a file over 1 MB say if it gets smaller. */
export async function shrinks(data: Blob, name = ''): Promise<boolean> {
  if (data.size <= PIECE) return true;
  const part = PIECE / 8, some = new Blob([0, Math.floor((data.size - part) / 2), data.size - part].map(at => data.slice(at, at + part)));
  return (await deflate(pieces(some, name))).size < some.size * .97;
}
