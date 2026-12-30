// The logic with no page: how a book is read, what is lost, and what stands in each new file. The samples are real books (samples/README.md);
// the traps are small books made here, byte by byte. The page is tested in books.page.mjs.
// @ts-nocheck: this repo has no types of Node, and the samples are read with it
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { everything, letters, missing, wordsOf } from '../../kit/doc.ts';
import { sizeOf } from '../../kit/doc-picture.ts';
import { html, markdown, plain } from '../../kit/doc-write.ts';
import { LIMITS, PDF_MOST, weight } from '../../kit/html-read.ts';
import { parse as parseXml } from '../../kit/xml.ts';
import { openZip } from '../../kit/zip-read.ts';
import { sumOf, zip } from '../../kit/zip.ts';
import { MOST, readBook, resolve, why, zipSource } from './book.ts';
import { epubOf, mobiSource, quietCss, xhtml } from './mobi.ts';
import * as reader from './reader/reader.js';
import { about, goals } from './words.ts';

const look = async data => { const size = sizeOf(data); return size && data.length > 30 ? { data: new Blob([data]), type: data[0] === 0xff ? 'image/jpeg' : 'image/png', ...size } : { not: 'broken' }; };
const sample = name => new Blob([readFileSync(new URL(`samples/${name}`, import.meta.url))]);
const utf8 = text => new TextEncoder().encode(text);
const fromEpub = async (file, limits) => readBook(await zipSource(file, limits), 'epub', reader, look);
const fromMobi = async file => readBook(await mobiSource(file, reader), 'mobi', reader, look);
const why_ = what => what.then(() => 'read', e => why(e) ?? String(e));
const lost = (r, to = 'text/html') => about(r.facts, to).lost.join(' | ');
const txt = r => plain(r.doc);
const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));

// ---- an EPUB made here
/** A step out of a folder, in the made books. */
const UP = '../';
const page = (body, head = '<title>t</title>') => `<?xml version="1.0" encoding="utf-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head>${head}</head><body>${body}</body></html>`;
const CONTAINER = (...at) => `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles>${at.map(p => `<rootfile full-path="${p}" media-type="application/oebps-package+xml"/>`).join('')}</rootfiles></container>`;
const TYPES = { xhtml: 'application/xhtml+xml', html: 'application/xhtml+xml', ncx: 'application/x-dtbncx+xml', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', otf: 'font/otf', smil: 'application/smil+xml' };
/** `files`: name under OEBPS/ -> content. `spine`: names, each with a mark "|no" for linear="no". */
async function epub(files, { spine = Object.keys(files).filter(n => /x?html$/.test(n)), meta = '', props = {}, more = {}, toc = '', title = 'A made book' } = {}) {
  const names = Object.keys(files), id = n => `i${names.indexOf(n)}`;
  const opf = `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${title}</dc:title>${meta}</metadata><manifest>${names.map(n => `<item id="${id(n)}" href="${n.split('/').map(encodeURIComponent).join('/')}" media-type="${TYPES[n.split('.').pop()]}"${props[n] ? ` properties="${props[n]}"` : ''}/>`).join('')}</manifest><spine${toc ? ` toc="${id(toc)}"` : ''}>${spine.map(s => { const [n, no] = s.split('|'); return `<itemref idref="${names.includes(n) ? id(n) : n}"${no ? ' linear="no"' : ''}/>`; }).join('')}</spine></package>`;
  const all = { mimetype: 'application/epub+zip', 'META-INF/container.xml': CONTAINER('OEBPS/book.opf'), 'OEBPS/book.opf': opf, ...Object.fromEntries(names.map(n => [`OEBPS/${n}`, files[n]])), ...more };
  return zip(Object.entries(all).filter(([, v]) => v !== null).map(([name, v]) => ({ name, data: new Blob([v]) })));
}

// ---- a MOBI made here
function palm(data) {
  const out = [];
  for (let i = 0; i < data.length;) {
    const c = data[i];
    if (c === 0x20 && data[i + 1] >= 0x40 && data[i + 1] < 0x80) { out.push(data[i + 1] ^ 0x80); i += 2; continue; }
    if (c === 0 || c >= 9 && c < 0x80) { out.push(c); i++; continue; }
    const run = data.subarray(i, i + 8);
    out.push(run.length, ...run); i += run.length;
  }
  return Uint8Array.from(out);
}
const u32 = (...n) => { const v = new DataView(new ArrayBuffer(n.length * 4)); n.forEach((x, i) => v.setUint32(i * 4, x)); return new Uint8Array(v.buffer); };
const join = (...parts) => new Uint8Array(parts.flatMap(p => [...p]));
/** The code of HUFF that hikite's test writes: each byte b is the code 255 - b, of 8 bits. `phrases`: what each of the 256 codes stands for. */
function huff(phrases = Array.from({ length: 256 }, (_, i) => ({ bytes: [i], done: true }))) {
  const table = join(utf8('HUFF'), u32(24, 24, 24 + 1024, 0, 0), u32(...Array(256).fill(0x80 + 8 + 255 * 256)), u32(...Array(64).fill(0)));
  let at = 512;
  const places = [], entries = phrases.map(({ bytes, done }) => { places.push(at >> 8, at & 255); const length = bytes.length | (done ? 0x8000 : 0); at += 2 + bytes.length; return [length >> 8, length & 255, ...bytes]; });
  return [table, join(utf8('CDIC'), u32(16, phrases.length, 8), places, entries.flat())];
}
/** `text`: the bytes of the text. `packing`: 1 none, 2 PalmDOC, 17480 HUFF/CDIC. */
function mobi(text, { packing = 2, coding = 65001, encryption = 0, images = [], records = null, hr = null } = {}) {
  const pieces = [];
  for (let i = 0; i < text.length; i += 4096) pieces.push(text.subarray(i, i + 4096));
  const body = records ?? pieces.map(p => packing === 2 ? palm(p) : packing === 17480 ? Uint8Array.from(p, b => 255 - b) : p);
  const extra = packing === 17480 ? hr ?? huff() : [], name = utf8('A made MOBI');
  const head = new Uint8Array(248 + name.length), v = new DataView(head.buffer);
  v.setUint16(0, packing); v.setUint32(4, text.length); v.setUint16(8, body.length); v.setUint16(10, 4096); v.setUint16(12, encryption);
  head.set(utf8('MOBI'), 16); v.setUint32(20, 232); v.setUint32(28, coding); v.setUint32(36, 6);
  v.setUint32(84, 248); v.setUint32(88, name.length); head.set(name, 248);
  v.setUint32(108, 1 + body.length + extra.length); v.setUint32(112, 1 + body.length); v.setUint32(116, extra.length); v.setUint32(244, 0xffffffff);
  const all = [head, ...body, ...extra, ...images], top = new Uint8Array(78 + all.length * 8 + 2), t = new DataView(top.buffer);
  top.set(utf8('made'), 0); top.set(utf8('BOOKMOBI'), 60); t.setUint16(76, all.length);
  let at = top.length;
  all.forEach((r, i) => { t.setUint32(78 + i * 8, at); at += r.length; });
  return new Blob([top, ...all]);
}
const cp1252 = text => Uint8Array.from(text, c => ({ '€': 0x80, '“': 0x93, '”': 0x94 })[c] ?? c.charCodeAt(0));

// ---- the real books
const REAL = ['calibre.epub', 'pandoc.epub', 'calibre-old.mobi', 'calibre-both.mobi', 'calibre.azw3'];
const real = name => name.endsWith('epub') ? fromEpub(sample(name)) : fromMobi(sample(name));

test('books of two writers of EPUB, and MOBI 6, KF8 with MOBI 6 and AZW3 of calibre: the words in their order, pictures, table and links', async () => {
  for (const name of REAL) {
    const r = await real(name), out = txt(r);
    expect(r.doc.title, name).toBe('The lamp book');
    expect(out.indexOf('The keeper wrote one line each night.'), name).toBeGreaterThan(-1);
    expect(out.indexOf('Coração, naïve, façade, “quotes” and a dash — and the sum of 3 €.'), name).toBeGreaterThan(out.indexOf('The keeper wrote'));
    expect(out.indexOf('High water comes twice a day.'), name).toBeGreaterThan(out.indexOf('Coração'));
    expect(out.indexOf('The line was short.'), name).toBeGreaterThan(out.indexOf('High water'));
    expect([r.facts.pictures, r.facts.tables, r.facts.faulty, r.facts.unread, r.facts.away], name).toEqual([2, 1, 0, 0, 0]);
    // the footnote and the link to another chapter still lead somewhere
    expect(r.facts.inner, name).toBeGreaterThanOrEqual(3);
    expect(out, name).toContain('Monday\thigh');
    expect((await (await html(r.doc, 'a')).text()).match(/href="#at-/g).length, name).toBeGreaterThanOrEqual(3);
    expect(markdown(r.doc), name).toContain('| Monday | high |');
  }
});
test('MOBI to EPUB: a new book that opens as one, with good XML, the same words and pictures, and nothing that runs', async () => {
  for (const name of REAL.slice(2)) {
    const first = await real(name), made = await epubOf(sample(name), reader), all = await openZip(made);
    expect(all.names.slice(0, 2)).toEqual(['mimetype', 'META-INF/container.xml']);
    expect(new TextDecoder().decode((await all.read('mimetype'))!)).toBe('application/epub+zip');
    for (const n of all.names.filter(n => /\.(xhtml|opf|xml)$/.test(n))) parseXml(new TextDecoder().decode((await all.read(n))!).replace('<!DOCTYPE html>', ''));
    const again = await fromEpub(made);
    expect([missing(letters(wordsOf(everything(first.doc))), letters(wordsOf(everything(again.doc)))), again.facts.pictures, again.facts.inner], name).toEqual([0, 2, first.facts.inner]);
  }
});
test('what could run or call out is not in a page of the new EPUB', () => {
  const out = xhtml('<html><head><meta http-equiv="refresh" content="0;url=//x"><link rel="stylesheet" href="http://x/a.css"></head><body onload="a()"><script>b()</script><p style="background:url(http://x/b.png)" onclick="c()">A<mbp:x>B</mbp:x></p><img src="//x/c.png" srcset="d 2x"><a href="javascript:e()">C</a><a href="https://a.example/">D</a><iframe src="f"></iframe><svg><image xlink:href="g.png"/></svg>', reader);
  for (const bad of ['script', 'refresh', 'http://x', 'onload', 'onclick', '//x', 'srcset', 'javascript', 'iframe', 'mbp:']) expect(out).not.toContain(bad);
  for (const good of ['>AB</p>', 'href="https://a.example/"', 'xlink:href="g.png"']) expect(out).toContain(good);
  parseXml(out.replace('<!DOCTYPE html>', ''));
  expect(quietCss('@import url(//x/a.css);p{background:url( "https://x/b.png")}q{src:url(../f.otf)}')).toBe('p{background:none}q{src:url(../f.otf)}');
});

// ---- the traps of the format
test('the order is that of the spine, not of the names nor of the ZIP; what is not linear comes last', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<p>third</p>'), 'z.xhtml': page('<p>first</p>'), 'aside.xhtml': page('<p>last</p>'), 'm.xhtml': page('<p>second</p>') }, { spine: ['z.xhtml', 'aside.xhtml|no', 'm.xhtml', 'a.xhtml'] }));
  expect(txt(r)).toBe('first\n\nsecond\n\nthird\n\nlast\n');
});
test('paths stand beside the package, with %20 and other cases of letters, and never go out of the book', async () => {
  expect([resolve('a/b/c.opf', '../d.png'), resolve('c.opf', '../../../etc/passwd'), resolve('a/c.opf', '/x')]).toEqual(['a/d.png', 'etc/passwd', 'x']);
  const r = await fromEpub(await epub({ 'the chapter.xhtml': page(`<p>one <a href="Two.xhtml#here">two</a></p><img src="my%20pic.png" alt="p"/><img src="${UP}${UP}${UP}secret.png" alt="no"/>`), 'two.xhtml': page('<p id="here">there</p>'), 'My Pic.png': PNG }, { spine: ['the chapter.xhtml', 'two.xhtml'] }));
  expect([txt(r).includes('there'), r.facts.pictures, r.facts.inner, r.facts.away]).toEqual([true, 1, 1, 1]);
});
test('a list of chapters comes one time: the page of it once when it is in the spine, else it is named', async () => {
  const nav = page('<nav epub:type="toc"><ol><li><a href="c.xhtml">Chapter One</a></li></ol></nav>'), ncx = '<?xml version="1.0"?><!DOCTYPE ncx PUBLIC "-//NISO//DTD ncx 2005-1//EN" "http://x/ncx.dtd"><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap><navPoint><navLabel><text>Chapter One</text></navLabel><content src="c.xhtml"/></navPoint></navMap></ncx>';
  const chapter = page('<h1>Chapter One</h1>'), count = r => txt(r).split('Chapter One').length - 1;
  const three = await fromEpub(await epub({ 'c.xhtml': chapter, 'nav.xhtml': nav }, { spine: ['c.xhtml'], props: { 'nav.xhtml': 'nav' } }));
  const two = await fromEpub(await epub({ 'c.xhtml': chapter, 'toc.ncx': ncx }, { spine: ['c.xhtml'], toc: 'toc.ncx' }));
  const shown = await fromEpub(await epub({ 'c.xhtml': chapter, 'nav.xhtml': nav }, { spine: ['nav.xhtml', 'c.xhtml'], props: { 'nav.xhtml': 'nav' } }));
  expect([count(three), count(two), count(shown)]).toEqual([1, 1, 2]);
  expect([three, two, shown].map(r => /list of chapters/.test(lost(r)))).toEqual([true, true, false]);
});
test('footnotes and links between chapters lead where they led; a note that a reading app opens by itself stays', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<p>word<a epub:type="noteref" href="b.xhtml#n1">1</a> and <a href="b.xhtml">next</a> and <a href="gone.xhtml">gone</a></p>'), 'b.xhtml': page('<p>end</p><aside epub:type="footnote" id="n1" hidden="hidden"><p>the note <a href="a.xhtml">back</a></p></aside>') }));
  expect(txt(r)).toContain('the note back');
  expect([r.facts.inner, r.facts.hidden, r.facts.links]).toEqual([3, 0, 1]);
});
test('a cover in a drawing (SVG) is a picture; a cover that no page shows comes first; drawn words are named', async () => {
  const wrapper = page('<div><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1 1"><image width="1" height="1" xlink:href="c.png"/></svg></div><p>text</p>');
  const one = await fromEpub(await epub({ 'a.xhtml': wrapper, 'c.png': PNG }, { props: { 'c.png': 'cover-image' } }));
  expect([one.facts.pictures, one.facts.drawings]).toEqual([1, 0]);
  const two = await fromEpub(await epub({ 'a.xhtml': page('<p>text</p>'), 'c.png': PNG }, { meta: '<meta name="cover" content="i1"/>' }));
  expect([two.facts.pictures, two.doc.blocks[0].text.some(i => i.is === 'picture')]).toEqual([1, true]);
  const three = await fromEpub(await epub({ 'a.xhtml': page('<p>t</p><svg><image href="c.png"/><text>drawn</text></svg>'), 'c.png': PNG }));
  expect([three.facts.pictures, three.facts.drawings]).toEqual([1, 1]);
});
test('fixed pages, sound that reads along and ruby are named; right to left, tables and CDATA keep their words', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<p dir="rtl">שלום עולם</p><p><ruby>漢<rp>(</rp><rt>kan</rt><rp>)</rp>字<rt>ji</rt></ruby></p><table><tr><td><![CDATA[a < b]]></td></tr></table><math><mi>x</mi></math>'), 's.smil': '<smil/>' }, { meta: '<meta property="rendition:layout">pre-paginated</meta>' }));
  expect(txt(r)).toBe('שלום עולם\n\n漢(kan)字(ji)\n\na < b\n\nx\n');
  for (const part of ['fixed pages', 'ruby', 'reads the book along', 'formula']) expect(lost(r)).toContain(part);
});
test('a tag that XML closes by itself swallows nothing; a chapter with mistakes or with no file is counted', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<div/><a id="x"/><p>one<br/></p><mbp:pagebreak/><p>two</p><script src="a.js"/><p>three</p>', '<title/><style/>') }));
  expect([txt(r), r.facts.faulty, r.facts.scripts]).toEqual(['one\n\ntwo\n\nthree\n', 0, 1]);
  const bad = await fromEpub(await epub({ 'a.xhtml': page('<p>kept <b>bold</p><textarea><p>after</p>'), 'b.xhtml': null, 'c.xhtml': page('<p>fine</p>') }, { spine: ['a.xhtml', 'b.xhtml', 'nothing', 'c.xhtml'] }));
  expect(txt(bad)).toContain('fine');
  for (const word of ['kept', 'bold', 'after']) expect(txt(bad)).toContain(word);
  expect([bad.facts.faulty, bad.facts.unread]).toEqual([1, 2]);
});
test('a page in no order of the book and a second package in the file are named', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<p>in</p>'), 'out.xhtml': page('<p>out</p>') }, { spine: ['a.xhtml'], more: { 'META-INF/container.xml': CONTAINER('OEBPS/book.opf', 'OEBPS/two.opf'), 'OEBPS/two.opf': '<package/>' } }));
  expect([txt(r), r.facts.aside, r.facts.editions]).toEqual(['in\n', 1, 1]);
});

// ---- copy protection
const encrypted = (way, what = 'OEBPS/f.otf') => `<?xml version="1.0"?><encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:enc="http://www.w3.org/2001/04/xmlenc#"><enc:EncryptedData><enc:EncryptionMethod Algorithm="${way}"/><enc:CipherData><enc:CipherReference URI="${what}"/></enc:CipherData></enc:EncryptedData></encryption>`;
test('a mixed-up font is no copy protection; DRM is refused', async () => {
  const book = (more) => epub({ 'a.xhtml': page('<p>free</p>'), 'f.otf': 'x' }, { more });
  for (const way of ['http://www.idpf.org/2008/embedding', 'http://ns.adobe.com/pdf/enc#RC']) expect(txt(await fromEpub(await book({ 'META-INF/encryption.xml': encrypted(way) })))).toBe('free\n');
  for (const more of [{ 'META-INF/encryption.xml': encrypted('http://www.w3.org/2001/04/xmlenc#aes128-cbc', 'OEBPS/a.xhtml') }, { 'META-INF/encryption.xml': encrypted('http://www.idpf.org/2008/embedding', 'OEBPS/a.xhtml') }, { 'META-INF/encryption.xml': '<broken' }, { 'META-INF/sinf.xml': '<a/>' }]) expect(await why_(fromEpub(await book(more)))).toBe('drm');
  // a file of the ZIP that has a password
  const bytes = new Uint8Array(await (await book({})).arrayBuffer()), v = new DataView(bytes.buffer);
  for (let i = 0; i + 4 < bytes.length; i++) if (v.getUint32(i, true) === 0x02014b50) v.setUint16(i + 8, v.getUint16(i + 8, true) | 1, true);
  expect(await why_(fromEpub(new Blob([bytes])))).toBe('drm');
  expect(await why_(fromMobi(mobi(utf8('<p>x</p>'), { encryption: 2 })))).toBe('drm');
});

// ---- MOBI, byte by byte
const BOOK = c => `<html><head><guide></guide></head><body><h1>Coração “um” €</h1><p><a filepos=0000000000>back</a></p>${'<p>many words of the middle </p>'.repeat(300)}<mbp:pagebreak/><p>Second part <img recindex="00001"/></p></body></html>`;
test('MOBI: not packed, PalmDOC and HUFF/CDIC, windows-1252 and UTF-8, pictures by number, links by place and page breaks', async () => {
  for (const [packing, coding] of [[1, 65001], [2, 65001], [2, 1252], [17480, 65001], [17480, 1252]]) {
    const code = coding === 1252 ? cp1252 : utf8, plainText = BOOK(), place = code(plainText.slice(0, plainText.indexOf('<p>Second'))).length;
    const r = await fromMobi(mobi(code(plainText.replace('0000000000', String(place).padStart(10, '0'))), { packing, coding, images: [PNG] })), out = txt(r);
    expect(out, `${packing} ${coding}`).toContain('Coração “um” €');
    expect(out.match(/many words of the middle/g).length).toBe(300);
    expect([out.includes('Second part'), r.facts.pictures, r.facts.inner]).toEqual([true, 1, 1]);
  }
  // hundreds of page breaks make no tags inside one another
  const many = await fromMobi(mobi(utf8(`<body>${'<p>p</p><mbp:pagebreak/>'.repeat(300)}</body>`)));
  expect(txt(many).match(/p/g).length).toBe(300);
});

test('a MOBI with a script and a picture of the web: the new EPUB has neither, and is whole', async () => {
  const file = mobi(utf8('<body><p>words<script>a()</script></p><img src="http://far.example/a.png" alt="far"/></body>')), r = await fromMobi(file);
  const made = await epubOf(file, reader), all = await openZip(made);
  for (const n of all.names) expect(new TextDecoder().decode((await all.read(n))!), n).not.toMatch(/far\.example|<script/);
  expect([missing(letters(wordsOf(everything(r.doc))), letters(wordsOf(everything((await fromEpub(made)).doc)))), r.facts.scripts, r.facts.away]).toEqual([0, 1, 1]);
  expect(about(r.facts, 'application/epub+zip').lost.join(' | ')).toMatch(/far|a\.png/);
});

// ---- files of strangers
test('a broken file, an empty one, one of another kind and one with no words', async () => {
  expect(await why_(fromEpub(new Blob([])))).toBe('broken');
  expect(await why_(fromEpub(new Blob(['PK\x03\x04 and no more'])))).toBe('broken');
  expect(await why_(fromEpub(await zip([{ name: 'a.txt', data: new Blob(['a']) }])))).toBe('other');
  expect(await why_(fromEpub(sample('calibre.epub').slice(0, 4000)))).toBe('broken');
  expect(await why_(fromMobi(sample('calibre.azw3').slice(0, 4000)))).toBe('broken');
  expect(await why_(fromMobi(new Blob([new Uint8Array(100)])))).toBe('other');
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page('<p></p>') })))).toBe('bare');
});
// a book at the limit of tags takes about a second to read, so each of these three is a test of its own
test('a chapter with more tags than another tool takes is read', async () => {
  // one chapter may have as many tags as a whole book: over that, the book has too many parts, and is not said to be too large
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page('<i>a</i>'.repeat(LIMITS.tags + 10_000)) })))).toBe('read');
});
test('one tag too many in one chapter: too many parts', async () => {
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page('<br/>'.repeat(MOST.tags + 1)) })))).toBe('parts');
});
test('too many tags in two chapters together: too many parts', async () => {
  const half = page('<br/>'.repeat(MOST.tags / 2) + 'x');
  expect(await why_(fromEpub(await epub({ 'a.xhtml': half, 'b.xhtml': half })))).toBe('parts');
});
test('a chapter that is too large, too many files, tags too deep in one another, and an XML that grows', async () => {
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page(`<p>${'x'.repeat(2 ** 20)}</p>`) }), { ...MOST, one: 2 ** 19 }))).toBe('large');
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page('<p>a</p>') }), { ...MOST, files: 3 }))).toBe('parts');
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page('<div>'.repeat(500) + 'x') })))).toBe('deep');
  // an XML with own words that grow without end
  expect(await why_(fromEpub(await epub({ 'a.xhtml': page('<p>a</p>') }, { more: { 'OEBPS/book.opf': '<!DOCTYPE p [<!ENTITY a "aaaa">]><package/>' } })))).toBe('broken');
});
test('a bomb: a ZIP that packs 70 MB into a few KB and says that it is huge', async () => {
  const big = new Uint8Array(70 * 2 ** 20).fill(32), packed = new Uint8Array(await new Response(new Blob([big]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  const own = new Uint8Array(await (await zip([{ name: 'OEBPS/a.opf', data: new Blob([packed]) }])).arrayBuffer()), v = new DataView(own.buffer), central = own.length - 22 - 46 - 11;
  v.setUint16(8, 8, true); v.setUint16(central + 10, 8, true); v.setUint32(central + 24, 0xffffffff, true);
  expect([own.length < 100_000, sumOf(packed) > 0, await why_(fromEpub(new Blob([own])))]).toEqual([true, true, 'large']);
});
test('a script goes, and a name that leads out of the book reads nothing there', async () => {
  const script = await fromEpub(await epub({ 'a.xhtml': page('<p onclick="a()">a</p><script>document.write("no")</script>') }));
  expect([txt(script), script.facts.scripts]).toEqual(['a\n', 2]);
  // names that lead out of the book: nothing is written to a disk, and such a file is read only as a file of the book
  const out = await fromEpub(await epub({ 'a.xhtml': page(`<p>in</p><img src="${UP}${UP}evil.png" alt="e"/>`) }, { more: { '../../evil.png': PNG, '../../../OEBPS/a.xhtml': page('<p>out</p>') } }));
  expect([txt(out), out.facts.pictures, out.facts.away]).toEqual(['in\n\n[Picture: e]\n', 0, 1]);
});
test('a small MOBI whose list of phrases grows without end is stopped', async () => {
  // each phrase is 200 times the next one: 200 to the power of 5 letters
  const phrases = Array.from({ length: 256 }, (_, i) => i < 250 || i === 255 ? { bytes: [97], done: true } : { bytes: Array(200).fill(255 - (i === 254 ? 0 : i + 1)), done: false });
  const file = mobi(utf8('x'), { packing: 17480, records: [Uint8Array.of(255 - 250)], hr: huff(phrases) });
  expect(file.size).toBeLessThan(5000);
  expect(await why_(fromMobi(file))).toBe('large');
});

test('the words of a long book are too many for a PDF, and each type that a book can become has its words', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page(`<p>${'word '.repeat(150_000)}</p>`), 'b.xhtml': page(`<p>${'word '.repeat(150_000)}</p>`) }));
  expect(weight(r.doc)).toBeGreaterThan(PDF_MOST);
  for (const from of ['epub', 'mobi']) for (const to of goals(from)) expect(about({ ...r.facts, from }, to).good.length).toBeGreaterThan(10);
}, 30_000);

// the rule behind "Lost": many small pieces, made by nesting tags at random with a fixed seed. Each word comes out, or "Lost" counts what held it.
const TAGS = ['p', 'div', 'span', 'b', 'i', 'a', 'ul', 'li', 'table', 'tr', 'td', 'h2', 'blockquote', 'pre', 'aside', 'section', 'ruby', 'rt', 'svg', 'math', 'noscript', 'template', 'dialog', 'video', 'object', 'iframe', 'select', 'textarea', 'canvas', 'title', 'head', 'body', 'caption', 'dt', 'dd', 'mbp:section'];
const HOLDS = new Set(['noscript', 'template', 'dialog', 'title', 'video', 'canvas', 'object', 'iframe', 'select', 'textarea', 'svg']);
test('each word of many small books comes out or is counted', async () => {
  let seed = 16, word = 0;
  const pick = all => all[(seed = (seed * 48271) % 2147483647) % all.length];
  const make = deep => Array.from({ length: pick([1, 1, 2, 3]) }, () => {
    if (deep > 4 || !pick([0, 1, 2])) return ` w${++word}q `;
    const tag = pick(TAGS), more = pick(['', '', '', '', '', '', '', ' hidden="hidden"', ' style="display:none"']);
    return pick([1, 1, 1, 1, 1, 1, 1, 0]) ? `<${tag}${more}>${make(deep + 1)}${pick([1, 1, 1, 0]) ? `</${tag}>` : ''}` : `<${tag}${more}/>`;
  }).join('');
  const failed = [];
  for (let n = 0; n < 1200; n++) {
    const source = make(0);
    const r = await fromEpub(await epub({ 'a.xhtml': page(`${source}<p>zz</p>`), 'b.xhtml': page('<p>yy</p>') })).catch(e => { if (why(e) === 'bare') return null; throw e; });
    if (!r) continue;
    const out = `${txt(r)} ${r.doc.title}`, counted = r.facts.hidden + r.facts.frames + r.facts.fields + r.facts.drawings + r.facts.scripts + r.facts.faulty;
    if (!out.includes('yy')) failed.push(`the next chapter is gone after ${JSON.stringify(source)}`);
    for (const [w] of source.matchAll(/w\d+q/g)) {
      if (out.includes(w)) continue;
      const before = source.slice(0, source.indexOf(w));
      const held = [...before.matchAll(/<([a-z0-9:]+)( hidden="hidden"| style="display:none")?>/g)].some(([, tag, more]) => more || HOLDS.has(tag));
      // a second <body> gives its marks to the first one, as in a browser: it can hide the whole page
      if (!held && !r.facts.faulty && !/<body (hidden|style)/.test(source) || !counted) failed.push(`${w} of ${JSON.stringify(source)}`);
    }
  }
  expect(failed.slice(0, 5)).toEqual([]);
}, 60_000);

// ---- after the blind review
/** Each way of CSS to ask for an address of the web that the review found, and some more of the kind. */
const CALLS = [
  String.raw`p{background:url(\68ttp://e.x/1)}`, String.raw`@\69mport "http://e.x/2";`, String.raw`p{background:u\72l(http://e.x/3)}`, 'p{background:image-set("http://e.x/4" 1x)}',
  String.raw`p{background:url(/\2f e.x/5)}`, String.raw`p{background:url(\\e.x/6)}`, String.raw`@font-face{font-family:a;src:url(\68ttp://e.x/7)}`, 'p{background:url(//images.e.x/8.png)}', 'p{background:url(https:images.e.x/9)}',
  'p{background:-webkit-image-set(url(a.png) 1x,"//e.x/10" 2x)}', 'p{background:url("http:\\\n//e.x/12")}', 'p{background:url(http://e.x/13', '<!--url(http://e.x/14)-->',
  'p{a:5url(/*)*/);background:url(http://e.x/15)}', '@import url(http://e.x/16) screen;', '@media screen{@import "http://e.x/17"}', 'p{background:url( /* */ "http://e.x/18")}', 'p{background:image("http://e.x/19")}', 'p{a:"b\n;background:url(http://e.x/20)}',
];
test('CSS is read as CSS: no way to write an address of the web stays, and what leads into the book does', () => {
  // a sign that the writer of XML drops must not hide the word from this reader
  for (const css of [...CALLS, 'p{background:u\x01rl(http://e.x/21)}', 'p{background:u\ufffel(x);b:u\ud800rl(http://e.x/22)}']) expect(quietCss(css), css).not.toContain('e.x');
  expect(quietCss('p{a:url("a.png"\n);b:url(\'b.png\'\n)}')).toBe('p{a:url("a.png"\n);b:url(\'b.png\'\n)}');
  expect(xhtml('<p><a href="java\ufffescript:a()">x</a></p>', reader)).not.toContain('script:');
  const kept = String.raw`/* url(http://e.x) */ p::after{content:"url(http://e.x)"} q{src:url(../f.otf)} r{a:url("my pic.png");b:url(#g);c:url(data:image/png;base64,AA==);d:\75rl(a\ b.png)}`;
  expect(quietCss(kept)).toBe(kept);
  // words of a custom property are no address until a set of pictures takes them: the set goes
  expect(quietCss('p{--a:"http://e.x/11";background:image-set(var(--a) 1x)}')).toBe('p{--a:"http://e.x/11";background:none}');
});
test('the new EPUB of a MOBI: a style keeps only what is in the book, in a page, a tag and a file, and "Lost" says it', async () => {
  const fake = { ...reader, openMobi: async () => ({ async *entries() {
    yield { path: 'OEBPS/a.css', data: utf8(String.raw`p{background:url(\68ttp://e.x/c)}q{a:url(a.png);b:url(gone.png)}@import "b.css";`) };
    yield { path: 'OEBPS/a.xhtml', data: utf8('<html><head><style>@import "http://e.x/t";</style></head><body><p style="background:url(\\68ttp://e.x/s)">w</p><svg><rect fill="url(\\68ttp://e.x/f)"/><image href="a.png"><set attributeName="href" to="http://e.x/a"/></image></svg><img src="\\\\e.x/b" srcset="http://e.x/d 2x"></body></html>') };
    yield { path: 'OEBPS/a.png', data: PNG };
  } }) };
  const made = await openZip(await epubOf(new Blob(['x']), fake)), read = async n => new TextDecoder().decode((await made.read(n))!);
  expect(await read('OEBPS/a.css')).toBe('p{background:none}q{a:url(a.png);b:none}');
  expect(await read('OEBPS/a.xhtml')).not.toContain('e.x');
  const r = await fromMobi(mobi(utf8(`<html><head></head><body><style>@import "http://e.x/t";</style><p style="background:url(\\68ttp://e.x/10)">w</p></body></html>`)));
  expect(about(r.facts, 'application/epub+zip').lost.join(' | ')).toContain('2 addresses in its styles');
  const all = await openZip(await epubOf(mobi(utf8('<p style="background:url(\\68ttp://e.x/10)">w</p>')), reader));
  for (const n of all.names) expect(new TextDecoder().decode((await all.read(n))!), n).not.toContain('e.x');
});
test('a cover that is not linear keeps its place before the first linear page', async () => {
  const r = await fromEpub(await epub({ 'c.xhtml': page('<p>cover</p>'), 'a.xhtml': page('<p>one</p>'), 'n.xhtml': page('<p>note</p>'), 'b.xhtml': page('<p>two</p>') }, { spine: ['c.xhtml|no', 'a.xhtml', 'n.xhtml|no', 'b.xhtml'] }));
  expect(txt(r)).toBe('cover\n\none\n\ntwo\n\nnote\n');
});
test('a picture that is missing in the book or broken is named so', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<p>t</p><img src="gone.png" alt="g"/><img src="bad.png" alt="b"/>'), 'bad.png': 'not a picture' }));
  expect([r.facts.away, r.facts.broken, r.facts.kinds.broken]).toEqual([0, 0, 2]);
  expect(lost(r)).toContain('2 pictures that are broken or missing in the book');
});
test('links to a row, a cell or a place that is not there still lead; a link that is dropped is counted', async () => {
  const links = ['row', 'cell', 'group', 'no-such', 'code'].map(n => `<a href="b.xhtml#${n}">${n}</a>`).join(' ');
  const r = await fromEpub(await epub({ 'a.xhtml': page(`<p>${links}</p>`), 'b.xhtml': page('<table><tbody id="group"><tr id="row"><td>x</td><td id="cell">y</td></tr></tbody></table><pre><span id="code">c</span></pre>') }));
  const all = [...everything(r.doc)], anchors = new Set(all.flatMap(i => i.is === 'anchor' ? [i.id] : [])), to = all.flatMap(i => i.is === 'text' && i.link ? [i.link.slice(1)] : []);
  expect([to.length, to.every(t => anchors.has(t)), r.facts.inner, r.facts.links]).toEqual([4, true, 4, 1]);
  expect(lost(r)).toContain('1 link that leads to nothing');
});
test('an object with a picture is that picture; any other keeps the words that stand in its place', async () => {
  const bad = await fromEpub(await epub({ 'a.xhtml': page('<object data="data:image/png;base64,AAAA"><p>words stay</p></object>') }));
  expect(txt(bad)).toBe('words stay\n');
  const body = '<object data="p.png" type="image/png"><p>not this</p></object><object data="gone.png" type="image/png"><p>fallback words</p></object><object data="film.swf"><param name="a" value="b"/><p>other words</p></object>';
  const r = await fromEpub(await epub({ 'a.xhtml': page(body), 'p.png': PNG }));
  expect([r.facts.pictures, r.facts.frames, txt(r).includes('[Picture: not this]'), txt(r).includes('fallback words'), txt(r).includes('other words')]).toEqual([1, 2, true, true, true]);
  const out = xhtml(body, reader);
  for (const kept of ['data="p.png"', 'fallback words', 'other words']) expect(out).toContain(kept);
  expect(out).not.toContain('film.swf');
});
test('tags with a prefix of their own, a DOCTYPE with own words, and page numbers of print', async () => {
  const prefixed = '<?xml version="1.0"?><h:html xmlns:h="http://www.w3.org/1999/xhtml"><h:body><h:h1>Head</h:h1><h:p>one</h:p><h:p>two</h:p></h:body></h:html>';
  const a = await fromEpub(await epub({ 'a.xhtml': prefixed }));
  expect([txt(a), a.doc.blocks.some(b => b.is === 'heading')]).toEqual(['Head\n\none\n\ntwo\n', true]);
  const own = `<?xml version="1.0"?>\n<!DOCTYPE html [ <!ENTITY a "aaaa"> <!ENTITY b "]>"> <!ENTITY c SYSTEM "http://e.x/c"> ]>\n${page('<p>words</p>').split('\n')[1]}`;
  const b = await fromEpub(await epub({ 'a.xhtml': own }));
  expect(txt(b)).toBe('words\n');
  expect(xhtml(own, reader)).not.toMatch(/ENTITY|e\.x|\]&gt;/);
  const c = await fromEpub(await epub({ 'a.xhtml': page('<p><span epub:type="pagebreak" id="p12">12</span>word <span role="doc-pagebreak">xiv</span>and <span epub:type="pagebreak">a long note</span></p>') }));
  expect([txt(c), c.facts.paged]).toEqual(['word and a long note\n', 2]);
  expect(lost(c)).toContain('2 page numbers');
});
test('a book too long for a PDF says so when PDF is chosen', async () => {
  const r = await fromEpub(await epub({ 'a.xhtml': page('<p>x</p>') }));
  expect(about({ ...r.facts, heavy: true }, 'application/pdf').good).toContain('too long for a PDF');
  expect(about({ ...r.facts, heavy: true }, 'text/plain').good).not.toContain('PDF');
});
