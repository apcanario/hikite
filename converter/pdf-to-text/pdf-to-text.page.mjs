// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { many, openTool, same } from '../../kit/pages.page.mjs';
import { html } from './cases.mjs';
import { PDFDocument, PDFString } from '../../kit/pdf-lib/pdf-lib.esm.min.js';
import { unzip } from '../../kit/zip.ts';

export default ({ test, expect, serve, room, longer }) => test.describe('converter/pdf-to-text', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'pdf-to-text', expect, ...more });
  /** A PDF of one page that writes one line `times` times: a small file with much text in it. */
  async function full(times) {
    const doc = await PDFDocument.create(), page = doc.addPage([595, 842]), { context } = doc, name = w => page.node.entries()[0][0].constructor.of(w);
    page.node.set(name('Resources'), context.obj({ Font: { F: { Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' } } }));
    page.node.set(name('Contents'), context.register(context.flateStream(`BT /F 1 Tf 10 800 Td (${'word '.repeat(200)}) Tj ET\n`.repeat(times))));
    return Buffer.from(await doc.save());
  }

  test('DOCX, TXT and Markdown: the text in the order of reading, said before the start that the layout is lost, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser), n = t.asked.length;
    await expect(t.note).toContainText('layout is lost');
    for (const [goal, file] of [['DOCX', 'columns.docx'], ['TXT', 'columns.txt'], ['Markdown', 'columns.md']]) {
      await t.give('columns.pdf'); await t.at('ready'); await t.goal(goal);
      await expect(t.note).toContainText('Only the text comes out, the layout is lost.');
      await expect(t.note).toContainText('Lost: The layout: columns, tables and where things stand.');
      await t.work();
      await expect(t.page.locator('.result .data')).toContainText('words from 1 page');
      const { name, bytes } = await t.save();
      expect(name).toBe(file);
      let text = bytes.toString('utf8');
      if (goal === 'DOCX') {
        const parts = unzip(new Uint8Array(bytes));
        expect([...parts.keys()]).toEqual(['[Content_Types].xml', '_rels/.rels', 'word/document.xml']);
        // each part is XML that a reader can open
        text = await t.page.evaluate(all => all.map(xml => new DOMParser().parseFromString(xml, 'application/xml')).map(d => d.querySelector('parsererror') ? 'BROKEN' : [...d.getElementsByTagName('w:p')].map(p => p.textContent).join('\n\n')).join(''), [...parts.values()].map(p => new TextDecoder().decode(p)));
      }
      expect(text).not.toContain('BROKEN');
      expect(text).toContain('that every morning the whole bay was silver.\n\nA second part');
      expect(text.indexOf('ends in this column.')).toBeLessThan(text.indexOf('Today the harbour'));
    }
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    // the page of one pair has its format chosen
    await t.page.goto(`${site.origin}/pdf-to-text/pdf-to-md/`);
    await expect(t.page.locator('#become [aria-checked="true"]')).toHaveText('Markdown');
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('pages with a scan or with letters that have no table are named; a script and a link in the file do nothing', async ({ browser }) => {
    const t = await open(browser), n = t.asked.length;
    let spoke = false;
    t.page.on('dialog', d => { spoke = true; void d.dismiss(); });
    await t.give('mixed.pdf'); await t.at('ready'); await t.goal('TXT');
    await expect(t.note).toContainText('Page 2: no text there (a scan, or an empty page)');
    await expect(t.note).toContainText('Page 3: letters that cannot be read');
    await t.work();
    await expect(t.page.locator('.result .lost')).toContainText('Page 3: letters that cannot be read');
    expect((await t.save()).bytes.toString('utf8')).toBe('Page one has words.\n\nA line that can be read.\n\nPage four has words too.\n');
    await t.give('mixed.pdf'); await t.at('ready'); await t.tick(2).check();
    await expect(t.note).toContainText('This page has no text. A scan is a picture of words');
    await expect(t.main).toBeDisabled();
    await t.give('script.pdf'); await t.at('ready'); await t.goal('Markdown'); await t.work();
    expect((await t.save()).bytes.toString('utf8')).toContain('\\<script\\>fetch("https://example.com/x")\\</script\\>');
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect([spoke, t.errors]).toEqual([false, []]);
    await t.close();
  });

  test('a file that is locked, broken, empty, of another kind, or says more than there is, gets a clear sentence', async ({ browser }) => {
    test.setTimeout(120_000);
    const t = await open(browser), leaf = t.page.locator('#leaf');
    const refused = async (file, words) => { await t.give(file); await expect(leaf).toContainText(words, { timeout: 60_000 }); await t.at('unread'); };
    await refused('locked.pdf', 'locked with a password');
    await refused({ name: 'cut.pdf', buffer: Buffer.from('%PDF-1.7\n1 0 obj') }, 'This PDF is broken');
    await refused({ name: 'none.pdf', buffer: Buffer.alloc(0) }, 'This file is empty');
    await refused({ name: 'photo.pdf', buffer: Buffer.from('\xff\xd8\xff\xe0', 'latin1') }, 'Inside, this file is JPEG');
    await refused({ name: 'long.pdf', buffer: await many(501, () => [100, 140]) }, 'This file has 501 pages');
    const huge = await full(2100);
    expect(huge.length, 'a small file').toBeLessThan(40_000);
    await refused({ name: 'huge.pdf', buffer: huge }, 'more text than hikite takes at one time: 2,000,000 signs');
    // it says that it has a thousand million pages: the one that is there is read
    await t.give({ name: 'claims.pdf', buffer: Buffer.from('%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Count 1000000000/Kids[3 0 R]>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 9 9]>>endobj trailer<</Root 1 0 R>>\n%%EOF') });
    await t.at('ready'); await expect(t.tiles).toHaveCount(1); await expect(t.note).toContainText('This page has no text');
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('pages as a browser prints them: columns with a narrow gap, small signs in their line, brackets and Arabic the right way, a table by rows; what cannot be told is said', async ({ browser }) => {
    const names = ['narrowGap', 'normalGap', 'smallGap', 'signs', 'hebrew', 'arabic', 'table', 'side'], printer = await browser.newPage();
    await printer.setContent(html(names));
    const buffer = await printer.pdf({ format: 'A4', margin: { top: '20mm', left: '20mm', right: '20mm', bottom: '20mm' } });
    await printer.close();
    const t = await open(browser);
    await t.give({ name: 'cases.pdf', buffer }); await t.at('ready'); await t.goal('TXT');
    await expect(t.tiles).toHaveCount(names.length);
    await expect(t.note).toContainText('Page 8: columns and a table could not be told apart');
    await expect(t.note).not.toContainText('Unicode table');
    await t.work();
    const text = (await t.save()).bytes.toString('utf8').replace(/\s+/g, ' ');
    // the three pages of two columns: all of the left one, then all of the right one
    const columns = text.slice(0, text.indexOf('Water is'));
    expect(columns.match(/(left0|right0)\b/g)).toEqual(['left0', 'right0', 'left0', 'right0', 'left0', 'right0']);
    expect(columns.match(/left8 .{0,90}? right0/g)).toHaveLength(3);
    for (const words of ['Water is H2O and the area is 3 m2 in all.', 'שלום (לכולם) 123 עוד Word סוף', 'سلام (عليكم) للعالم',
      'The name of the applicant Ana Maria de Almeida Sousa', 'The date of the application the third of December 2026', 'Ropes Knots Tides right0 today it is a place']) expect(text).toContain(words);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a note on a page and a font that may have no table are said before the start', async ({ browser }) => {
    const doc = await PDFDocument.create(), page = doc.addPage([595, 842]), { context } = doc, name = w => page.node.entries()[0][0].constructor.of(w);
    const inner = context.register(context.obj({ Type: 'Font', Subtype: 'CIDFontType2', BaseFont: 'Nowhere', CIDSystemInfo: context.obj({ Registry: 'x', Ordering: 'x', Supplement: 0 }), DW: 500 }));
    page.node.set(name('Resources'), context.obj({ Font: { N: { Type: 'Font', Subtype: 'Type0', BaseFont: 'Nowhere', Encoding: 'Identity-H', DescendantFonts: [inner] } } }));
    // the numbers of the drawings of "Invoice": no space, so no sign of control stands among them
    page.node.set(name('Contents'), context.register(context.stream('BT /N 12 Tf 60 780 Td <002C00510059005200460048> Tj ET')));
    page.node.set(name('Annots'), context.obj([context.register(context.obj({ Type: 'Annot', Subtype: 'FreeText', Rect: [60, 600, 300, 640], Contents: PDFString.of('Call the office'), DA: PDFString.of('0 g') }))]));
    const t = await open(browser);
    await t.give({ name: 'odd.pdf', buffer: Buffer.from(await doc.save()) }); await t.at('ready');
    await expect(t.note).toContainText('a font may have no Unicode table');
    await expect(t.note).toContainText('the words of a note on the page. They stay out');
    await t.close();
  });

  same({ test, expect, room, longer }, 'pdf-to-text', () => site, { files: ['letter.pdf'], goal: 'TXT' });
});
