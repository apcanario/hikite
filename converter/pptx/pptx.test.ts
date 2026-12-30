// The logic with no page: what is read, what is lost, and what stands in each new file. The PDF is made with a pen that measures and draws nothing; the page is tested in pptx.page.mjs.
// @ts-nocheck: this repo has no types of Node, and the samples are read with it
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import { deflateRawSync } from 'node:zlib';
import { beforeAll, expect, test } from 'vitest';
import { grid, inlines, wordsOf } from '../../kit/doc.ts';
import { writePdf, type Engine, type Pen } from '../../kit/pdf-write.ts';
import { openZip } from '../../kit/zip-read.ts';
import { zip } from '../../kit/zip.ts';
import { kindOf, sizeOf } from '../../kit/doc-picture.ts';
import { html, markdown, plain } from '../../kit/doc-write.ts';
import { MOST, NoPptx, readPptx, type Crop, type LookAt, type Read } from './read.ts';
import { about } from './words.ts';

const NAMES = ['diagram', 'chart', 'japanese', 'show', 'hard', 'hard-office'], own = (name: string) => new Uint8Array(readFileSync(new URL(name, import.meta.url)));
const cuts: Crop[] = [];
const look: LookAt = async (data, crop) => { const size = sizeOf(data); if (crop) cuts.push(crop); return kindOf(data) ? { not: kindOf(data) } : size ? { data: new Blob([data]), type: 'image/png', ...size } : { not: 'broken' }; };
const read = (bytes: Uint8Array) => readPptx(new Blob([bytes as Uint8Array<ArrayBuffer>]), look);
const why = (bytes: Uint8Array) => read(bytes).then(() => 'read', e => e instanceof NoPptx ? e.why : String(e));
let engine: Engine, all: Record<string, Read>;
beforeAll(async () => {
  Object.assign(globalThis, { self: globalThis });
  runInThisContext(new TextDecoder().decode(own('../../kit/pdfmake/pdfmake.min.js')));
  const face = (n: string) => own(`../../kit/pdfmake/LiberationSans-${n}.ttf`);
  engine = { pdfmake: (globalThis as any).pdfMake, faces: { normal: face('Regular'), bold: face('Bold'), italics: face('Italic'), bolditalics: face('BoldItalic') } };
  all = Object.fromEntries(await Promise.all(NAMES.map(async n => [n, await read(own(`samples/${n}.pptx`))])));
});

test('the three files of the test: Japanese letters, the chart as a table, the words of the diagram', () => {
  for (const part of ['ゾルゲと尾崎、淡々と最期', '（ＧＨＱ）', '𐌲𐌿𐍄𐌹𐍃𐌺', 'Row 2 Col 3']) expect(plain(all.japanese!.doc)).toContain(part);
  expect(markdown(all.chart!.doc)).toContain('My Bar Chart\n\n**Chart**\n\n|  | **Sales** |\n| --- | --- |\n| 1st Qtr | 8.2 |\n| 2nd Qtr | 3.2 |\n| 3rd Qtr | 1.4 |\n| 4th Qtr | 1.2 |');
  expect(plain(all.diagram!.doc)).toContain('- abc\n- def\n- ghi');
  expect([all.chart!.facts.charts, all.diagram!.facts.diagrams, all.japanese!.facts.letters, all.chart!.facts.letters, all.diagram!.facts.letters]).toEqual([1, 1, 0, 0, 0]);
  expect(about(all.diagram!.facts, 'text/plain').lost.join('|')).toContain('its words come as a list');
});
test('the order of the show, not of the files; on a slide the title first, then by place; a hidden slide and the notes stay out', () => {
  for (const name of ['hard', 'hard-office']) {
    const { doc, facts } = all[name]!, words = plain(doc);
    const order = ['The house by the river and its garden', 'A plan for one year', 'What we do next', 'Mend the roof', 'Left of the top row', 'Right of the top row', 'In a group in a group', 'Kitchen and hall', 'This stands at the foot', 'The green field', 'Fruit of the garden'];
    expect(order.map(w => words.indexOf(w)), name).toEqual(order.map(w => words.indexOf(w)).toSorted((a, b) => a - b));
    for (const w of order) expect(words, name).toContain(w);
    for (const gone of ['Not to be shown', '4711', 'Say nothing', 'House committee', '30 December 2026', 'Click', '\n4\n', '\n7\n']) expect(words, name).not.toContain(gone);
    expect(words.split('Said one time').length, 'one time').toBe(2);
    expect([facts.slides, facts.hidden, facts.notes, facts.charts, facts.letters], name).toEqual([4, 1, 1, 1, 0]);
    expect(words).toContain('- Mend the roof\n  - Buy tiles\n    - Red ones\n- Paint the door');
    const lost = about(facts, 'application/pdf').lost.join(' | ');
    for (const part of ['1 hidden slide: it stays out', 'The notes of the speaker, on 1 slide: they stay out', 'no address of the web', 'Dates, footers and slide numbers', 'The look of the slides']) expect(lost).toContain(part);
  }
});
test('looks, links, a table with joined cells, a chart with empty places, and a picture that was cut', async () => {
  const { doc, facts } = all.hard!, page = await (await html(doc, 'a')).text();
  expect(page).toContain('Water H<sub>2</sub>O, 40 m<sup>2</sup>, see <a href="https://example.org/river" rel="noopener noreferrer">the page of the river</a> and a bad one');
  expect(page).not.toContain('javascript:');
  expect(page).toContain('<td colspan="2"><p dir="auto">Kitchen and hall</p></td>');
  expect(markdown(doc)).toContain('| Summer | 0 | 4 |\n| Autumn | 12.5 |  |');
  expect([facts.pictures, doc.pictures.length]).toEqual([2, 2]);
  expect(cuts.some(c => Math.abs(c.left - 1 / 3) < .001 && Math.abs(c.right - 1 / 3) < .001)).toBe(true);
  expect([...inlines(doc.blocks)].filter(i => i.is === 'picture').map(i => i.alt)).toEqual(['image.png', 'The green field']);
  const pen: Pen = { wide: text => [...text].length * 600, has: () => true, draw: async () => `data:image/png;base64,${Buffer.from(own('samples/dot.png')).toString('base64')}` };
  for (const name of NAMES) expect((await writePdf(all[name]!.doc, engine, pen)).bytes.length, name).toBeGreaterThan(1000);
});

// ---- files of strangers
/** A sample with some parts changed. */
async function changed(name: string, parts: Record<string, (old: string) => string>): Promise<Uint8Array> {
  const pack = await openZip(new Blob([own(`samples/${name}.pptx`)]));
  const files = await Promise.all(pack.names.map(async n => ({ name: n, data: new Blob([parts[n] ? parts[n](new TextDecoder().decode(await pack.read(n))) : await pack.read(n)]) })));
  return new Uint8Array(await (await zip(files)).arrayBuffer());
}
const SLIDE = 'ppt/slides/slide1.xml', RELS = 'ppt/slides/_rels/slide1.xml.rels';
/** A ZIP with one file, packed, that may lie about its size. */
function packed(name: string, data: Uint8Array, says = data.length): Uint8Array {
  const body = deflateRawSync(data), head = Buffer.alloc(30), list = Buffer.alloc(46), end = Buffer.alloc(22), n = Buffer.from(name);
  head.writeUInt32LE(0x04034b50); head.writeUInt16LE(8, 8); head.writeUInt32LE(body.length, 18); head.writeUInt32LE(says, 22); head.writeUInt16LE(n.length, 26);
  list.writeUInt32LE(0x02014b50); list.writeUInt16LE(8, 10); list.writeUInt32LE(body.length, 20); list.writeUInt32LE(says, 24); list.writeUInt16LE(n.length, 28);
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + n.length, 12); end.writeUInt32LE(30 + n.length + body.length, 16);
  return Buffer.concat([head, n, body, list, n, end]);
}

test('files that are not taken, each with its reason', async () => {
  const good = own('samples/hard.pptx'), old = Buffer.from('d0cf11e0a1b11ae1', 'hex');
  expect(await why(new Uint8Array())).toBe('empty');
  expect(await why(Buffer.from('Dear all'))).toBe('none');
  expect(await why(good.subarray(0, 4000))).toBe('broken');
  expect(await why(old)).toBe('old');
  expect(await why(Buffer.concat([old, Buffer.from('EncryptedPackage', 'utf16le')]))).toBe('locked');
  expect(await why(new Uint8Array(await (await zip([{ name: 'word/document.xml', data: new Blob(['<w:document/>']) }])).arrayBuffer()))).toBe('other');
  expect(await why(await changed('chart', { [SLIDE]: s => s.replace('?>', '?><!DOCTYPE x [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;">]>') }))).toBe('broken');
  expect(await why(await changed('chart', { [SLIDE]: () => '<p:sld><p:cSld></p:sld>' }))).toBe('broken');
});
test('a bomb in the archive, a file that says it is huge, and one that is too large', async () => {
  expect(await why(packed('_rels/.rels', new Uint8Array(MOST.part + 1)))).toBe('large');
  expect(await why(packed('_rels/.rels', Buffer.from('<Relationships/>'), 0xfffffff0)), 'the size that it says is not believed').toBe('other');
  const many = (xml: string) => xml.replace(/<p:sldId [^>]*\/>/, one => one.repeat(MOST.slides + 1));
  expect(await why(await changed('chart', { 'ppt/presentation.xml': many }))).toBe('large');
  const cell = '<a:tc gridSpan="999999999" rowSpan="999999999"><a:txBody><a:p><a:r><a:t>x</a:t></a:r></a:p></a:txBody></a:tc>';
  const table = (cells: string, rows: number) => `<p:graphicFrame><a:graphic><a:graphicData><a:tbl><a:tblGrid>${'<a:gridCol w="1"/>'.repeat(999)}</a:tblGrid>${`<a:tr>${cells}</a:tr>`.repeat(rows)}</a:tbl></a:graphicData></a:graphic></p:graphicFrame></p:spTree>`;
  const wide = await read(await changed('chart', { [SLIDE]: s => s.replace('</p:spTree>', table(cell, 2)) }));
  const grid = wide.doc.blocks.find(b => b.is === 'table' && b.rows[0]![0]!.cols > 1);
  expect([grid!.rows[0]![0]!.cols, grid!.rows[0]![0]!.rows]).toEqual([200, 2]);
  expect(await why(await changed('chart', { [SLIDE]: s => s.replace('</p:spTree>', table(cell.replace(/ (grid|row)Span="\d+"/g, '').repeat(200), 600)) }))).toBe('large');
  const far = (xml: string) => xml.replace(/<c:pt idx="0"><c:v>8.2/, '<c:pt idx="4000000000"><c:v>8.2');
  expect(plain((await read(await changed('chart', { 'ppt/charts/chart1.xml': far }))).doc)).toContain('8.2');
});
test('a relation that leads out of the archive, back to itself or to an address, a diagram in a ring, and a script', async () => {
  expect(await why(await changed('chart', { [RELS]: s => s.replace(/Target="\.\.\/charts\/chart1\.xml"/, 'Target="../../../../etc/passwd"') })), 'it is not in the file').toBe('read');
  const away = await read(await changed('chart', { [RELS]: s => s.replace(/Target="\.\.\/charts\/chart1\.xml"/, 'Target="https://example.org/c.xml" TargetMode="External"') }));
  expect([away.facts.charts, away.facts.bare]).toEqual([0, 1]);
  const layout = (await openZip(new Blob([own('samples/chart.pptx')]))).names.find(n => /slideLayouts\/_rels\/slideLayout\d+\.xml\.rels$/.test(n));
  expect(await why(await changed('chart', { [layout!]: s => s.replace(/Target="[^"]*slideMaster[^"]*"/, `Target="${layout!.split('/').pop()!.replace('.rels', '')}"`) }))).toBe('read');
  // each box is made the child of the last one too
  const ring = (xml: string) => xml.replace('</dgm:cxnLst>', () => { const to = [...xml.matchAll(/<dgm:cxn [^>]*destId="([^"]+)"/g)].map(m => m[1]); return `${to.map(a => to.map((b, i) => `<dgm:cxn modelId="x${i}" srcId="${a}" destId="${b}" srcOrd="${i}"/>`).join('')).join('')}</dgm:cxnLst>`; });
  const looped = await read(await changed('diagram', { 'ppt/diagrams/data1.xml': ring }));
  for (const w of ['abc', 'def', 'ghi']) expect(plain(looped.doc).split(w).length, w).toBe(2);
  const evil = await read(await changed('chart', { [SLIDE]: s => s.replace('<a:t>', '<a:t>&lt;script&gt;alert(1)&lt;/script&gt;') }));
  const page = await (await html(evil.doc, 'a')).text();
  expect(page).toContain('&lt;script&gt;'); expect(page).not.toContain('<script');
  expect(wordsOf([...inlines(evil.doc.blocks)])).toContain('<script>alert(1)</script>');
});

test('what the other files do not have, each said by its name: a kind that no browser draws, macros, a formula, pictures in a diagram, numbers as letters', async () => {
  const emf = new Uint8Array(64); emf.set([1], 0); emf.set([0x20, 0x45, 0x4d, 0x46], 40);
  const pack = await openZip(new Blob([own('samples/hard.pptx')])), media = pack.names.find(n => n.startsWith('ppt/media/'));
  const files = await Promise.all(pack.names.map(async n => ({ name: n, data: new Blob([n === media ? emf : await pack.read(n)]) })));
  const odd = await read(new Uint8Array(await (await zip([...files, { name: 'ppt/vbaProject.bin', data: new Blob(['x']) }])).arrayBuffer()));
  expect([odd.facts.kinds, odd.facts.pictures, odd.facts.macros]).toEqual([{ EMF: 2 }, 0, true]);
  const math = '<a:p><mc:AlternateContent><mc:Choice Requires="a14"><a14:m><m:oMathPara><m:oMath><m:r><m:t>x+1</m:t></m:r></m:oMath></m:oMathPara></a14:m></mc:Choice><mc:Fallback><a:r><a:t>old form</a:t></a:r></mc:Fallback></mc:AlternateContent></a:p><a:p><a:pPr><a:buAutoNum type="romanUcPeriod" startAt="3"/></a:pPr><a:r><a:t>third</a:t></a:r></a:p>';
  const said = await read(await changed('chart', { [SLIDE]: s => s.replace('</p:spTree>', `<p:sp><p:txBody>${math}</p:txBody></p:sp></p:spTree>`) }));
  expect([said.facts.formulas, said.facts.numbers, said.facts.letters]).toEqual([1, true, 0]);
  expect(plain(said.doc)).toContain('x+1\n\n3. third'); expect(plain(said.doc)).not.toContain('old form');
  expect(about(said.facts, 'text/plain').lost.join('|')).toContain('The letters and Roman numbers of lists');
  const rels = 'ppt/diagrams/_rels/data1.xml.rels', images = '<Relationships><Relationship Id="rId1" Type="x/image" Target="../media/a.png"/></Relationships>';
  const inside = await (await openZip(new Blob([own('samples/diagram.pptx')])));
  const more = await Promise.all(inside.names.map(async n => ({ name: n, data: new Blob([await inside.read(n)]) })));
  const drawn = await read(new Uint8Array(await (await zip([...more, { name: rels, data: new Blob([images]) }])).arrayBuffer()));
  expect(about(drawn.facts, 'application/pdf').lost.join('|')).toContain('1 picture inside a diagram');
});

// ---- the findings of the review
const FRAME = (xml: string) => (s: string) => s.replace('</p:spTree>', `${xml}</p:spTree>`);
/** A box of words at a place, in inches. `about`: what stands in its cNvPr. */
const box = (words: string, x: number, y: number, w = 1, h = .5, about = '') => `<p:sp><p:nvSpPr><p:cNvPr id="9" name="b">${about}</p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x * 914400)}" y="${Math.round(y * 914400)}"/><a:ext cx="${Math.round(w * 914400)}" cy="${Math.round(h * 914400)}"/></a:xfrm></p:spPr><p:txBody><a:p><a:r><a:t>${words}</a:t></a:r></a:p></p:txBody></p:sp>`;
/** The words of the boxes that were put on the slide of the chart, in the order in which they come out. */
const inOrder = async (...boxes: string[]) => [...plain((await read(await changed('chart', { [SLIDE]: s => FRAME(boxes.join(''))(s.replace(/<p:graphicFrame>[^]*<\/p:graphicFrame>/, '')) }))).doc).matchAll(/box-\w+/g)].map(m => m[0].slice(4));
const CHART = 'ppt/charts/chart1.xml';
type Points = Record<number, string | number>;
const cache = (tag: string, points: Points, format = '') => `<c:${tag}><c:numRef><c:numCache>${format ? `<c:formatCode>${format}</c:formatCode>` : ''}${Object.entries(points).map(([i, v]) => `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numCache></c:numRef></c:${tag}>`;
const series = (keys: Points | null, values: Points, xy = false, format = '') => `<c:ser>${keys ? cache(xy ? 'xVal' : 'cat', keys, format) : ''}${cache(xy ? 'yVal' : 'val', values)}</c:ser>`;
/** The sample with a chart of its own. */
const chartOf = async (all: string[], { kind = 'barChart', more = '', root = '' } = {}) => read(await changed('chart', { [CHART]: () => `<c:chartSpace>${root}<c:chart><c:plotArea><c:${kind}>${all.join('')}${more}</c:${kind}></c:plotArea></c:chart></c:chartSpace>` }));
const tables = (r: Read) => r.doc.blocks.filter(b => b.is === 'table').map(t => t.rows.slice(1).map(row => row.map(c => wordsOf([...inlines(c.blocks)])).join(' ')));

test('review 1: the left column of a chart comes from the series that has a key, and two different X never share a row', async () => {
  const xy = (all: string[]) => chartOf(all, { kind: 'scatterChart' });
  expect(tables(await xy([series({ 0: 1.5, 1: 2.5 }, { 0: 10, 1: 11 }, true), series({ 0: 1.5, 1: 2.5, 2: 7.5, 3: 9.5 }, { 0: 20, 1: 21, 2: 22, 3: 23 }, true)]))).toEqual([['1.5 10 20', '2.5 11 21', '7.5  22', '9.5  23']]);
  expect(tables(await chartOf([series(null, { 0: 1, 1: 2 }), series({ 0: 5, 1: 6 }, { 0: 3, 1: 4 })]))).toEqual([['5 1 3', '6 2 4']]);
  expect(tables(await chartOf([series({ 0: 5, 2: 7 }, { 0: 1, 1: 2, 2: 3 })]))).toEqual([['5 1', ' 2', '7 3']]);
  expect(tables(await xy([series({ 1: 2 }, { 1: 11 }, true), series({ 0: 1, 1: 2 }, { 0: 20, 1: 21 }, true)]))).toEqual([['1  20', '2 11 21']]);
  expect(tables(await xy([series({ 0: 1, 1: 2 }, { 0: 10, 1: 11 }, true), series({ 0: 3, 1: 4 }, { 0: 20, 1: 21 }, true)]))).toEqual([['1 10', '2 11'], ['3 20', '4 21']]);
  expect(tables(await xy([series({ 0: 1.5, 1: 2.5 }, { 0: 10, 1: 11 }, true), series(null, { 0: 20, 1: 21 }, true)]))).toEqual([['1.5 10', '2.5 11'], ['1 20', '2 21']]);
  expect(tables(await xy([series({ 0: 1.5 }, { 0: 10, 1: 11 }, true), series({ 0: 1.5, 1: 2.5 }, { 0: 20, 1: 21 }, true)]))).toEqual([['1.5 10', ' 11'], ['1.5 20', '2.5 21']]);
});
test('review 2: dates and times of a chart, the 1904 count, and signs of a format that are no date', async () => {
  const first = async (format: string, value: number, root = '') => tables(await chartOf([series({ 0: value }, { 0: 1 }, false, format)], { root }))[0]![0];
  expect(await first('mmm', 46053)).toBe('2026-01-31 1');
  expect(await first('h:mm', 0.5)).toBe('12:00 1');
  expect(await first('m/d/yyyy h:mm', 46053.25)).toBe('2026-01-31 06:00 1');
  expect(await first('[h]:mm', 1.5)).toBe('36:00 1');
  expect(await first('yyyy\\-mm\\-dd', 44591, '<c:date1904 val="1"/>')).toBe('2026-01-31 1');
  expect(await first('yyyy', 46053, '<c:date1904 val="0"/>')).toBe('2026-01-31 1');
  for (const format of ['#,##0_d', '#,##0_);[Red]\\(#,##0\\)', '0 "days"', '0*s', '[$-409]#,##0', 'General']) expect(await first(format, 1234), format).toBe('1234 1');
});
test('review 3 and 4: two clear columns are read one after the other, and a row is what stands side by side', async () => {
  const two = [box('box-lh', 1, 1, 3), box('box-rh', 5, 1, 3), box('box-lb', 1, 2, 3, 3), box('box-rb', 5, 2, 3, 3)];
  expect(await inOrder(...two)).toEqual(['lh', 'lb', 'rh', 'rb']);
  expect(await inOrder(box('box-top', 1, .3, 7), ...two, box('box-end', 1, 6, 7))).toEqual(['top', 'lh', 'lb', 'rh', 'rb', 'end']);
  const cards = [1, 4, 7].flatMap((x, i) => [box(`box-h${i}`, x, 1, 2), box(`box-b${i}`, x, 2, 2)]);
  expect(await inOrder(box('box-top', 1, .3, 8), ...cards)).toEqual(['top', 'h0', 'h1', 'h2', 'b0', 'b1', 'b2']);
  expect(await inOrder(box('box-one', 3, 3, .8), box('box-two', 1, 3.2, .8), box('box-three', 2, 3.4, .8))).toEqual(['two', 'three', 'one']);
  expect(await inOrder(box('box-low', 1, 1.45, 3), box('box-high', 1.5, 1, 3))).toEqual(['high', 'low']);
});
test('review 5: a web link on a box is kept on its words, and another one is counted', async () => {
  const rels = (s: string) => s.replace('</Relationships>', '<Relationship Id="rWeb" Type="x/hyperlink" Target="https://example.org/a" TargetMode="External"/><Relationship Id="rBad" Type="x/hyperlink" Target="javascript:alert(1)" TargetMode="External"/></Relationships>');
  const is = await read(await changed('chart', { [RELS]: rels, [SLIDE]: FRAME(box('press me', 1, 6, 2, .5, '<a:hlinkClick r:id="rWeb"/>') + box('not me', 1, 7, 2, .5, '<a:hlinkClick r:id="rBad"/>') + box('next', 1, 8, 2, .5, '<a:hlinkClick r:id="" action="ppaction://hlinkshowjump?jump=nextslide"/>')) }));
  expect(plain(is.doc)).toContain('press me (https://example.org/a)');
  expect(plain(is.doc)).not.toContain('javascript');
  expect(is.facts.links).toBe(2);
});
test('review 6: a web link inside a diagram is kept', async () => {
  const data = (xml: string) => xml.replace(/<a:rPr [^>]*\/><a:t>abc</, '<a:rPr><a:hlinkClick r:id="rWeb"/></a:rPr><a:t>abc<');
  const rels = () => '<Relationships><Relationship Id="rWeb" Type="x/hyperlink" Target="https://example.org/d" TargetMode="External"/></Relationships>';
  const is = await read(await changed('diagram', { 'ppt/diagrams/data1.xml': data, 'ppt/diagrams/_rels/data1.xml.rels': rels }));
  expect(plain(is.doc)).toContain('abc (https://example.org/d)');
  expect(is.facts.links).toBe(0);
});
test('review 7: what a limit cuts and a label typed by hand are said', async () => {
  const lost = (r: Read) => about(r.facts, 'text/plain').lost.join('|');
  const many = Object.fromEntries(Array.from({ length: 6000 }, (_, i) => [i, i]));
  expect(lost(await chartOf([series(many, many)]))).toContain('1 chart that is very large: only its first 5,000 points and 250 series come');
  expect(lost(await chartOf(Array.from({ length: 251 }, () => series({ 0: 1 }, { 0: 2 }))))).toContain('1 chart that is very large');
  const label = '<c:dLbls><c:dLbl><c:idx val="0"/><c:tx><c:rich><a:p><a:r><a:t>Best year</a:t></a:r></a:p></c:rich></c:tx></c:dLbl></c:dLbls>';
  expect(lost(await chartOf([series({ 0: 1 }, { 0: 2 }).replace('<c:ser>', `<c:ser>${label}`)]))).toContain('1 label that was typed on a chart');
  expect(lost(await chartOf([series({ 0: 1 }, { 0: 2 })]))).not.toMatch(/very large|label/);
  const more = (xml: string) => xml.replace('</dgm:ptLst>', `${Array.from({ length: 5001 }, (_, i) => `<dgm:pt modelId="m${i}"/>`).join('')}</dgm:ptLst>`);
  expect(lost(await read(await changed('diagram', { 'ppt/diagrams/data1.xml': more })))).toContain('1 diagram that is very large: only its first 5,000 parts come');
});
test('review 9: a table that claims to be huge ends soon, with the reason', async () => {
  const cell = { blocks: [], cols: 200, rows: 90_000 };
  expect(() => grid(Array.from({ length: 50_000 }, () => [cell]))).toThrow(RangeError);
  expect(() => grid([[{ blocks: [], cols: 200, rows: 1 }], ...Array.from({ length: 50_000 }, () => [{ blocks: [], cols: 1, rows: 1 }])])).toThrow(RangeError);
  expect(grid(Array.from({ length: 5000 }, () => Array.from({ length: 30 }, () => ({ blocks: [], cols: 1, rows: 1 })))).length).toBe(5000);
  const table = `<p:graphicFrame><a:graphic><a:graphicData><a:tbl><a:tblGrid>${'<a:gridCol w="1"/>'.repeat(200)}</a:tblGrid>${'<a:tr><a:tc gridSpan="200" rowSpan="90000"><a:txBody><a:p><a:r><a:t>x</a:t></a:r></a:p></a:txBody></a:tc></a:tr>'.repeat(50_000)}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
  expect(await why(await changed('chart', { [SLIDE]: FRAME(table) }))).toBe('large');
}, 20_000);
test('review 10: no sample keeps the name of a person, also not in a file inside a file', async () => {
  const names = async (bytes: Uint8Array, at: string): Promise<string[]> => {
    const pack = await openZip(new Blob([bytes])), found: string[] = [];
    for (const n of pack.names) {
      if (/\.(xlsx|docx|pptx)$/i.test(n)) found.push(...await names(await pack.read(n), `${at}/${n}`));
      if (n === 'docProps/core.xml') for (const m of new TextDecoder().decode(await pack.read(n)).matchAll(/<(dc:creator|cp:lastModifiedBy)>([^<]+)</g)) found.push(`${at}: ${m[2]}`);
    }
    return found;
  };
  for (const name of NAMES) expect(await names(own(`samples/${name}.pptx`), name)).toEqual([]);
});
