import { expect, test } from 'vitest';
import { sumOf, zip } from '../../kit/zip.ts';
import { namer, parts } from './names.ts';
import { Bad, blobOf, list, unpack, type Entry, type Listing } from './read.ts';
import { madeNotes, notes, off, problem, refusal, size, typeOf } from './words.ts';

// the samples are read from the disk: the build does not know .zip as a file to take in
declare const process: { getBuiltinModule(id: 'node:fs'): { readFileSync(path: string): Uint8Array<ArrayBuffer> } };
const bytes = (name: string) => new Uint8Array(process.getBuiltinModule('node:fs').readFileSync(`${new URL('.', import.meta.url).pathname}samples/${name}.zip`));
const blob = (name: string) => new Blob([bytes(name)]);
const bzip2 = 'bzip2', names = 'names', password = 'password', plain = 'plain', zip64 = 'zip64';
const LETTER = 'Dear Mr Almeida, the tap in the kitchen is leaking.\n'.repeat(40);
const named = (l: Listing, name: string) => l.entries.find(e => e.name === name)!;
const read = async (file: Blob, l: Listing, name: string) => (await blobOf(file, named(l, name), l.end, 1e9)).text();
const why = (p: Promise<unknown>) => p.then(() => 'went', e => e instanceof Bad ? `${e.why} ${e.file}`.trim() : String(e));
/** A ZIP of the writer of kit/, with some bytes changed: `change` gets them and the place of each record of the list. */
async function crafted(files: [string, string | Uint8Array<ArrayBuffer>][], change: (b: Uint8Array<ArrayBuffer>, v: DataView, records: number[]) => void = () => {}): Promise<Blob> {
  const made = new Uint8Array(await (await zip(files.map(([name, data]) => ({ name, data: new Blob([data]) })))).arrayBuffer()), v = new DataView(made.buffer), records: number[] = [];
  for (let i = 0; i + 4 <= made.length; i++) if (v.getUint32(i, true) === 0x02014b50) records.push(i);
  change(made, v, records);
  return new Blob([made]);
}

test('a ZIP of the program zip: folders, packed and not packed files, one ZIP inside another that stays closed', async () => {
  const file = blob(plain), l = await list(file);
  expect(l.entries.map(e => e.name).sort()).toEqual(['letter.txt', 'nested.zip', 'photo.jpg', 'sub', 'sub/empty', 'sub/notes.txt']);
  expect(l.entries.filter(e => e.folder).map(e => e.name)).toEqual(['sub', 'sub/empty']);
  expect([named(l, 'letter.txt').method, l.comments, l.guessed]).toEqual([8, true, false]);
  expect(await read(file, l, 'letter.txt')).toBe(LETTER);
  expect(await read(file, l, 'sub/notes.txt')).toBe('page two\n');
  expect(named(l, 'photo.jpg').size).toBeGreaterThan(1000);
  expect((await blobOf(file, named(l, 'photo.jpg'), l.end, 1e9)).size).toBe(named(l, 'photo.jpg').size);
  expect(l.entries.every(e => e.was === undefined)).toBe(true);
});

test('ZIP64 of the program zip, and bytes put before and after a ZIP', async () => {
  for (const file of [blob(zip64), new Blob([new Uint8Array(100), blob(zip64)]), new Blob([new Uint8Array(100), blob(plain), 'tail'])]) {
    const l = await list(file);
    expect(await read(file, l, 'letter.txt')).toBe(LETTER);
    expect(await read(file, l, 'sub/notes.txt')).toBe('page two\n');
  }
});

test('a password and another way to pack are said, and do not fail in silence', async () => {
  const locked = await list(blob(password)), other = await list(blob(bzip2));
  expect(locked.entries.map(e => [e.name, e.locked])).toEqual([['letter.txt', true], ['sub/notes.txt', true]]);
  expect(notes(locked, true)[0]).toBe('This ZIP is locked with a password, and hikite cannot open it.');
  expect(await why(read(blob(password), locked, 'letter.txt'))).toBe('locked letter.txt');
  expect(off(other.entries[0]!)).toBe('packed by BZip2, which hikite cannot unpack');
  expect(await why(read(blob(bzip2), other, 'letter.txt'))).toBe('method letter.txt');
});

test('names of a stranger: no way out of the folder, no two the same, and both codes of letters', async () => {
  const file = blob(names), l = await list(file);
  expect(l.entries.map(e => e.name)).toEqual(['up.txt', 'abs.txt', 'back/slash.txt', 'same.txt', 'same (2).txt', 'Case.txt', 'case (2).txt', 'café.txt', 'cé.txt', 'ué.txt', 'C_/windows/_con.txt', 'a', 'a (2)/b.txt', '_img src=x_.html']);
  expect([l.guessed, named(l, 'up.txt').was, named(l, 'café.txt').was]).toEqual([true, '../up.txt', undefined]);
  for (const e of l.entries) expect((await blobOf(file, e, l.end, 100)).size, e.name).toBeGreaterThan(0);
  expect(await read(file, l, 'same (2).txt')).toBe('file 4\n');
  expect(parts('..\\..\\x/./y. ')).toEqual(['x', 'y']);
  expect(parts('gpj.\u202eexe')).toEqual(['gpj._exe']);
  const long = namer()(`${'é'.repeat(300)}.pdf`);
  expect([new TextEncoder().encode(long).length <= 200, long.endsWith('.pdf')]).toEqual([true, true]);
  const two = namer();
  expect([two('A/x'), two('a/y'), two('é'), two('é'), two('a', true)]).toEqual(['A/x', 'A/y', 'é', 'é (2)', 'A']);
});

test('a safe name stays as it is when it is read back, also a long one', () => {
  const long = 'x'.repeat(199), far = 'é'.repeat(11), hard = [`${long} tail`, `${long}. tail/a.txt`, `con.${'y'.repeat(196)}`, `con.${'y'.repeat(260)}`, `${long}${long}.${far}`, `${long}${long}.${far}`, 'a. .', ' .b', `${'日'.repeat(80)} (2).txt`, `${'日'.repeat(80)} (2).txt`];
  for (const folder of [false, true]) {
    const one = namer(), first = hard.map(n => one(n, folder)), two = namer();
    expect(first.map(n => two(n, folder))).toEqual(first);
    for (const n of first) { expect(n).not.toMatch(/[. ](\/|$)/); for (const p of n.split('/')) expect(new TextEncoder().encode(p).length).toBeLessThanOrEqual(200); }
  }
});

test('a file never gets the path of a folder that was given another name, nor a folder that of another folder', () => {
  const wanted: [string, boolean?][] = [['notes'], ['notes/a.txt'], ['notes (2)'], ['notes (2)/b.txt'], ['notes/c.txt'], ['Notes (2)', true]], one = namer(), first = wanted.map(([n, f]) => one(n, f)), two = namer();
  expect(first).toEqual(['notes', 'notes (2)/a.txt', 'notes (2) (2)', 'notes (2) (3)/b.txt', 'notes (2)/c.txt', 'notes (2) (3)']);
  expect(first.map((n, i) => two(n, wanted[i]![1]))).toEqual(first);
});

test('empty, cut, broken and no ZIP at all', async () => {
  expect((await list(await crafted([]))).entries).toEqual([]);
  const whole = bytes(plain);
  expect(await why(list(new Blob([whole.subarray(0, whole.length - 40)])))).toBe('broken');
  // a ZIP inside, cut after it: the inner one is not taken for the whole
  const inner = new Uint8Array(await (await crafted([['i', 'x']])).arrayBuffer()), outer = new Uint8Array(await (await crafted([['in.zip', inner], ['b', 'y']])).arrayBuffer());
  for (const at of [36 + inner.length, 36 + inner.length + 10, outer.length - 30]) expect(await why(list(new Blob([outer.subarray(0, at)]))), `cut at ${at}`).toBe('broken');
  expect(await why(list(new Blob(['Dear Mr Almeida'])))).toBe('no-zip');
  expect(await why(list(await crafted([['a', 'x']], (b, v, [r]) => v.setUint32(r!, 1, true))))).toBe('broken');
  expect(refusal('no-zip', 9, 'Rar!\x1a\x07')).toContain('Inside, this file is RAR');
  expect(refusal('broken', 0)).toContain('empty');
});

test('a wrong checksum and a size that lies: it says which file, and stops', async () => {
  const sum = await crafted([['good.txt', 'one'], ['bad.txt', 'two']], (b, v, [, r]) => v.setUint32(r! + 16, 1, true)), l = await list(sum);
  expect(await read(sum, l, 'good.txt')).toBe('one');
  expect(await why(read(sum, l, 'bad.txt'))).toBe('sum bad.txt');
  for (const [says, is] of [[2, 'longer'], [9, 'shorter']] as const) {
    const file = await crafted([['lie', 'four']], (b, v, [r]) => v.setUint32(r! + 24, says, true)), all = await list(file);
    expect(await why(read(file, all, 'lie'))).toBe(`${is} lie`);
  }
});

test('a small file that unpacks to a huge one: refused by what it says, and stopped when it says less', async () => {
  // 3 MB of one letter, packed: the writer of kit/ packs nothing, so it is packed here
  const huge = new Uint8Array(3_000_000), packed = new Uint8Array(await new Response(new Blob([huge]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const made = async (says: number) => crafted([['bomb', packed]], (b, v, [r]) => { v.setUint16(r! + 10, 8, true); v.setUint32(r! + 16, sumOf(huge), true); v.setUint32(r! + 24, says, true); });
  const honest = await made(3_000_000), one = await list(honest);
  expect(one.entries[0]!.packed).toBeLessThan(5000);
  expect(await why(blobOf(honest, one.entries[0]!, one.end, 1_000_000))).toBe('large bomb');
  expect((await blobOf(honest, one.entries[0]!, one.end, 3_000_000)).size).toBe(3_000_000);
  const liar = await made(1000), l = await list(liar);
  let came = 0;
  expect(await why((async () => { for await (const some of unpack(liar, l.entries[0]!, l.end)) came += some.length; })())).toBe('longer bomb');
  expect(came, 'nothing past the size that the ZIP says').toBeLessThanOrEqual(1000);
});

test('many thousands of files, also more than the first form of the end holds', async () => {
  const many = await crafted(Array.from({ length: 4000 }, (_, i) => [`f/${i}.txt`, `${i}`] as [string, string])), l = await list(many);
  expect(l.entries).toHaveLength(4000);
  expect(await read(many, l, 'f/3999.txt')).toBe('3999');
});

test('words: sizes, types by the end of a name, and what is lost', () => {
  expect([size(0), size(999), size(1500), size(2_000_000_000)]).toEqual(['0 B', '999 B', '1.5 KB', '2 GB']);
  expect([typeOf('A.JPG'), typeOf('x.weird'), typeOf('no end')]).toEqual(['image/jpeg', 'application/x-weird', 'application/x-file']);
  const entry = { name: 'x', was: '../x', folder: false, method: 0, locked: false, link: true } as Entry;
  expect(notes({ entries: [entry], end: 0, comments: true, guessed: false }, false)).toEqual(['1 name was changed to be safe on your device.', 'A link in the ZIP comes out as a small text file.', 'Lost when you take a file out: its date and its rights, and the comments in the ZIP. This browser cannot save a folder, so folders are lost too.']);
  expect(madeNotes('ZIP', 0, 2).at(-1)).toBe('2 names were changed, so that no two are the same.');
  expect(madeNotes('7Z', 1, 0).at(-1)).toBe('1 name was changed to be safe on your device.');
});

test('a folder has a limit of its own, and a write that the browser refuses is not called a read', () => {
  expect(problem({ why: 'large', file: 'x' }, undefined, true)).toBe('x is not taken out: hikite unpacks 4 GB into a folder at one time.');
  expect(problem({ why: 'write', file: 'x.lnk' })).toBe('The browser could not write x.lnk into that folder. It may not take that name, or there is no room.');
});
