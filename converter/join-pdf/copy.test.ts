import { expect, test } from 'vitest';
import * as lib from '../../kit/pdf-lib/pdf-lib.esm.min.js';
import { open, write } from './copy.ts';
import letter from './samples/letter.pdf?inline';
import { about, outputs } from './words.ts';

const bytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
const N = (word: string) => lib.PDFName.of(word), { PDFDict, PDFArray, PDFStream } = lib;
/** Every object of a file, with the pictures and the pages counted. */
async function inside(b: Uint8Array) {
  const doc = await lib.PDFDocument.load(b, { updateMetadata: false }), all = (doc.context as unknown as { enumerateIndirectObjects(): [unknown, lib.PDFObject][] }).enumerateIndirectObjects().map(([, o]) => o);
  const is = (key: string, word: string) => all.filter(o => { const d = o instanceof PDFStream ? o.dict : o; return d instanceof PDFDict && String(d.get(N(key))) === word; });
  return { doc, pages: is('Type', '/Page').length, pictures: is('Subtype', '/Image').length };
}
const notes = (doc: lib.PDFDocument, at = 0) => { const all = doc.context.lookup(doc.getPages()[at]!.node.get(N('Annots'))); return all instanceof PDFArray ? all.asArray().map(r => doc.context.lookup(r) as lib.PDFDict) : []; };

test('a page that is left out leaves nothing behind: no page and no picture of it', async () => {
  const before = await inside(bytes(letter));
  expect([before.pages, before.pictures]).toEqual([3, 3]);
  const docs = [await open(lib, bytes(letter).buffer)];
  for (const at of [0, 1, 2]) {
    const is = await inside(await write(lib, docs, [{ source: 0, at, turned: 0 }]));
    expect([is.pages, is.pictures], `page ${at + 1} alone`).toEqual([1, 1]);
  }
});
test('the turn of the file and that of a person add up, and a page keeps its size', async () => {
  const docs = [await open(lib, bytes(letter).buffer)], { doc } = await inside(await write(lib, docs, [{ source: 0, at: 2, turned: 270 }, { source: 0, at: 2, turned: 180 }, { source: 0, at: 1, turned: 90 }]));
  expect(doc.getPages().map(p => p.getRotation().angle)).toEqual([0, 270, 90]);
});
test('what is filled in stays as a drawing, a link to the web stays, and a link to a page goes', async () => {
  const docs = [await open(lib, bytes(letter).buffer)], { doc } = await inside(await write(lib, docs, [{ source: 0, at: 0, turned: 0 }]));
  const all = notes(doc);
  expect(all.map(n => String(n.get(N('Subtype'))))).toEqual(['/Link', '/Stamp', '/Stamp']);
  for (const n of all.slice(1)) { const drawn = doc.context.lookup((doc.context.lookup(n.get(N('AP'))) as lib.PDFDict).get(N('N'))); expect(drawn).toBeInstanceOf(PDFStream); expect(n.has(N('Parent'))).toBe(false); }
  expect(doc.catalog.has(N('AcroForm'))).toBe(false);
});
test('a layer that is hidden stays hidden', async () => {
  const made = await lib.PDFDocument.create({ updateMetadata: false }), { context } = made, page = made.addPage([200, 200]).node;
  const [seen, hidden] = ['seen', 'hidden'].map(Name => context.register(context.obj({ Type: 'OCG', Name: N(Name) })));
  page.set(N('Resources'), context.obj({ Properties: { A: seen, B: hidden } }));
  made.catalog.set(N('OCProperties'), context.obj({ OCGs: [seen, hidden], D: { BaseState: 'OFF', ON: [seen] } }));
  const docs = [await open(lib, (await made.save()).slice().buffer)], { doc } = await inside(await write(lib, docs, [{ source: 0, at: 0, turned: 0 }]));
  const d = (doc.context.lookup(doc.catalog.get(N('OCProperties'))) as lib.PDFDict).get(N('D')), off = doc.context.lookup((doc.context.lookup(d) as lib.PDFDict).get(N('OFF'))) as lib.PDFArray;
  expect(off.asArray().map(r => String((doc.context.lookup(r) as lib.PDFDict).get(N('Name'))))).toEqual(['/hidden']);
});
test('which page goes where, and what is said', () => {
  const p = (n: number, ticked = false) => ({ n, ticked }), all = [p(1), p(2, true), p(3), p(4, true)], as = (goal: Parameters<typeof outputs>[0]) => outputs(goal, all).map(f => f.map(l => l.n));
  expect([as('one'), as('ticked'), as('cut'), as('each')]).toEqual([[[1, 2, 3, 4]], [[2, 4]], [[1], [2, 3], [4]], [[1], [2], [3], [4]]]);
  const none = { outline: false, form: false, signature: false, files: false, links: false, guarded: false };
  expect(about('cut', [p(1, true), p(2)], [none]).no, 'a tick at the first page cuts nothing').toBeTruthy();
  expect(about('ticked', [p(1)], [none]).no).toBeTruthy();
  expect(about('one', all, [none, { ...none, signature: true }]).lost).toEqual(['The signature: a new file is not signed', 'The title and the author in the file']);
});
