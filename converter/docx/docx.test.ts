// The logic with no page: what is read, what is lost, and what stands in each new file. The PDF is made with a pen that measures and draws nothing; the page is tested in docx.page.mjs.
// @ts-nocheck: this repo has no types of Node, and the samples are read with it
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import { beforeAll, expect, test } from 'vitest';
import { everything, inlines, letters, missing, wordsOf } from '../../kit/doc.ts';
import { foreign, writePdf, type Engine, type Pen } from '../../kit/pdf-write.ts';
import { parse } from '../../kit/xml.ts';
import { unzip } from '../../kit/zip.ts';
import { docx, p, picture, png, t } from './samples/make.mjs';
import { plainJpeg, sizeOf } from '../../kit/doc-picture.ts';
import { NoDocx, readDocx, type LookAt, type Read } from './read.ts';
import { about, type Goal } from './words.ts';
import { epub, html, markdown, markdownFile, markdownHolds, picturesIn, plain } from '../../kit/doc-write.ts';

const NAMES = ['headings', 'lists', 'table', 'pictures', 'links', 'letter', 'letter-office', 'letters', 'back', 'hidden'], own = (name: string) => new Uint8Array(readFileSync(new URL(name, import.meta.url)));
let mammoth: any, engine: Engine, all: Record<string, Read>;
const look: LookAt = async data => { const size = sizeOf(data), jpeg = data[0] === 0xff; return data[0] === 1 ? { not: 'EMF' } : size && data.length > 60 ? { data: new Blob([data]), type: jpeg ? 'image/jpeg' : 'image/png', ...size } : { not: 'broken' }; };
const read = (bytes: Uint8Array) => readDocx(new Blob([bytes as Uint8Array<ArrayBuffer>]), mammoth, look);
const why = (bytes: Uint8Array) => read(bytes).then(() => 'read', e => e instanceof NoDocx ? e.why : String(e));
const pen: Pen = { wide: text => [...text].length * 600, has: () => true, draw: async () => `data:image/png;base64,${png(2, 2, [0, 0, 0]).toString('base64')}` };
beforeAll(async () => {
  // both engines are made for a browser: they put themselves on `self`
  Object.assign(globalThis, { self: globalThis });
  for (const at of ['./mammoth/mammoth.browser.min.js', '../../kit/pdfmake/pdfmake.min.js']) runInThisContext(new TextDecoder().decode(own(at)));
  mammoth = (globalThis as any).mammoth;
  const face = (n: string) => own(`../../kit/pdfmake/LiberationSans-${n}.ttf`);
  engine = { pdfmake: (globalThis as any).pdfMake, faces: { normal: face('Regular'), bold: face('Bold'), italics: face('Italic'), bolditalics: face('BoldItalic') } };
  all = Object.fromEntries(await Promise.all(NAMES.map(async n => [n, await read(own(`samples/${n}.docx`))])));
});
const said = (name: string, to: Goal) => about(all[name]!.facts, to).lost.join(' | ');
/** The words of a page of HTML, by a reader that is not the writer. */
const wordsIn = (page: string) => page.replace(/^[^]*<body>/, '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('headings, looks, a quote and signs', async () => {
  const { doc } = all.headings!;
  expect(doc.title).toBe('The house');
  expect(doc.blocks.filter(b => b.is === 'heading').map(b => [b.level, wordsOf(b.text)])).toEqual([[1, 'The house by the river'], [1, 'Where it stands'], [2, 'The garden'], [3, 'The wall'], [1, 'What it costs']]);
  expect(await (await html(doc, 'a')).text()).toContain('The river is <strong>wide</strong> and <em>slow</em>. <s>It was deeper.</s> H<sub>2</sub>O, 40 m<sup>2</sup>');
  expect(markdown(doc)).toContain('The river is **wide** and *slow*. ~~It was deeper.~~ H<sub>2</sub>O');
  expect(markdown(doc)).toContain('Nothing \\& everything: 3 \\< 5, \\*not\\* \\_this\\_ \\[way\\] \\| \\`so\\` \\#1.');
  expect(markdown(doc)).toContain('> Stone upon stone.');
});
test('lists in lists, as deep as Word goes', () => {
  expect(markdown(all.lists!.doc)).toContain('- Bread\n\n  - White\n\n    - With seeds\n  - Rye\n- Milk\n\nThen do this:\n\n1. Open the door\n\n   1. Take the key\n   2. Turn it twice\n2. Go in');
  expect(plain(all.lists!.doc)).toContain('- Bread\n  - White\n    - With seeds\n  - Rye\n- Milk');
  for (const n of [4, 5, 6, 7, 8, 9]) expect(plain(all.lists!.doc)).toContain(`${'   '.repeat(n - 3)}1. Step ${n} deep`);
});
test('a table with joined cells, one in another, and one with 24 columns', () => {
  const { doc, facts } = all.table!, tables = doc.blocks.filter(b => b.is === 'table');
  expect(tables[0]!.rows.map(r => r.map(c => [c.cols, c.rows]))).toEqual([[[2, 1], [1, 1], [1, 1]], [[1, 2], [1, 1], [1, 1], [1, 1]], [[1, 1], [1, 1], [1, 1]], [[4, 1]]]);
  expect([facts.joined, facts.tables]).toEqual([true, 4]);
  expect(markdown(doc)).toContain('| Monday | Morning | Blue | 9 to 12 |\n|  | Evening | Green<br>and the hall | 18 to 20 |');
  expect(said('table', 'text/markdown')).toContain('Joined cells'); expect(said('table', 'text/html')).not.toContain('Joined');
});
test('links, notes and a place in the file', async () => {
  const { doc } = all.links!, page = await (await html(doc, 'a')).text();
  expect(page).toContain('<a href="https://example.org/river?a=1&amp;b=2" rel="noopener noreferrer">the page of the river</a>');
  expect(page).toContain('<a href="#at-end">the end</a>'); expect(page).toContain('<span id="at-end"></span>');
  expect(markdown(doc)).toContain('fell in 1755[^1] and the second one still stands[^2].'); expect(markdown(doc)).toContain('[^1]: So says [the old book](<https://example.org/book>), page 12.');
  expect(plain(doc)).toContain('Read the page of the river (https://example.org/river?a=1&b=2), write to the office (mailto:office@example.org)'); expect(plain(doc)).toContain('[2] Seen on a walk.');
});
test('the header and the footer come in one time, with their picture and their link, also in a letter that LibreOffice wrote', () => {
  for (const name of ['letter', 'letter-office']) {
    const { doc, facts } = all[name]!, words = plain(doc);
    for (const part of ['House by the river', 'Water Street 3, Lisbon', 'letter 12', 'Dear neighbours,', 'The office', 'Account 0001', 'house.example']) expect(words.split(part).length, `${name}: ${part}`).toBeGreaterThan(1);
    expect(words.split('letter 12').length, 'the same header of the left and the right pages stands once').toBe(2);
    expect(words.indexOf('Water Street')).toBeLessThan(words.indexOf('Dear')); expect(words.indexOf('Account')).toBeGreaterThan(words.indexOf('The office'));
    expect([facts.edge, facts.pictures, facts.letters], name).toEqual([true, 1, 0]);
    expect(said(name, 'application/pdf')).toContain('The header and the footer of each page: they stand one time');
  }
});
test('pictures keep their place, their size and their words; the same one is held one time', async () => {
  const { doc, facts } = all.pictures!;
  expect([facts.pictures, doc.pictures.length]).toEqual([5, 3]);
  expect([...inlines(doc.blocks)].filter(i => i.is === 'picture').map(i => [i.at, i.alt])).toEqual([[0, 'A sun at the left'], [1, 'The sea'], [0, ''], [2, 'A photo'], [1, 'In a cell']]);
  expect(await (await html(doc, 'a')).text()).toContain('alt="A sun at the left" width="192" height="96"/>');
  const file = await markdownFile(doc, 'a');
  expect([...unzip(new Uint8Array(await file.arrayBuffer())).keys()]).toEqual(['a.md', 'pictures/1.png', 'pictures/2.png', 'pictures/3.jpg']);
  expect((await markdownHolds(file)).pictures).toBe(5);
  expect(plain(doc)).toContain('[Picture: The sea]'); expect(said('pictures', 'text/plain')).toContain('The 5 pictures');
});
test('what stands beside the text comes in, and what does not is said', async () => {
  const { doc, facts } = all.hidden!, words = plain(doc);
  for (const part of ['Seen.', 'Put in.', '(a+b)/2', 'base (kana)', 'In a box.', 'Large letters', 'Press me']) expect(words).toContain(part);
  expect(words.split('In a box.').length, 'one time').toBe(2);
  for (const part of ['Not to be seen', 'Struck out']) expect(words).not.toContain(part);
  expect(facts).toMatchObject({ hidden: 1, struck: 1, comments: 1, charts: 1, formulas: 1, links: 1, away: 1, broken: 1, kinds: { EMF: 1 }, letters: 0 });
  for (const part of ['comment', 'struck out', 'hidden', 'chart', 'link', 'EMF', 'broken', 'not in the file']) expect(said('hidden', 'text/html')).toContain(part);
});
test('the file of a stranger: nothing in the page can start or load', async () => {
  const page = await (await html(all.hidden!.doc, '<b onload=x>')).text(), tags = [...page.matchAll(/<\w[^>]*>/g)].map(m => m[0]);
  expect(tags.filter(tag => /^<(script|iframe|object|embed|link|form|base|svg)|\son\w+=|javascript:/i.test(tag))).toEqual([]);
  expect(tags.filter(tag => /\ssrc="(?!data:image\/(png|jpeg);)/.test(tag))).toEqual([]);
  expect(page).toContain('&lt;script&gt;alert(1)&lt;/script&gt;'); expect(page).toContain("default-src 'none'"); expect(page).not.toContain('far.example');
  const pair = await read(await docx(p(`<w:hyperlink r:id="a">${t('x')}</w:hyperlink><w:hyperlink w:anchor="&quot;&gt;&lt;script&gt;">${t('y')}</w:hyperlink>`), { rels: { a: ['hyperlink', ' java\tscript:alert(1)', true] } }));
  expect(await (await html(pair.doc, 'a')).text()).not.toMatch(/script[:>]/);
});
test('each of the files: no letter and no picture is lost in any of the five', async () => {
  for (const name of NAMES) {
    const { doc, facts } = all[name]!, must = letters(wordsOf(everything(doc))), many = picturesIn(doc);
    expect(facts.letters, `${name}: read`).toBe(0);
    const page = await (await html(doc, name)).text(), book = unzip(new Uint8Array(await (await epub(doc, name)).arrayBuffer())), text = new TextDecoder().decode(book.get('book/text.xhtml'));
    expect([...book.keys()][0]).toBe('mimetype');
    for (const file of ['book/book.opf', 'book/nav.xhtml']) parse(new TextDecoder().decode(book.get(file)).replace('<!DOCTYPE html>', ''));
    parse(text.replace('<!DOCTYPE html>', '')); parse(page.replace('<!doctype html>', '').replace(/<meta[^>]*>/g, ''));
    for (const [what, words] of [['html', wordsIn(page)], ['epub', wordsIn(text)], ['md', markdown(doc)], ['txt', plain(doc)]] as const) expect(missing(must, letters(words)), `${name}: ${what}`).toBe(0);
    for (const one of [page, text]) expect(one.match(/<img /g)?.length ?? 0, name).toBe(many);
  }
});
test('the PDF: every file is written, and what the typeface does not have is drawn', async () => {
  const face = engine.faces.normal;
  expect(foreign(all.headings!.doc, face)).toEqual([]);
  expect(foreign(all.letters!.doc, face)).toEqual(expect.arrayContaining(['春', '漢', '😀', 'ह', 'ภ', '한'])); expect(foreign(all.letters!.doc, face)).not.toContain('Ł');
  for (const name of NAMES) {
    const { doc } = all[name]!, { bytes, pictures } = await writePdf(doc, engine, pen);
    expect(new TextDecoder('latin1').decode(bytes.subarray(0, 5)), name).toBe('%PDF-');
    if (foreign(doc, face).length) expect(pictures, name).toBeGreaterThan(picturesIn(doc)); else expect(pictures, name).toBe(picturesIn(doc));
  }
}, 30_000);
test('a file that does not go: each has its own reason', async () => {
  const good: Buffer = await docx(p('Hello')), bytes = (s: string) => new Uint8Array(Buffer.from(s, 'latin1')), locked = Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(500), Buffer.from('EncryptedPackage', 'utf16le')]);
  expect(await why(new Uint8Array())).toBe('empty'); expect(await why(bytes('Dear all'))).toBe('none'); expect(await why(bytes('PK\x03\x04 cut'))).toBe('broken');
  expect(await why(good.subarray(0, good.length - 300))).toBe('broken'); expect(await why(locked)).toBe('locked'); expect(await why(locked.subarray(0, 400))).toBe('old');
  expect(await why(await docx(''))).toBe('empty'); expect(await why(await docx('<w:p>'))).toBe('broken');
  const other = Buffer.from(good.toString('latin1').replaceAll('word/', 'pptx/'), 'latin1');
  expect(await why(other)).toBe('other');
});
test('words that grow without end, and a file that is very deep', async () => {
  const bomb: Buffer = await docx(p('A'), { parts: { 'footnotes.xml': '<!DOCTYPE x [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;">]><w:footnotes NS>&b;</w:footnotes>' } });
  expect(await why(bomb)).toBe('broken');
  expect(await why(await docx('<w:ins>'.repeat(5000) + '</w:ins>'.repeat(5000)))).toBe('broken');
});
test('a photo goes in without its date and its place, and one that is turned by a mark is drawn anew', () => {
  const turned = own('../pictures/samples/photo.jpg'), v = new DataView(turned.buffer), exif = Buffer.from(turned).indexOf('Exif');
  expect(plainJpeg(turned as Uint8Array<ArrayBuffer>)).toBeNull();
  const low = turned[exif + 6] === 0x49, list = exif + 6 + v.getUint32(exif + 10, low);
  for (let i = 0; i < v.getUint16(list, low); i++) if (v.getUint16(list + 2 + i * 12, low) === 0x112) v.setUint16(list + 10 + i * 12, 1, low);
  const made = plainJpeg(turned as Uint8Array<ArrayBuffer>)!;
  expect(Buffer.from(made).includes('Exif')).toBe(false); expect(sizeOf(made)).toEqual(sizeOf(turned));
});

// ---- what the review of HK-13 found
const textOf = async (body: string, more = {}) => { const r = await read(await docx(body, more)); return { ...r, txt: plain(r.doc).trim(), md: markdown(r.doc).trim(), lost: about(r.facts, 'text/html').lost.join(' | ') }; };
const math = (inside: string) => p(`<m:oMath>${inside}</m:oMath>`), m = (text: string) => `<m:r><m:t>${text}</m:t></m:r>`;
test('signs of Wingdings and Symbol become letters, and one that nobody knows is said', async () => {
  const one = await textOf(p(`${t('A')}<w:r><w:sym w:font="Foo" w:char="F061"/><w:sym w:font="Arial" w:char="20AC"/></w:r>${t('100')}`));
  expect(one.txt).toMatch(/A.*€100/u); if (!/A\S€/u.test(one.txt)) expect(one.lost).toContain('1 sign');
  const two = await textOf(p(`${t('Go ')}${t('\uf0e0', '<w:rFonts w:ascii="Wingdings"/>')}${t('J', '<w:rFonts w:ascii="Wingdings"/>')}${t(' there \uf8f0')}`));
  expect(two.txt).toMatch(/^Go [^\p{Co}J\s]{1,2}[^\p{Co}J\s]? there/u); expect(two.lost).toContain('1 sign'); expect(two.txt).not.toMatch(/\p{Co}/u);
});
test('a picture that stands as ink, as the fill of a shape or in the old form comes in; a drawn shape is said', async () => {
  const more = { rels: { a: ['image', 'media/a.png'] }, parts: { 'media/a.png': png(20, 10, [1, 2, 3]) } }, shape = (inside: string) => `<w:drawing><wp:inline><wp:extent cx="1270000" cy="1"/><a:graphic><a:graphicData uri="x">${inside}</a:graphicData></a:graphic></wp:inline></w:drawing>`;
  const both = (choice: string, fallback: string) => p(`<w:r><mc:AlternateContent><mc:Choice Requires="x">${choice}</mc:Choice><mc:Fallback>${fallback}</mc:Fallback></mc:AlternateContent></w:r>`), own = picture('a').replace(/^<w:r>|<\/w:r>$/g, '');
  for (const body of [both(shape('<wps:ink/>'), own), p(`<w:r>${shape('<wps:wsp><wps:spPr><a:blipFill><a:blip r:embed="a"/></a:blipFill></wps:spPr></wps:wsp>')}</w:r>`), p('<w:r><w:pict><v:rect><v:fill r:id="a"/></v:rect></w:pict></w:r>')]) { const { facts, lost } = await textOf(p('x') + body, more); expect(facts.pictures).toBe(1); expect(lost).not.toContain('shape'); }
  expect((await textOf(p('x') + both(shape('<wps:wsp/>'), '<w:pict><v:line/></w:pict>'))).lost).toContain('1 drawn shape');
});
test('Markdown: no text becomes a picture, a list or a loose star', async () => {
  const far = await textOf(p(`${t('See this!')}<w:hyperlink r:id="a">${t('photo')}</w:hyperlink>`), { rels: { a: ['hyperlink', 'https://evil.example/track.png', true] } });
  expect(far.md).toBe('See this\\![photo](<https://evil.example/track.png>)');
  expect((await textOf(p('<w:r><w:t>Total</w:t><w:br/><w:t>---</w:t><w:br/><w:t>- item</w:t></w:r>'))).md).toBe('Total\\\n\\---\\\n\\- item');
  expect((await textOf(p(`${t('Name:', '<w:b/>')}${t('John')}`))).md).toBe('<strong>Name:</strong>John');
});
test('words do not grow together, and a drop-down gives its answer', async () => {
  expect((await textOf(p('<w:r><w:t>Left</w:t><w:ptab/><w:t>Mid</w:t><w:cr/><w:t>cr</w:t><w:br w:type="column"/><w:t>next</w:t></w:r><w:r><w:br w:type="page"/></w:r>'))).txt).toBe('Left\tMid\ncr\nnext');
  expect((await textOf(p(`${t('Agreed: ')}<w:r><w:fldChar w:fldCharType="begin"><w:ffData><w:ddList><w:result w:val="1"/><w:listEntry w:val="No"/><w:listEntry w:val="Yes"/></w:ddList></w:ffData></w:fldChar></w:r><w:r><w:instrText> FORMDROPDOWN </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`))).txt).toBe('Agreed: Yes');
});
test('numbers that go on after a break, or stand on a heading, are said', async () => {
  const n = (text: string, id = 2, style = '') => p(text, style, `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`);
  expect((await textOf(n('A') + n('B') + p('between') + n('C'))).lost).toContain('numbers of lists'); expect((await textOf(n('A', 2, 'Heading1'))).lost).toContain('numbers of lists');
  expect((await textOf(n('A') + n('B') + p('between') + n('C', 1) + p('x') + n('D', 1))).lost).not.toContain('numbers of lists');
});
test('a formula keeps its meaning in one line', async () => {
  const part = (name: string, inside: string) => `<m:${name}>${inside}</m:${name}>`;
  for (const [inside, is] of [
    [`<m:nary>${part('sub', m('0'))}${part('sup', m('1'))}${part('e', m('2x'))}</m:nary>`, '∫_0^1 2x'], [`<m:nary><m:naryPr><m:chr m:val="∑"/></m:naryPr>${part('sub', m('i=1'))}${part('sup', m('10'))}${part('e', m('5'))}</m:nary>`, '∑_(i=1)^(10) 5'],
    [`<m:d><m:dPr><m:begChr m:val="|"/><m:endChr m:val="|"/></m:dPr>${part('e', m('x'))}</m:d>`, '|x|'], [`<m:acc><m:accPr><m:chr m:val="\u20d7"/></m:accPr>${part('e', m('v'))}</m:acc>`, 'v\u20d7'], [`<m:limLow>${part('e', m('lim'))}${part('lim', m('n→0'))}</m:limLow>`, 'lim_(n→0)'],
  ]) { const { txt, facts } = await textOf(math(inside!)); expect(txt).toBe(is); expect(facts.letters).toBe(0); }
});
test('what a style hides stays hidden, and a link of a field that is no address is said', async () => {
  const styles = '<w:styles NS><w:style w:type="character" w:styleId="H"><w:name w:val="H"/><w:rPr><w:vanish/></w:rPr></w:style><w:style w:type="character" w:styleId="I"><w:name w:val="I"/><w:basedOn w:val="H"/></w:style></w:styles>';
  const { txt, lost } = await textOf(p(`${t('Seen')}${t('secret', '<w:rStyle w:val="I"/>')}${t('shown', '<w:rStyle w:val="H"/><w:vanish w:val="0"/>')}`), { parts: { 'styles.xml': styles } });
  expect(txt).toBe('Seenshown'); expect(lost).toContain('1 piece of hidden text');
  const field = await textOf(p(`<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> HYPERLINK "file:///c:/a" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${t('here')}<w:r><w:fldChar w:fldCharType="end"/></w:r>`));
  expect(field.txt).toBe('here'); expect(field.lost).toContain('1 link');
});
test('a note that is used two times and a heading in a cell: each id stands once in the book', async () => {
  const note = '<w:r><w:footnoteReference w:id="2"/></w:r>', { doc } = await textOf(`<w:tbl><w:tr><w:tc>${p('first')}${p('In a cell', 'Heading1')}</w:tc></w:tr></w:tbl>${p('After', 'Heading1')}${p(`${t('a')}${note}${note}`)}`, { parts: { 'footnotes.xml': `<w:footnotes NS><w:footnote w:id="2">${p('n')}</w:footnote></w:footnotes>` } });
  const book = new TextDecoder().decode(unzip(new Uint8Array(await (await epub(doc, 'a')).arrayBuffer())).get('book/text.xhtml')), ids = [...book.matchAll(/ id="([^"]+)"/g)].map(x => x[1]);
  expect(new Set(ids).size).toBe(ids.length); expect(book).toContain('<h1 id="head-1" dir="auto">After');
});
test('a long name and a long text do not hold the page', async () => {
  const at = performance.now();
  expect(await why(await docx(`<w:p ${'a'.repeat(3_000_000)}><w:r><w:t>x</w:t></w:r></w:p>`))).toBe('read');
  expect(await why(await docx(p('a'.repeat(40 * 2 ** 20))))).toBe('large');
  expect(performance.now() - at).toBeLessThan(8000);
}, 20_000);
test('signs by a style, equal signs, lines of equations, a break before a heading, a list in a list', async () => {
  const styles = '<w:styles NS><w:style w:type="character" w:styleId="W"><w:name w:val="W"/><w:rPr><w:rFonts w:ascii="Wingdings"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style></w:styles>';
  const run = (looks: string) => textOf(p(`${t('a')}${t('J', looks)}`), { parts: { 'styles.xml': styles } });
  expect((await run('<w:rStyle w:val="W"/>')).txt).toBe((await run('<w:rFonts w:ascii="Wingdings"/>')).txt); expect((await run('<w:rStyle w:val="W"/>')).txt).not.toContain('J');
  const same = await textOf(p(t('x \uf04a \uf04a \uf04a'))); expect(same.txt).toMatch(/^x\s*$/); expect(same.lost).toContain('3 signs');
  expect((await textOf(math(`<m:eqArr><m:e>${m('x=1')}</m:e><m:e>${m('2y=3')}</m:e></m:eqArr>`))).txt).toBe('x=1; 2y=3');
  expect((await textOf(p('<w:bookmarkStart w:id="1" w:name="b"/><w:r><w:br w:type="page"/><w:t>Title</w:t></w:r>', 'Heading1'))).md).toBe('# Title');
  const n = (text: string, id: number, step: number) => p(text, '', `<w:numPr><w:ilvl w:val="${step}"/><w:numId w:val="${id}"/></w:numPr>`);
  expect((await textOf(n('A', 2, 0) + n('point', 1, 1) + n('B', 2, 0))).lost).not.toContain('numbers of lists');
});

// ---- what the second review found
const REF = (kind: string, type: string, id: string) => `<w:${kind}Reference w:type="${type}" r:id="${id}"/>`;
const HEADS = { rels: Object.fromEntries(['d', 'f', 'e'].map(id => [id, ['header', `header-${id}.xml`]])), parts: Object.fromEntries([['d', 'Usual head'], ['f', 'Old first head'], ['e', 'Old even head']].map(([id, text]) => [`header-${id}.xml`, `<w:hdr NS>${p(text!)}</w:hdr>`])) };
const refs = REF('header', 'default', 'd') + REF('header', 'first', 'f') + REF('header', 'even', 'e');
const settings = (inside: string) => ({ rels: { ...HEADS.rels, s: ['settings', 'settings.xml'] }, parts: { ...HEADS.parts, 'settings.xml': `<w:settings NS>${inside}</w:settings>` } });
test('a header that Word does not show stays out, and it is said', async () => {
  const none = await textOf(p('Body'), { ...HEADS, end: refs });
  expect(none.txt).toContain('Usual head'); expect(none.txt).not.toMatch(/Old/); expect(none.lost).toContain('Word does not show');
  const first = await textOf(p('Body'), { ...HEADS, end: `${refs}<w:titlePg/>` });
  expect(first.txt).toContain('Old first head'); expect(first.txt).not.toContain('Old even head');
  const off = await textOf(p('Body'), { ...settings('<w:evenAndOddHeaders w:val="0"/>'), end: refs });
  expect(off.txt).not.toContain('Old even head');
  const both = await textOf(p('Body'), { ...settings('<w:evenAndOddHeaders/>'), end: `${refs}<w:titlePg/>` });
  expect(both.txt).toContain('Old first head'); expect(both.txt).toContain('Old even head'); expect(both.lost).not.toContain('Word does not show');
});
test('a section with no header of its own takes that of the section before it', async () => {
  const body = p('One', '', `<w:sectPr>${refs}</w:sectPr>`) + p('Two'), { txt, lost } = await textOf(body, { ...HEADS, end: '<w:titlePg/>' });
  expect(txt).toContain('Old first head'); expect(txt).not.toContain('Old even head'); expect(lost).toContain('Word does not show');
});
const cellOf = (text: string) => `<w:tc>${p(text)}</w:tc>`, rowOf = (texts: string[], more = '') => `<w:tr>${more && `<w:trPr>${more}</w:trPr>`}${texts.map(cellOf).join('')}</w:tr>`;
test('a table row that starts or ends some columns in keeps its place', async () => {
  const { doc } = await textOf(`<w:tbl>${rowOf(['Item', 'Paid', 'Owed'])}${rowOf(['50 EUR', '70 EUR'], '<w:gridBefore w:val="1"/>')}${rowOf(['Sum'], '<w:gridAfter w:val="2"/>')}</w:tbl>`);
  const table = doc.blocks.find(b => b.is === 'table')!;
  expect(table.rows.map(r => r.map(c => [c.blocks.map(b => b.is === 'text' ? wordsOf(b.text) : '').join(''), c.cols]))).toEqual([[['Item', 1], ['Paid', 1], ['Owed', 1]], [['', 1], ['50 EUR', 1], ['70 EUR', 1]], [['Sum', 1], ['', 2]]]);
});
const LIST = (levels: [string, string][]) => ({ parts: { 'numbering.xml': `<w:numbering NS>${levels.map(([fmt, text], n) => `<w:abstractNum w:abstractNumId="${n}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/></w:lvl></w:abstractNum><w:num w:numId="${n + 1}"><w:abstractNumId w:val="${n}"/></w:num>`).join('')}</w:numbering>` } });
const item = (text: string, id: number) => p(text, '', `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`);
test('the words of the labels of a list do not go away with no word', async () => {
  const article = await textOf(item('Rent', 1), LIST([['decimal', 'Article %1.']]));
  expect(article.lost).toContain('labels of lists');
  const whereas = await textOf(item('the rent is due', 1), LIST([['none', 'Whereas']]));
  expect(whereas.txt).toBe('Whereas the rent is due'); expect(whereas.lost).not.toContain('labels of lists');
  // a list that no paragraph uses, and the letter o as a point, say nothing
  expect((await textOf(item('A', 1), LIST([['bullet', 'o'], ['decimal', 'Article %1.']]))).lost).not.toContain('labels of lists');
});
test('a table from right to left says that its columns are turned', async () => {
  const table = (mark: string) => textOf(`<w:tbl><w:tblPr>${mark}</w:tblPr>${rowOf(['a', 'b'])}</w:tbl>`);
  expect((await table('<w:bidiVisual/>')).lost).toContain('from right to left');
  for (const mark of ['', '<w:bidiVisual w:val="0"/>']) expect((await table(mark)).lost).not.toContain('from right to left');
});
