// The logic with no page: what is read, what is lost, and what stands in each new file. The samples are real texts and hand-made traps (samples/README.md). The page is tested in markdown.page.mjs.
// @ts-nocheck: this repo has no types of Node, and the samples are read with it
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import { beforeAll, expect, test } from 'vitest';
import { everything, letters, missing, wordsOf } from '../../kit/doc.ts';
import { sizeOf } from '../../kit/doc-picture.ts';
import { epub, html, markdown, markdownHolds, plain } from '../../kit/doc-write.ts';
import { foreign, writePdf, type Engine, type Pen } from '../../kit/pdf-write.ts';
import { parse as parseXml } from '../../kit/xml.ts';
import { unzip } from '../../kit/zip.ts';
import { docx, docxHolds } from './docx.ts';
import * as parsers from './parsers/parsers.js';
import { decode, NoText, readText, type LookAt, type Read } from './read.ts';
import { about, goals } from './words.ts';

const own = (name: string) => new Uint8Array(readFileSync(new URL(name, import.meta.url)));
const look: LookAt = async data => { const size = sizeOf(data); return size && data.length > 30 ? { data: new Blob([data]), type: data[0] === 0xff ? 'image/jpeg' : 'image/png', ...size } : { not: 'broken' }; };
const read = (text: string | Uint8Array, name: string) => readText(typeof text === 'string' ? new TextEncoder().encode(text) : text, name, parsers, look);
const why = (text: string | Uint8Array, name: string) => read(text, name).then(() => 'read', e => e instanceof NoText ? e.why : String(e));
const NAMES = ['readme-playwright.md', 'readme-markdown-it.md', 'page-jquery-ui.html', 'page-milligram.html', 'libreoffice-lists.html', 'libreoffice-pictures.html', 'traps.html', 'traps.md', 'marks.md', 'windows-1252.html', 'utf-16.md'];
const pen: Pen = { wide: text => [...text].length * 600, has: () => true, draw: async () => `data:image/png;base64,${PIXEL}` };
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
let all: Record<string, Read>, engine: Engine;
beforeAll(async () => {
  Object.assign(globalThis, { self: globalThis });
  runInThisContext(new TextDecoder().decode(own('../../kit/pdfmake/pdfmake.min.js')));
  const face = (n: string) => own(`../../kit/pdfmake/LiberationSans-${n}.ttf`);
  engine = { pdfmake: (globalThis as any).pdfMake, faces: { normal: face('Regular'), bold: face('Bold'), italics: face('Italic'), bolditalics: face('BoldItalic') } };
  all = Object.fromEntries(await Promise.all(NAMES.map(async n => [n, await read(own(`samples/${n}`), n)])));
});
const text = (b: Uint8Array) => new TextDecoder().decode(b);
const entries = async (file: Blob) => unzip(new Uint8Array(await file.arrayBuffer()));
/** All that is written of one file, as text: the page, the parts of the book and of the document, and the Markdown. */
async function written(name: string) {
  const { doc } = all[name]!, book = await entries(await epub(doc, 'a')), word = await entries(await docx(doc));
  return { html: await (await html(doc, 'a')).text(), md: markdown(doc), epub: [...book].filter(([n]) => /xhtml|opf/.test(n)).map(([, b]) => text(b)).join('\n'), docx: [...word].filter(([n]) => /xml|rels/.test(n)).map(([, b]) => text(b)).join('\n'), book, word };
}

test('a README with tables and code: the words, the tables and each line of code stay', async () => {
  const { doc, facts } = all['readme-playwright.md']!, md = markdown(doc);
  expect([facts.from, facts.tables, facts.away, facts.code]).toEqual(['md', 2, 6, true]);
  expect(md).toContain('| **Playwright Test** | End-to-end testing | `npm init playwright@latest` |');
  expect(md).toContain('```bash\nnpm i -D @playwright/test\nnpx playwright install\n```');
  expect(plain(doc)).toContain("test('has title', async ({ page }) => {\n  await page.goto('https://playwright.dev/');");
  const page = await (await html(doc, 'a')).text();
  expect(page).toContain("<pre style=\"white-space:pre-wrap\">import { test, expect } from '@playwright/test';\n\ntest('has title'");
  expect(about(facts, 'application/pdf').lost.join(' | ')).toContain('6 pictures that are not in the file, only an address, which hikite does not open: playwright.svg, chromium-');
});
test('real pages of two packages: their words, headings and lists; no script and no field of a form comes along', () => {
  const ui = all['page-jquery-ui.html']!, small = all['page-milligram.html']!;
  expect(ui.doc.blocks.filter(b => b.is === 'heading').map(b => wordsOf(b.text).trim())).toEqual(expect.arrayContaining(['Welcome to jQuery UI!', 'Accordion', 'Tabs', 'Dialog']));
  expect(plain(ui.doc)).not.toMatch(/\$\(|accordion\(\)|\.button\(\)/);
  expect([ui.facts.scripts, ui.facts.fields, small.facts.drawings]).toEqual([3, 11, 2]);
  expect(markdown(small.doc)).toContain('- [On Github](<https://github.com/milligram/milligram>)');
});
test('the count of words: the words of two lines, cells or items are not one', async () => {
  const count = async (text: string, name: string) => (await read(text, name)).facts.words;
  expect(await count('<h1>One two</h1><p>three<br>four</p><ul><li>five</li><li>six</li></ul><table><tr><td>seven</td><td>eight</td></tr></table>', 'a.html')).toBe(8);
  expect(await count('al**to**gether[^1] now\n\n[^1]: here', 'a.md')).toBe(3);
});
test('a page that LibreOffice wrote: lists in lists, and pictures that are in it', async () => {
  expect(markdown(all['libreoffice-lists.html']!.doc)).toMatch(/- Bread\n\n  - White\n\n    - With seeds\n  - Rye/);
  const { doc, facts } = all['libreoffice-pictures.html']!;
  expect([facts.pictures > 3, facts.away]).toEqual([true, 0]);
  expect((await docxHolds(await docx(doc)))!.pictures).toBe(facts.pictures);
});
test('each sample as each type: all letters are there, and the XML of the book and of the document is right', async () => {
  for (const name of NAMES) {
    const { doc, facts } = all[name]!, must = letters(wordsOf(everything(doc))), out = await written(name);
    expect(missing(must, letters((await docxHolds(await docx(doc)))!.words)), `${name} DOCX`).toBe(0);
    expect(missing(must, letters((await markdownHolds(new Blob([out.md], { type: 'text/markdown' }))).words)), `${name} MD`).toBe(0);
    expect(missing(must, letters(plain(doc))), `${name} TXT`).toBe(0);
    for (const [at, bytes] of [...out.book, ...out.word]) if (/\.(xml|rels|opf|xhtml)$/.test(at)) parseXml(text(bytes).replace('<!DOCTYPE html>', ''));
    for (const to of goals(facts.from)) expect(about(facts, to).lost.length, `${name} ${to}`).toBeGreaterThan(0);
  }
});
test('the PDF: each sample is written; letters that the typeface does not have are drawn', async () => {
  for (const name of NAMES) expect(text((await writePdf(all[name]!.doc, engine, pen)).bytes.subarray(0, 5)), name).toBe('%PDF-');
  expect(foreign(all['marks.md']!.doc, engine.faces.normal)).toEqual(expect.arrayContaining(['م', '☒', '☐']));
}, 60_000);
test('traps: nothing that starts or loads comes out, in any type', async () => {
  for (const name of ['traps.html', 'traps.md']) {
    const out = await written(name), { doc } = all[name]!;
    for (const [kind, one] of Object.entries({ html: out.html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ''), epub: out.epub, docx: out.docx, md: out.md, txt: plain(doc) })) {
      expect(one, `${name} ${kind}`).not.toMatch(/evil\.example|<script|<iframe|<object|<embed|<base|<form|<svg|@import|http-equiv="refresh"/i);
      // what a person wrote as words stays as words; no address of an element is one of these
      expect(one, `${name} ${kind}`).not.toMatch(kind === 'md' ? /(?<!\\)\]\(<?(?:javascript|vbscript|data):|(?<!\\)<[a-z][^>]*\son[a-z]+=/i : /(?:href|src|action|Target)="\s*(?:javascript|vbscript|data:text)|<[^>]*\son[a-z]+=/i);
    }
  }
  const { doc, facts } = all['traps.html']!;
  expect(plain(doc)).toContain('First words.'); expect(plain(doc)).toContain('Last words.'); expect(plain(doc)).not.toMatch(/alert|You do not see|Nor this|in a drawing/);
  expect(markdown(doc)).toContain('[a true link](<https://house.example/>)');
  expect([facts.links, facts.hidden, facts.drawings, facts.away, facts.scripts > 0, facts.frames > 2]).toEqual([4, 2, 1, 2, true, true]);
  expect(all['traps.md']!.doc.title).toBe('Traps of Markdown'); expect(plain(all['traps.md']!.doc)).toContain('Last words.');
});
test('a tag in a sentence stays as words, and one with no end swallows nothing', async () => {
  expect(plain((await read('Use the <script> tag.\n\n<title>\n\nStill here <!-- and here\n\nEnd.\n', 'a.md')).doc)).toBe('Use the <script> tag.\n\n<title>\n\nStill here <!-- and here\n\nEnd.\n');
});
test('signs, code and footnotes of Markdown come back as they were meant', async () => {
  const md = markdown(all['marks.md']!.doc);
  expect(md).toContain('Stars \\*not leaning\\*, a\\_name\\_with\\_lines, \\# no heading, 1. no list, and ```a``b``` beside ``c`d``.');
  expect(md).toContain('```sh\n   echo "```"'.replace('```sh', '````sh'));
  expect(md).toContain('☒ a thing that is done'); expect(md).toContain('````md\n```js\nx\n```\n````');
  expect(md).toContain('| a `x\\|y` | **12** |'); expect(md).toContain('[^1]: The words of the *note*.'); expect(md).toContain('> > twice');
  // once more through the reader: the same text
  expect(plain((await read(md, 'b.md')).doc)).toBe(plain(all['marks.md']!.doc));
});
test('encodings', async () => {
  expect(plain(all['windows-1252.html']!.doc)).toBe('Café “quoted” € 12\n');
  expect(plain(all['utf-16.md']!.doc)).toBe('Olá\n\nDear neighbours, ça va?\n');
  expect(decode(new Uint8Array([0xef, 0xbb, 0xbf, 0xc3, 0xa9]), 'md')).toBe('é');
  expect(decode(new Uint8Array(Buffer.from('a b', 'utf16le')), 'md')).toBe('a b');
  expect(decode(new Uint8Array([0x63, 0x61, 0x66, 0xe9]), 'md')).toBe('café');
});
test('a file that does not go has its own reason, and a file that is made to be slow is stopped or read in time', async () => {
  expect(await why('', 'a.md')).toBe('empty'); expect(await why('  \n<!-- x -->\n', 'a.md')).toBe('bare'); expect(await why('PK\x03\x04\0\0', 'a.md')).toBe('binary');
  expect(await why('a'.repeat(5 * 2 ** 20), 'a.md')).toBe('large'); expect(await why('<p>a'.repeat(160_000), 'a.html')).toBe('large');
  for (const [name, one] of [['a.md', '>'.repeat(5000) + ' x'], ['a.md', '- '.repeat(5000) + 'x'], ['a.html', '<ul><li>'.repeat(5000)], ['a.html', Array.from({ length: 3000 }, (_, i) => `<b id=${i}><p>`).join('') + 'x']]) expect(await why(one!, name!), one!.slice(0, 20)).toBe('deep');
  expect(await why(`<table>${'<tr><td rowspan=0 colspan=100>a</td></tr>'.repeat(3000)}</table>`, 'a.html')).toBe('table');
  const start = performance.now();
  for (const one of ['*', '_', '[', '(', '`', '<', ' ', 'a*', '[a](', '&', '<!--', '<a ']) await why('x' + one.repeat(200_000 / one.length), 'a.md');
  for (const one of ['<', '&', '<!--', '<a ']) await why('x' + one.repeat(200_000 / one.length), 'a.html');
  expect(performance.now() - start).toBeLessThan(20_000);
}, 40_000);
