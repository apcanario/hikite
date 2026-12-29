import { expect, test } from 'vitest';
import faceBytes from './face/LiberationSans-Regular.ttf?inline';
import locked from './samples/dd-0293-locked.pdf?inline';
import fields from './samples/fields.pdf?inline';
import linesOnly from './samples/lines.pdf?inline';
import signed from './samples/signed.pdf?inline';
import office from './samples/va-21-0966.pdf?inline';
import * as lib from '../../kit/pdf-lib/pdf-lib.esm.min.js';
import { clean, face, lacks } from './face.ts';
import { lay, lines } from './lay.ts';
import { labelOf } from './pdf.ts';
import { drop, keep, kept, KEEPS } from './kept.ts';
import { dateFor, facts, isPdf, lost, newName, notes } from './words.ts';
import { open, says, write, type Plan } from './write.ts';

const file = (inline: string) => Uint8Array.from(atob(inline.split(',')[1]!), c => c.charCodeAt(0));
const own = face(file(faceBytes)), EUROPE = 'ÁÀÂÃÇÉÊÍÓÔÕÚáàâãçéêíóôõú ĄĆĘŁŃÓŚŹŻąćęłńóśźż ÄÖÜßẞäöü ÅÆØåæø ČĎĚŇŘŠŤŮŽčďěňřšťůž ŐŰőű ĂÂÎȘȚăâîșț ĞİŞğış ĀĒĢĪĶĻŅŪ ĖĮŲ ÐÞðþ ĠĦĊ Αθήνα ύΰ София Київ їєґ €„”“’–…';

test('the typeface has the letters of Europe, and says which it has not', () => {
  expect(lacks(own, EUROPE)).toEqual([]);
  expect(lacks(own, 'a漢\n😀漢')).toEqual(['漢', '😀']);
  expect(lacks(own, 'aש'), 'nothing here orders words from right to left').toEqual(['ש']);
  expect(clean('co\u00adop\ta\u200bb\r\nc')).toBe('coop ab\nc');
  expect(own.wide('iiii')).toBeLessThan(own.wide('WWWW'));
});
test('the small copy has the letters that are used, also those made of two, and no other one', () => {
  const used = [...'Łã'].map(c => own.glyph(c.codePointAt(0)!)), small = own.small(used), view = new DataView(small.buffer), at = (name: string) => { for (let i = 0; i < view.getUint16(4); i++) if (String.fromCharCode(...small.subarray(12 + i * 16, 16 + i * 16)) === name) return view.getUint32(20 + i * 16); return 0; };
  const loca = at('loca'), size = (c: string) => { const g = own.glyph(c.codePointAt(0)!); return view.getUint32(loca + g * 4 + 4) - view.getUint32(loca + g * 4); };
  expect(small.length).toBeLessThan(40_000);
  expect([size('Ł') > 0, size('ã') > 0, size('a') > 0, size('b'), size('Z')]).toEqual([true, true, true, 0, 0]);
  let sum = 0; for (let i = 0; i < small.length; i += 4) sum = (sum + view.getUint32(i)) >>> 0;
  expect(sum, 'the sum that a reader checks').toBe(0xB1B0AFBA);
});
test('a text lies in its box: smaller letters before a cut, one letter in each cell, left, middle and right', () => {
  const box = { wide: 100, high: 20, size: 11 };
  expect(lay(own, 'Ana', box)).toMatchObject({ size: 11, cut: false, lines: [{ text: 'Ana', x: 2 }] });
  expect(lay(own, 'Ana Conceição da Silva', box).size).toBeLessThan(11);
  expect(lay(own, 'Ana Conceição da Silva '.repeat(9), box).cut).toBe(true);
  expect(lay(own, 'two\nlines', box).lines[0]!.text, 'one line stays one line').toBe('two lines');
  const cells = lay(own, '1900', { wide: 80, high: 20, cells: 8 });
  expect(cells.lines.map(l => Math.floor(l.x / 10))).toEqual([0, 1, 2, 3]);
  expect(lay(own, 'Ana', { ...box, align: 2 }).lines[0]!.x).toBeCloseTo(98 - own.wide('Ana') * .011, 3);
  const many = lay(own, 'a b '.repeat(200), { wide: 100, high: 60, many: true });
  expect(many.lines.every(l => own.wide(l.text) * many.size / 1000 <= 96.1)).toBe(true);
  expect(lines(own, 'W'.repeat(40), 10, 50).join('')).toBe('W'.repeat(40));
  expect(lay(own, 'x', { wide: 2, high: 2 }).lines.length, 'a very small field does not stop it').toBe(1);
});
test('the names and the words', () => {
  expect(newName('Form.PDF')).toBe('Form-filled.pdf');
  expect(isPdf(new TextEncoder().encode('\n\n%PDF-1.4'))).toBe(true);
  expect(labelOf({ alternativeText: ' Your  name ', fieldName: 'x' }, 1)).toBe('Your name');
  expect(labelOf({ alternativeText: '', fieldName: 'form1[0].Page1[0].FirstName[0]' }, 1)).toBe('First Name');
  for (const fieldName of ['topmostSubform[0].Page1[0].f1_01[0]', 'Text Field 12', 'Check Box3', '']) expect(labelOf({ alternativeText: '', fieldName }, 7)).toBe('Field 7');
  const about = { pages: 1, fields: [], signed: true, second: false, sums: true, signs: 1, unseen: 0 };
  expect(facts(about)).toBe('1 page, no fields');
  expect(lost(about).length).toBe(1);
  expect(notes(about).join(' ')).toMatch(/^Lost: the digital signature.*Put a text, a tick, the date or your signature.*certified signature stays empty\. Sign puts a picture there\.$/);
});
test('what the engine says before the work', async () => {
  const of = async (name: string) => says(lib, await open(lib, file(name)));
  expect(await of(fields)).toEqual({ pages: 2, locked: false, signed: false, second: false, draws: false });
  expect(await of(locked)).toMatchObject({ locked: true });
  expect(await of(signed)).toMatchObject({ signed: true });
  expect(await of(office)).toMatchObject({ second: true, pages: 2 });
});
test('a mark beside the fields: only its page changes, no name of a program comes in, and the rights of one reader go', async () => {
  const before = file(linesOnly), plan: Plan = { changes: [], views: { 1: [1, 0, 0, -1, 0, 841.89] }, marks: [{ page: 1, x: 130, y: 60, size: 11, lines: [{ text: 'Żółć', x: 2, y: 10 }] }, { page: 1, x: 56, y: 90, wide: 12, shape: 'cross' }] };
  const out = await write(lib, before, plan, own), doc = await lib.PDFDocument.load(out, { updateMetadata: false }), key = lib.PDFName.of, drawn = doc.getPages().map(p => p.node.lookup(key('Contents')) instanceof lib.PDFArray);
  expect(drawn).toEqual([false, true]);
  expect(new TextDecoder('latin1').decode(out)).not.toMatch(/pdf-lib|hikite\.|Perms/);
  expect(before, 'the bytes of the original stay').toEqual(file(linesOnly));
});

test('a second time: the letters of the first one keep their own typeface, or its words are gone', async () => {
  const plan = (text: string): Plan => ({ changes: [], marks: [{ page: 0, x: 60, y: 300, size: 11, lines: [{ text, x: 0, y: 11 }] }], views: { 0: [1, 0, 0, -1, 0, 842] } }), key = lib.PDFName.of;
  const doc = await lib.PDFDocument.load(await write(lib, await write(lib, file(linesOnly), plan('Quartz'), own), plan('Bim'), own));
  const fonts = (doc.getPages()[0]!.node.lookup(key('Resources')) as lib.PDFDict).lookup(key('Font')) as lib.PDFDict, ours = fonts.keys().filter(k => String(k).includes('Hikite'));
  expect(new Set(ours.map(k => String(fonts.get(k)))).size).toBe(2);
});
test('the date fits its field: whole, or its numbers alone in the cells, or not at all', () => {
  const f = { most: 0, cells: 0, locked: false }, date = '29/12/2026';
  expect([dateFor(date, f), dateFor(date, { ...f, most: 10 }), dateFor(date, { ...f, most: 8, cells: 8 }), dateFor(date, { ...f, most: 2, cells: 2 }), dateFor(date, { ...f, locked: true })]).toEqual([date, date, '29122026', '', '']);
});
test('kept signatures: under hikite.fill-pdf, four at the most, each can go; with the switch off nothing is read or written', () => {
  const all = new Map<string, string>(), box = { getItem: (k: string) => all.get(k) ?? null, setItem: (k: string, v: string) => void all.set(k, v), removeItem: (k: string) => void all.delete(k) }, one = (n: number) => ({ is: 'drawn' as const, words: 'not kept', path: `M${n} 2L3 4` });
  expect([keep(box, one(1), false), all.size, kept(box, false)]).toEqual(['failed', 0, []]);
  expect([1, 2, 2, 3, 4, 5].map(n => keep(box, one(n), true))).toEqual(['kept', 'kept', 'kept', 'kept', 'kept', 'full']);
  expect([[...all.keys()], kept(box, true).map(k => k.path[1]), kept(box, true)[0]!.words]).toEqual([['hikite.fill-pdf'], ['4', '3', '2', '1'], '']);
  for (const k of kept(box, true)) drop(box, k, true);
  expect(all.size).toBe(0);
  all.set('hikite.fill-pdf', '{"signatures":[{"is":"drawn","words":"","path":"<b>"},null,7]}'); expect(kept(box, true)).toEqual([]);
  all.set('hikite.fill-pdf', 'x'); expect(kept(box, true)).toEqual([]);
  expect(KEEPS, 'on only together with the sentence in src/privacy.html that Pedro said yes to').toBe(false);
});
