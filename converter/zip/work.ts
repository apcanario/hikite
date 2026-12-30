// The work, in a worker: the page stays quick, and Stop ends it at once. It reads the files that it gets and never writes to them.
import { sumOf, zip } from '../../kit/zip.ts';
import { Bad, blobOf, list, unpack, type Entry, type Listing, type Why } from './read.ts';
import { ALL, ONE, typeOf } from './words.ts';

export type Ask =
  | { do: 'list'; file: Blob }
  | { do: 'one'; file: Blob; entry: Entry; end: number }
  | { do: 'all'; file: Blob; entries: Entry[]; end: number; into?: FileSystemDirectoryHandle; folder: string }
  | { do: 'make'; files: { name: string; data: Blob }[] }
  /** To a worker that writes into a folder: end, and take away the file that is not finished. */
  | { do: 'stop' };
export type Answer =
  | { listing: Listing } | { no: Why; start: string }
  | { part: number }
  | { one: Blob } | { bad: Why; file: string }
  /** `took`: a file of `all`, when there is no folder to write to. */
  | { took: Blob; name: string }
  /** `left`: the unfinished file that could not be taken away. */
  | { stopped: true; left: string }
  | { end: number; failed: { why: Why; file: string; method: number }[]; folder: string }
  | { made: Blob } | { wrong: Why };

const tell = (answer: Answer) => postMessage(answer);
let told = 0;
const step = (done: number, all: number) => { const now = all ? done / all : 0; if (now - told >= .01) tell({ part: told = now }); };
let stop = false, left = '';
class Stop extends Error {}
const halt = () => { if (stop) throw new Stop(); };
const badOf = (e: unknown, file = ''): Bad => e instanceof Bad ? e : new Bad('unread', file);

/** A folder that is not there yet: nothing of a person is written over. */
async function fresh(into: FileSystemDirectoryHandle, name: string): Promise<[FileSystemDirectoryHandle, string]> {
  for (let n = 1; ; n++) {
    const own = n === 1 ? name : `${name} (${n})`;
    const there = await into.getDirectoryHandle(own).then(() => true, e => (e as DOMException).name !== 'NotFoundError') || await into.getFileHandle(own).then(() => true, e => (e as DOMException).name !== 'NotFoundError');
    if (!there) return [await into.getDirectoryHandle(own, { create: true }), own];
  }
}
async function folderOf(root: FileSystemDirectoryHandle, path: string[], known: Map<string, FileSystemDirectoryHandle>): Promise<FileSystemDirectoryHandle> {
  let at = root, so = '';
  for (const one of path) {
    so += `/${one}`;
    let next = known.get(so);
    if (!next) known.set(so, next = await at.getDirectoryHandle(one, { create: true }));
    at = next;
  }
  return at;
}

async function all({ file, entries, end, into, folder }: Extract<Ask, { do: 'all' }>): Promise<void> {
  const total = entries.reduce((sum, e) => sum + e.size, 0), failed: { why: Why; file: string; method: number }[] = [], known = new Map<string, FileSystemDirectoryHandle>();
  const [root, name] = into ? await fresh(into, folder) : [undefined, ''];
  let done = 0, taken = 0, room = into ? ALL : ONE;
  for (const entry of entries) {
    if (stop) break;
    try {
      const path = entry.name.split('/');
      if (entry.folder) { if (root) await folderOf(root, path, known); continue; }
      if (entry.size > room) throw new Bad('large', entry.name);
      room -= entry.size;
      if (root) {
        const last = path.pop()!, dir = await folderOf(root, path, known), handle = await dir.getFileHandle(last, { create: true });
        let to: FileSystemWritableFileStream | undefined;
        try {
          to = await handle.createWritable();
          for await (const bytes of unpack(file, entry, end)) { halt(); await to.write(bytes); done += bytes.length; step(done, total); }
          halt();
          await to.close();
        } catch (e) { // nothing half stays
          await to?.abort().catch(() => {});
          await dir.removeEntry(last).catch(() => { left = entry.name; });
          throw e;
        }
      } else tell({ took: await blobOf(file, entry, end, ONE, typeOf(entry.name), n => step(done += n, total)), name: entry.name.replaceAll('/', ' - ') });
      taken++;
    } catch (e) {
      if (e instanceof Stop) break;
      // what is no fault of the ZIP came from the folder: the browser did not write
      const bad = e instanceof Bad ? e : new Bad(root ? 'write' : 'unread', entry.name);
      failed.push({ why: bad.why, file: bad.file || entry.name, method: entry.method });
    }
  }
  if (stop) return tell({ stopped: true, left });
  tell({ end: taken, failed, folder: name });
}

/** The new ZIP, and then it is read back: each file must have its name, its length and its sum. */
async function make({ files }: Extract<Ask, { do: 'make' }>): Promise<void> {
  const made = await zip(files);
  tell({ part: .5 });
  const back = await list(made);
  if (back.entries.length !== files.length) throw new Bad('broken');
  for (const [i, entry] of back.entries.entries()) {
    const own = files[i]!;
    if (entry.name !== own.name || entry.size !== own.data.size || entry.sum !== sumOf(new Uint8Array(await own.data.arrayBuffer()))) throw new Bad('sum', entry.name);
    for await (const _ of unpack(made, entry, back.end)) { /* unpack asks for the sum */ }
    tell({ part: .5 + .5 * (i + 1) / files.length });
  }
  tell({ made });
}

onmessage = async ({ data }: MessageEvent<Ask>) => {
  if (data.do === 'stop') stop = true;
  else if (data.do === 'list') {
    try { tell({ listing: await list(data.file) }); }
    catch (e) {
      const start = new Uint8Array(await data.file.slice(0, 6).arrayBuffer().catch(() => new ArrayBuffer(0)));
      tell({ no: e instanceof Bad ? e.why : 'broken', start: String.fromCharCode(...start) });
    }
  } else if (data.do === 'one') {
    try { tell({ one: await blobOf(data.file, data.entry, data.end, ONE, typeOf(data.entry.name), (() => { let done = 0; return (n: number) => step(done += n, data.entry.size); })()) }); }
    catch (e) { const bad = badOf(e, data.entry.name); tell({ bad: bad.why, file: bad.file || data.entry.name }); }
  } else if (data.do === 'all') {
    try { await all(data); } catch { tell(stop ? { stopped: true, left } : { wrong: 'unread' }); }
  } else {
    try { await make(data); } catch (e) { tell({ wrong: badOf(e).why }); }
  }
};
