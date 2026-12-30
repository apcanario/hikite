import { expect, test } from 'vitest';
import * as lib from '../../kit/pdf-lib/pdf-lib.esm.min.js';
import { drawnIn, NoLetters, open, write } from './copy.ts';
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
/** A form of text fields as other programs write them: `old`: the drawing that is there, if any; `need`: the reader has to draw them all. */
async function form(values: string[], old?: string, need = false, da = '/Helv 12 Tf 0 g', high = 30) {
  const made = await lib.PDFDocument.create({ updateMetadata: false }), { context } = made, page = made.addPage([300, 300]).node;
  const font = context.register(context.obj({ Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' }));
  const fields = values.map((value, i) => context.register(context.obj({ Type: 'Annot', Subtype: 'Widget', FT: 'Tx', T: lib.PDFHexString.fromText(`f${i}`), V: lib.PDFHexString.fromText(value), ...da ? { DA: lib.PDFString.of(da) } : {}, F: 4, Rect: [20, 20 + i * 40, 280, 20 + high + i * 40],
    ...old === undefined ? {} : { AP: { N: context.register(context.stream(old, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 260, 30], Resources: { Font: { Helv: font } } })) } } })));
  page.set(N('Annots'), context.obj(fields));
  made.catalog.set(N('AcroForm'), context.obj({ Fields: fields, DA: lib.PDFString.of('/Helv 12 Tf 0 g'), DR: { Font: { Helv: font } }, ...need ? { NeedAppearances: true } : {} }));
  return (await made.save({ updateFieldAppearances: false })).slice().buffer;
}
/** The words that the drawings of a page show, with the font of each looked up. */
function shown(doc: lib.PDFDocument) {
  return notes(doc).map(n => {
    const drawn = doc.context.lookup((doc.context.lookup(n.get(N('AP'))) as lib.PDFDict).get(N('N'))) as lib.PDFRawStream, code = String.fromCharCode(...lib.decodePDFRawStream(drawn).decode()), used = /\/(\S+)\s+[\d.]+\s+Tf/.exec(code)?.[1];
    const fonts = doc.context.lookup((doc.context.lookup(drawn.dict.get(N('Resources'))) as lib.PDFDict | undefined)?.get(N('Font'))) as lib.PDFDict | undefined;
    if (used) expect(doc.context.lookup(fonts?.get(N(used))), `the font ${used} is in the new file`).toBeInstanceOf(PDFDict);
    return [...code.matchAll(/<([0-9A-F]+)>\s*Tj|\((.*?)\)\s*Tj/gi)].map(m => m[2] ?? m[1]!.replace(/../g, h => String.fromCharCode(parseInt(h, 16)))).join('');
  });
}
const one = async (bytes: ArrayBuffer) => shown((await inside(await write(lib, [await open(lib, bytes)], [{ source: 0, at: 0, turned: 0 }]))).doc);
test('a form whose values are not drawn, or drawn in an old way: they are in the new file, with their font', async () => {
  expect(await one(await form(['HELLO ONE', 'HELLO TWO']))).toEqual(['HELLO ONE', 'HELLO TWO']);
  expect(await one(await form(['HELLO ONE', 'HELLO TWO'], '/Tx BMC EMC', true)), 'the empty drawing is old').toEqual(['HELLO ONE', 'HELLO TWO']);
  expect(await one(await form(['HELLO'], 'BT /Helv 12 Tf (AS DRAWN) Tj ET')), 'a good drawing stays').toEqual(['AS DRAWN']);
});
test('the letters have the size that the form asks for, however it is written, and the drawn places are told', async () => {
  for (const da of ['/Helv 12 Tf 0 g', '\\057Helv 12 Tf 0 g', '']) {
    const doc = await open(lib, await form(['HELLO'], undefined, true, da, 90)), out = (await inside(await write(lib, [doc], [{ source: 0, at: 0, turned: 0 }]))).doc;
    const box = out.context.lookup((out.context.lookup(notes(out)[0]!.get(N('AP'))) as lib.PDFDict).get(N('N')));
    expect(String.fromCharCode(...lib.decodePDFRawStream(box as lib.PDFRawStream).decode()), da).toMatch(/ 12 Tf/);
    expect(drawnIn(doc)).toEqual([{ at: 0, box: [20, 20, 280, 110] }]);
  }
});
test('a value in letters that nobody can draw here is no loss without a word: the file is refused, but one that is drawn already goes', async () => {
  await expect(form(['\u6771\u4eac', 'HELLO']).then(b => open(lib, b))).rejects.toBeInstanceOf(NoLetters);
  expect(await one(await form(['\u6771\u4eac'], 'BT /Helv 12 Tf (DRAWN) Tj ET', true))).toEqual(['DRAWN']);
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
  const none = { outline: false, form: false, signature: false, files: false, links: false, answers: false, tags: false, acts: false, guarded: false };
  expect(about('cut', [p(1, true), p(2)], [none]).no, 'a tick at the first page cuts nothing').toBeTruthy();
  expect(about('ticked', [p(1)], [none]).no).toBeTruthy();
  expect(about('one', all, [none, { ...none, signature: true }]).lost).toEqual(['The signature: a new file is not signed', 'The title and the author in the file']);
});
