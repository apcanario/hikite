// Making a ZIP and a 7Z. That other programs open them is seen in zip.page.mjs (unzip, python, 7z); here the parts that no screen shows.
import { expect, test } from 'vitest';
import { dropped, folderKey, TooMany } from './come.ts';
import { shrinks, type Item } from './pack.ts';
import { Bad, list, unpack } from './read.ts';
import { check, number, readHead, seven } from './seven.ts';
import { laid, lay, packOne, type Packed } from './write.ts';

declare const process: { getBuiltinModule(id: 'node:fs'): { readFileSync(path: string): Uint8Array<ArrayBuffer> } };
const read = (name: string) => new Uint8Array(process.getBuiltinModule('node:fs').readFileSync(`${new URL('.', import.meta.url).pathname}${name}`));
const engine = await WebAssembly.compile(read('lzma/lzma.wasm'));
const LETTER = 'Dear Mr Almeida, the tap in the kitchen is leaking.\n';
/** Bytes that nothing makes smaller, the same each time. */
const noise = (n: number) => { let x = 1; return Uint8Array.from({ length: n }, () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x; }); };
const item = (name: string, data?: string | Uint8Array<ArrayBuffer>): Item => ({ name, data: data === undefined ? undefined : new Blob([data]) });
const TREE = [item('casa/ação/olá é.txt', LETTER.repeat(200)), item('casa/none.txt', ''), item('casa/日本 😀.txt', LETTER), item('casa/noise.bin', noise(1_200_000)), item('casa/long.txt', LETTER.repeat(25_000)), item('casa/vazia/é'), item('casa/end.txt', 'end')];
const none = () => {};
const bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());

test('a ZIP: text gets smaller, noise is stored, folders and names stay, and the sums are right', async () => {
  let seen = 0;
  const packed: Packed[] = [];
  for (const i of TREE) packed.push(await packOne(i, n => { seen += n; }));
  const made = lay(packed), l = await list(made), total = TREE.reduce((n, i) => n + (i.data?.size ?? 0), 0);
  expect(seen).toBe(total);
  expect(l.entries.map(e => [e.name, e.folder])).toEqual(TREE.map(i => [i.name, !i.data]));
  expect(l.entries.map(e => e.method)).toEqual([8, 0, 8, 0, 8, 0, 0]);
  expect(made.size).toBeLessThan(1_300_000);
  for (const [i, e] of l.entries.entries()) if (!e.folder) { const out: Uint8Array<ArrayBuffer>[] = []; for await (const some of unpack(made, e, l.end)) out.push(some); expect(await bytes(new Blob(out)), e.name).toEqual(await bytes(TREE[i]!.data!)); }
});

test('ZIP64: a file over 4 GB, one that begins after 4 GB, and more than 65,535 files', async () => {
  // Node cannot cut a Blob past 4 GB, so the parts stand in for it: the size is real, and of the large one no more than the last piece is asked for
  const whole = (parts: (Blob | Uint8Array<ArrayBuffer>)[]) => {
    const long = (p: Blob | Uint8Array) => p instanceof Uint8Array ? p.length : p.size;
    return { size: parts.reduce((n, p) => n + long(p), 0), slice(from: number, to: number) { let at = 0; const some: BlobPart[] = []; for (const p of parts) { const a = Math.max(0, from - at), b = Math.min(long(p), to - at); if (b > a) some.push(p.slice(a, b)); at += long(p); } return new Blob(some); } } as Blob;
  };
  const large = { size: 5_000_000_000, slice: (from: number, to: number) => { if (to - from > 100_000) throw new Error('too much is read'); return new Blob([new Uint8Array(to - from)]); } } as unknown as Blob;
  const one = (name: string, body: Blob): Packed => ({ name, folder: false, size: body.size, sum: 7, method: 0, body }), l = await list(whole(laid([one('large', large), one('after', new Blob(['x']))])));
  expect(large.size).toBeGreaterThan(2 ** 32);
  expect(l.entries.map(e => [e.name, e.size, e.packed, e.at])).toEqual([['large', large.size, large.size, 0], ['after', 1, 1, 30 + 5 + 20 + large.size]]);
  const empty = new Blob(), many = await list(lay(Array.from({ length: 70_000 }, (_, i) => one(`${i}`, empty))));
  expect([many.entries.length, many.entries.at(-1)!.name]).toEqual([70_000, '69999']);
});

test('a 7Z: the same bytes as the one that 7-Zip 23.01 and py7zr 1.1.5 opened, and it is read back whole', async () => {
  const { made, all } = await seven(TREE, engine, none);
  expect(await bytes(made)).toEqual(read('samples/made.7z'));
  let seen = 0;
  await check(made, all, engine, n => { seen += n; });
  expect(seen).toBe(TREE.reduce((n, i) => n + (i.data?.size ?? 0), 0));
  const b = await bytes(made), from = 32 + Number(new DataView(b.buffer).getBigUint64(12, true)), head = readHead(b.subarray(from));
  expect(head.blocks.map(x => x.copy), 'small ones together, the noise as it is, the long one by itself').toEqual([false, true, false, false]);
});

test('a 7Z of nothing but empty files and folders, and of one file', async () => {
  for (const items of [[item('a/b'), item('none', '')], [item('one.txt', LETTER)]]) { const { made, all } = await seven(items, engine, none); await check(made, all, engine, none); }
});

test('a fault in a new 7Z is found, wherever it is', async () => {
  const { made, all } = await seven([item('a.txt', LETTER.repeat(50)), item('b.bin', noise(1_100_000))], engine, none), whole = await bytes(made);
  const why = (b: Blob) => check(b, all, engine, none).then(() => 'went', e => e instanceof Bad ? e.why : String(e));
  expect(await why(made)).toBe('went');
  for (const at of [2, 9, 30, 32, 60, 5000, whole.length - 40, whole.length - 1]) { const b = whole.slice(); b[at]! ^= 1; expect(await why(new Blob([b])), `byte ${at}`).not.toBe('went'); }
  expect(await why(new Blob([whole.subarray(0, whole.length - 1)]))).not.toBe('went');
});

test('numbers of a 7z, and what is worth packing', async () => {
  expect([0, 127, 128, 16_383, 16_384, 2 ** 32].map(number)).toEqual([[0], [127], [128, 128], [191, 255], [192, 0, 64], [240 + 1, 0, 0, 0, 0]]);
  expect([await shrinks(new Blob([noise(2_000_000)])), await shrinks(new Blob([LETTER.repeat(50_000)])), await shrinks(new Blob([noise(100)]))]).toEqual([false, true, true]);
});

test('a file that is gone while it is read is named', async () => {
  const gone = { size: 5, slice: () => ({ arrayBuffer: () => Promise.reject(new DOMException('gone', 'NotReadableError')) }) } as unknown as Blob;
  for (const go of [packOne({ name: 'x.txt', data: gone }, none), seven([{ name: 'x.txt', data: gone }], engine, none)]) await expect(go).rejects.toMatchObject({ why: 'unread', file: 'x.txt' });
});

test('the key for a folder: not where a browser of a phone opens only files', () => {
  const phone = (v: string) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${v} like Mac OS X) AppleWebKit/605.1.15 Version/${v.replace('_', '.')} Mobile/15E148 Safari/604.1`, android = (v: string) => `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 ${v} Mobile Safari/537.36`, pad = (v: string) => `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/${v} Safari/605.1.15`;
  expect([phone('18_3'), phone('17_6'), android('Chrome/131.0.0.0'), android('SamsungBrowser/28.0 Chrome/130.0.0.0'), 'Mozilla/5.0 (Android 14; Mobile; rv:141.0) Gecko/141.0 Firefox/141.0', pad('18.3')].map(a => folderKey(true, a, 5))).toEqual(Array(6).fill(false));
  expect([phone('18_4'), phone('26_1'), android('Chrome/132.0.0.0'), android('SamsungBrowser/29.0 Chrome/136.0.0.0'), 'Mozilla/5.0 (Android 14; Mobile; rv:142.0) Gecko/142.0 Firefox/142.0', pad('18.10')].map(a => folderKey(true, a, 5))).toEqual(Array(6).fill(true));
  expect([folderKey(true, pad('16.0'), 0), folderKey(false, 'any', 0)]).toEqual([true, false]);
});

test('a drop is taken whole or not at all: more than the limit, and a folder that cannot be read, are errors', async () => {
  const file = (name: string) => ({ name, isFile: true, isDirectory: false, file: (ok: (f: File) => void) => ok(new File([], name)) });
  const folder = (name: string, inside: object[], bad = false) => ({ name, isFile: false, isDirectory: true, createReader: () => { let given = false; return { readEntries: (ok: (e: object[]) => void, no: (e: Error) => void) => { if (bad) no(new Error('no')); else { const now = given ? [] : inside; given = true; ok(now); } } }; } });
  const drop = (...all: object[]) => ({ items: all.map(e => ({ kind: 'file', webkitGetAsEntry: () => e })), files: [] }) as unknown as DataTransfer;
  const casa = folder('casa', [file('b 10'), file('b 2'), folder('vazia', [])]);
  expect((await dropped(drop(casa), 3)).map(c => [c.path, !!c.file])).toEqual([['casa/b 2', true], ['casa/b 10', true], ['casa/vazia', false]]);
  await expect(dropped(drop(casa), 2)).rejects.toBeInstanceOf(TooMany);
  await expect(dropped(drop(casa, folder('bad', [], true)), 9)).rejects.toThrow('no');
});
