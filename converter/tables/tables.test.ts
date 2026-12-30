import { expect, test } from 'vitest';
import { unzip } from '../../kit/zip.ts';
import { open, lookAt, turn } from './convert.ts';
import { parse, runs, splitOf } from './csv.ts';
import { asNumber, safeLink } from './table.ts';
import { about, newName, sheetFiles, XLSX, type Goal } from './words.ts';
import { column, writeXlsx } from './write.ts';
import { dateOf, formatOf } from './xlsx.ts';
import orders from './samples/orders.xlsx?url&inline';
import locked from './samples/locked.xlsx?url&inline';
import codes from './samples/codes.csv?url&inline';
import windows from './samples/codes-windows.csv?url&inline';
const bytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
const of = (text: string) => new TextEncoder().encode(text);
const texts = (rows: { text: string }[][]) => rows.map(r => r.map(c => c.text));
const made = async (input: Uint8Array<ArrayBuffer>, to: Goal) => turn((await open(input)).book, 'a.file', to);
const why = (input: Uint8Array<ArrayBuffer>) => open(input).then(() => 'opened', e => e.why);

test('a real XLSX: codes keep their zeros, dates and times are words, shares are percent, a formula gives its saved value', async () => {
  const { kind, book } = await open(bytes(orders));
  expect(kind).toBe(XLSX);
  expect(book.sheets.map(s => [s.name, !!s.hidden])).toEqual([['Orders', false], ['Stock | 2', false], ['Old', true]]);
  const [head, a, b, c] = texts(book.sheets[0]!.rows);
  expect(head!.slice(0, 3)).toEqual(['Code', 'Name', 'Date']);
  expect(a).toEqual(['00123', 'Ana Sá', '2026-03-01', '09:05:00', '25%', '1.50', 'TRUE', '3', '<script>alert(1)</script>', 'site']);
  // the number 123 with the format 00000, and a price with a currency sign that does not go with it
  expect(b!.slice(0, 8)).toEqual(['00123', 'Rui "R" Lima', '2026-12-31 23:59:00', '00:00:30', '12.5%', '1234.5', 'FALSE', '2469']);
  expect(c!.slice(0, 3)).toEqual(['0005', 'two\nlines', '1900-01-01']);
  // LibreOffice writes TRUE and FALSE as formulas too
  expect(book.has).toMatchObject({ formulas: 5, empty: 0, styles: true, badLinks: 1 });
  expect(book.sheets[0]!.rows.map(r => r[9]!.link)).toEqual([undefined, 'https://example.org/a_(b)?q=1&r=2', 'mailto:ana@example.org', undefined]);
});

test('XLSX to CSV: one for each sheet in a ZIP, and no cell that a table program would run', async () => {
  const file = await made(bytes(orders), 'text/csv');
  expect([file.name, file.type]).toEqual(['a.zip', 'application/zip']);
  const parts = unzip(new Uint8Array(await file.arrayBuffer())), read = (name: string) => new TextDecoder('utf-8', { ignoreBOM: true }).decode(parts.get(name));
  expect([...parts.keys()]).toEqual(['Orders.csv', 'Stock   2.csv', 'Old.csv']);
  expect(read('Orders.csv').startsWith('﻿Code,Name,')).toBe(true);
  expect(read('Orders.csv')).toContain('\r\n00123,Ana Sá,');
  expect(read('Orders.csv')).toContain(",'=1+1,");
  expect(read('Orders.csv')).toContain(',+351 912 345 678,'); // a telephone number is not touched
  expect(read('Stock   2.csv')).toBe("﻿Item,Count\r\nbolt,-5\r\n'@home,'-cmd\r\n"); // -5 is a number
});

test('CSV to XLSX and back: each value as it was written, 00123 and long codes and 1.50 too, and nothing is a formula', async () => {
  const file = await made(bytes(codes), XLSX), parts = new Uint8Array(await file.arrayBuffer());
  expect(file.name).toBe('a.xlsx');
  const { book } = await open(parts);
  expect(texts(book.sheets[0]!.rows)).toEqual([['code', 'name', 'amount', 'long'], ['00123', '<script>alert(1)</script>', '1.50', '12345678901234567890'], ['007', '=HYPERLINK("http://example.org")', '-3', '+5']]);
  expect(book.sheets[0]!.rows[1]!.map(c => c.number)).toEqual([undefined, undefined, 1.5, undefined]);
  expect(book.has.formulas).toBe(0);
  // as it lies in the file: words are words
  const sheet = new TextDecoder().decode(unzip(parts).get('xl/worksheets/sheet1.xml'));
  expect(sheet).toContain('<c r="A2" t="inlineStr"><is><t xml:space="preserve">00123</t></is></c>');
  expect(sheet).not.toContain('<f>');
});

test('a CSV from Excel in Windows letters, split at semicolons', async () => {
  const { book } = await open(bytes(windows));
  expect([book.split, book.letters]).toEqual([';', 'windows-1252']);
  expect(texts(book.sheets[0]!.rows)).toEqual([['Código', 'Nome', 'Total'], ['00123', 'Ana; Sá', '1,50'], ['0005', '=1+1', 'two\r\nlines']]);
});

test('HTML: what a cell says is words, never markup; only web and mail links; no script and nothing to fetch', async () => {
  const text = await (await made(bytes(orders), 'text/html')).text();
  expect(text).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  expect(text).not.toContain('<script');
  expect(text).not.toContain('javascript:');
  expect(text).toContain('<a href="https://example.org/a_(b)?q=1&amp;r=2" rel="noreferrer">site</a>');
  expect(text).toContain("default-src 'none'");
  expect(text).toContain('<h2>Stock | 2</h2>');
});

test('Markdown: tables of GitHub, with the marks of Markdown and HTML escaped', async () => {
  const text = await (await made(bytes(orders), 'text/markdown')).text();
  expect(text).toContain('| Code | Name | Date |');
  expect(text).toContain('## Stock \\| 2');
  expect(text).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  expect(text).toContain('two<br>lines');
  expect(text).toContain('[site](https://example.org/a_%28b%29?q=1&r=2)');
  expect(text).not.toContain('javascript:');
});

/** A ZIP as a stranger makes one: packed, with the size that it says. */
async function packed(files: [string, string][], { lie = 0, flag = 0 } = {}): Promise<Uint8Array<ArrayBuffer>> {
  const parts: Uint8Array[] = [], list: Uint8Array[] = [];
  const record = (size: number, fields: [number, number, 2 | 4][]) => { const b = new Uint8Array(size), v = new DataView(b.buffer); for (const [at, n, wide] of fields) wide === 2 ? v.setUint16(at, n, true) : v.setUint32(at, n, true); return b; };
  let at = 0;
  for (const [name, data] of files) {
    const raw = of(data), small = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()), letters = of(name);
    const head = record(30, [[0, 0x04034b50, 4], [6, flag, 2], [8, 8, 2], [18, small.length, 4], [22, lie || raw.length, 4], [26, letters.length, 2]]);
    const entry = record(46, [[0, 0x02014b50, 4], [8, flag, 2], [10, 8, 2], [20, small.length, 4], [24, lie || raw.length, 4], [28, letters.length, 2], [42, at, 4]]);
    parts.push(head, letters, small); list.push(entry, letters);
    at += 30 + letters.length + small.length;
  }
  const size = list.reduce((n, p) => n + p.length, 0), end = record(22, [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, at, 4]]);
  const all = [...parts, ...list, end], out = new Uint8Array(at + size + 22);
  all.reduce((place, p) => (out.set(p, place), place + p.length), 0);
  return out;
}
const book = (sheet: string, more: [string, string][] = []) => packed([
  ['xl/workbook.xml', '<workbook xmlns:r="r"><sheets><sheet name="s" r:id="a"/></sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="a" Type="x/worksheet" Target="worksheets/s.xml"/><Relationship Id="b" Type="x/sharedStrings" Target="sharedStrings.xml"/></Relationships>'],
  ['xl/worksheets/s.xml', `<worksheet><sheetData>${sheet}</sheetData></worksheet>`], ...more,
]);

test('broken, empty, locked and other files are refused with their reason', async () => {
  const real = bytes(orders);
  expect(await why(real.slice(0, real.length >> 1))).toBe('broken');
  expect(await why(new Uint8Array(0))).toBe('empty');
  expect(await why(of('\n\n,,\n'))).toBe('empty');
  expect(await why(await book(''))).toBe('empty');
  expect(await why(bytes(locked))).toBe('locked');
  expect(await why(await packed([['xl/workbook.xml', 'x']], { flag: 1 }))).toBe('locked');
  expect(await why(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0]))).toBe('old');
  expect(await why(await packed([['word/document.xml', 'x']]))).toBe('office');
  expect(await why(await packed([['a.txt', 'x']]))).toBe('zip');
  expect(await why(of('%PDF-1.7'))).toBe('notext');
  expect(await why(of('a,"b\n'))).toBe('quote');
  expect(await why(of('a\0b'))).toBe('notext');
  expect(await why(await book('<row><c><v>1</v></c></row><!DOCTYPE x [<!ENTITY a "aaaa">]>'))).toBe('broken');
});

test('too much: a small file that unpacks to a huge one, a far cell, one long text used very often, too many rows', async () => {
  // 210 million bytes of spaces are about 200 kB packed; the ZIP says that they are 100
  const bomb = await book('', [['xl/sharedStrings.xml', ' '.repeat(210_000_000)]]);
  expect(bomb.length).toBeLessThan(1_000_000);
  expect(await why(bomb)).toBe('large');
  expect(await why(await packed([['xl/workbook.xml', ' '.repeat(210_000_000)]], { lie: 100 }))).toBe('large');
  expect(await why(await book('<row r="1048576"><c r="XFD1048576"><v>1</v></c></row>'))).toBe('large');
  const long = `<row>${'<c t="s"><v>0</v></c>'.repeat(2000)}</row>`;
  expect(await why(await book(long, [['xl/sharedStrings.xml', `<sst><si><t>${'x'.repeat(30_000)}</t></si></sst>`]]))).toBe('large');
  expect(await why(of('a\n'.repeat(2_000_001)))).toBe('large');
}, 60_000);

test('a large table goes: 100,000 rows of CSV to XLSX', async () => {
  const file = await made(of('code,n\n' + '00123,4\n'.repeat(100_000)), XLSX);
  expect(file.size).toBeGreaterThan(1_000_000);
}, 60_000);

test('the parts that decide: numbers, formulas in a CSV, links, dates, formats, names', () => {
  expect(['00123', '1.50', '-3', '1e3', '+5', '-0', '1234567890123456'].map(t => asNumber(t)?.number)).toEqual([undefined, 1.5, -3, undefined, undefined, undefined, undefined]);
  expect(['=1', '@a', '\tx', '+A1', '-cmd|x', '＝1'].filter(runs)).toHaveLength(6);
  expect(['-5', '+351 912 345 678', '-12,5%', 'a=b', ''].filter(runs)).toEqual([]);
  expect(['https://a.b', 'mailto:a@b.c', 'javascript:alert(1)', 'data:text/html,x', 'file:///etc', 'http://a b'].map(u => !!safeLink(u))).toEqual([true, true, false, false, false, false]);
  expect([dateOf(1, true, false, false), dateOf(60, true, false, false), dateOf(61, true, false, false), dateOf(0, true, false, true), dateOf(1.125, false, true, false, true)]).toEqual(['1900-01-01', '1900-02-29', '1900-03-01', '1904-01-01', '27:00:00']);
  expect([formatOf(14, undefined)?.kind, formatOf(164, 'd\\-mmm\\-yy')?.kind, formatOf(165, '00000')?.kind, formatOf(166, '#,##0 "days"')?.kind, formatOf(167, '[Red]0.00')?.kind]).toEqual(['date', 'date', 'zeros', 'other', 'fixed']);
  expect([column(0), column(25), column(26), column(16_383)]).toEqual(['A', 'Z', 'AA', 'XFD']);
  expect(splitOf('a;b;c\n1,5;2;3\n')).toBe(';');
  expect(parse('a,b\r\n1,\r\n', ',')).toEqual([['a', 'b'], ['1', '']]);
  expect([newName('list.csv', XLSX), newName('list.CSV', 'text/csv'), newName('book.xlsx', 'text/csv', true)]).toEqual(['list.xlsx', 'list-new.csv', 'book.zip']);
  expect(sheetFiles(['a/b', 'a b', '..'])).toEqual(['a b.csv', 'a b (2).csv', 'Sheet3.csv']);
});

test('what a person reads before the work', async () => {
  const { kind, book: real } = await open(bytes(orders)), seen = lookAt(kind, real);
  expect(about(seen, 'text/csv').good).toContain('One CSV for each sheet, 3 in one ZIP.');
  expect(about(seen, 'text/csv').good).toContain('1 hidden sheet is in it too.');
  expect(about(seen, 'text/csv').lost).toEqual(['5 formulas: only the last saved values stay', 'Colours, letters and widths', '1 number has a format that is not taken, such as a currency sign: the stored number stays', '1 link to something that is no web page or mail', 'The links: their words stay', "3 cells that a table program could run get an ' in front"]);
  const long = lookAt('text/csv', (await open(of('x'.repeat(40_000)))).book);
  expect(about(long, XLSX).no).toContain('32,767');
});

test('text that an XLSX would read as a sign stays as written', async () => {
  const { book: again } = await open(new Uint8Array(await (await writeXlsx([{ name: 'a[1]', rows: [[{ text: '_x0041_' }, { text: 'a\x01b\rc' }, { text: ' x ' }]] }])).arrayBuffer()));
  expect(texts(again.sheets[0]!.rows)).toEqual([['_x0041_', 'a\x01b\rc', ' x ']]);
  expect(again.sheets[0]!.name).toBe('a 1');
});
