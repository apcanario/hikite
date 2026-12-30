// The samples, read by the same engine as in the page, put in order and written.
import { expect, test } from 'vitest';
import { blocks, glue, placed, readable, unmapped, type Piece } from './text.ts';
import { check } from './check.ts';
import { documentXml, DOCX, escapeMd, escapeXml, toMarkdown, toText, write } from './write.ts';
import { about, which } from './words.ts';
import { unzip } from '../../kit/zip.ts';
import columns from './samples/columns.pdf?inline';
import letter from './samples/letter.pdf?inline';
import rtl from './samples/rtl.pdf?inline';
import turned from './samples/turned.pdf?inline';
import mixed from './samples/mixed.pdf?inline';

const lib = await import('../../kit/pdfjs/pdf.min.mjs');
lib.GlobalWorkerOptions.workerSrc = new URL('../../kit/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
const SAMPLES = { columns, letter, rtl, turned, mixed };
async function read(name: keyof typeof SAMPLES) {
  const loading = lib.getDocument({ data: Uint8Array.from(atob(SAMPLES[name].split(',')[1]!), c => c.charCodeAt(0)), verbosity: 0 }), doc = await loading.promise, raw = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n), view = page.getViewport({ scale: 1 }).transform;
    raw.push((await page.getTextContent()).items.filter((i): i is Piece & { str: string } => 'str' in i).map(i => placed(i, view)));
  }
  await loading.destroy();
  const bad = unmapped(raw);
  return { raw, bad, items: raw.map(p => readable(p, bad)) };
}
const textOf = async (name: keyof typeof SAMPLES) => toText((await read(name)).items.map(p => blocks(p)));

test('two columns under a title: the title, the left one, the right one, the foot; a cut word is whole', async () => {
  const text = await textOf('columns');
  expect(text.split('\n\n')).toEqual([
    'The harbour, then and now',
    'The harbour of the town was built in stone, long before the first boats came with engines. The old men still say that the water was clear then, and that every morning the whole bay was silver.',
    'A second part begins after a gap and ends in this column.',
    'Today the harbour is a place for small boats and for people who walk in the evening. The stone is the same, and the steps are worn where many feet have gone down to the water. Nobody counts them. The light on the far wall is red and it turns all night for the boats that are still out at sea.',
    'A line under both columns, at the foot of the page, as wide as the page is\n',
  ]);
});
test('a letter: short lines stay lines, a paragraph flows, a ligature is its letters', async () => {
  const text = await textOf('letter');
  expect(text).toContain('Ana Almeida\nRua do Norte 12\n1000-001 Lisboa\n\nDear Mr Sousa,');
  expect(text).toContain('and also the three things that were on the shelf beside them. Please look at it and tell me if something is not there.');
  expect(text).toContain('• one lamp\n• two chairs\n• a picture of the sea');
  expect(text).toContain('final offer');
  expect(text).toContain('The second page has one line.');
});
test('from right to left: the letters in the order in which they are read, and DOCX says the way', async () => {
  const { items } = await read('rtl'), pages = items.map(p => blocks(p));
  expect(toText(pages).replace(/\s+/g, ' ').trim()).toBe('שלום לכולם זה מכתב קצר');
  expect(documentXml(pages)).toContain('<w:bidi/>');
});
test('a turned page is read as one sees it', async () => {
  expect((await textOf('turned')).replace(/\s+/g, ' ').trim()).toBe('This page is turned in the file. Its second line comes second.');
});
test('a scan among pages with words, and a font with no table of Unicode: nothing of it is made up', async () => {
  const { raw, bad, items } = await read('mixed');
  expect(items.map(p => p.map(i => i.s))).toEqual([['Page one has words.'], [], ['A line that can be read.'], ['Page four has words too.']]);
  expect(bad.size).toBe(1);
  expect(raw[2]!.some(i => bad.has(i.f))).toBe(true);
  const found = items.map((p, n) => ({ ticked: false, none: !p.length, unmapped: n === 2, signs: false, form: false }));
  const is = about('text/plain', found);
  expect(is.lost.slice(0, 2)).toEqual(['Page 2: no text there (a scan, or an empty page), so nothing comes out of it', 'Page 3: letters that cannot be read, for the PDF has no Unicode table for them. They are left out']);
  expect(is.no).toBeUndefined();
  expect(about('text/plain', [found[1]!]).no).toContain('A scan is a picture of words');
  expect(which([1, 2, 3, 4, 5, 6, 7, 8])).toBe('Pages 1, 2, 3, 4, 5 and 3 more');
});
test('signs that Markdown and XML read as their own stay signs; what XML does not allow goes out', async () => {
  expect(escapeMd('# a *b* [c] <d> & e_f')).toBe('\\# a \\*b\\* \\[c\\] \\<d\\> \\& e\\_f');
  expect(['1999. A year', '- - -', '= x', '+ y', '> z'].map(escapeMd)).toEqual(['1999\\. A year', '\\- - -', '\\= x', '\\+ y', '\\> z']);
  expect(escapeXml('a<b>&"c"\x00\x0b￿\ud800d😀')).toBe('a&lt;b&gt;&amp;&quot;c&quot;d😀');
  const md = toMarkdown((await read('letter')).items.map(p => blocks(p)));
  expect(md).toContain('\\# not a heading, \\*not\\* italic, \\[no\\] \\<link\\> \\& a\\_b \\| c \\~d\\~');
  expect(md).toContain('Ana Almeida\\\nRua do Norte 12');
});
test('each of the three files is read again and holds all the letters, and a file that lost a word is found', async () => {
  const { items } = await read('letter'), pages = items.map(p => blocks(p));
  const xml = async (blob: Blob) => new TextDecoder().decode(unzip(new Uint8Array(await blob.arrayBuffer())).get('word/document.xml'));
  for (const kind of [DOCX, 'text/plain', 'text/markdown'] as const) {
    expect(await check(await write(kind, pages), kind, items, xml), kind).toBeGreaterThan(80);
    expect(await check(await write(kind, pages.slice(0, 1)), kind, items, xml), kind).toBeNull();
  }
});
test('two lines of a paragraph become one', () => {
  expect([glue('every morn-', 'ing'), glue('soft­', 'ware'), glue('Jean-', 'Paul'), glue('one', 'two'), glue('東京', '都')]).toEqual(['every morning', 'software', 'Jean- Paul', 'one two', '東京都']);
});
test('a paragraph of 60,000 lines is put together in a moment', () => {
  const items = Array.from({ length: 60_000 }, (_, i) => ({ s: 'and words that go on', x: 60, y: i * 12, w: 80, h: 10, a: 0, r: false, f: 'f' })), from = Date.now();
  expect(blocks(items)).toHaveLength(1);
  expect(Date.now() - from).toBeLessThan(4000);
});
