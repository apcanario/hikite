// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { many, openTool, same } from '../../kit/pages.page.mjs';
import { PDFDocument } from '../../kit/pdf-lib/pdf-lib.esm.min.js';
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
    await expect(t.note).toContainText('the layout is lost');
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

  same({ test, expect, room, longer }, 'pdf-to-text', () => site, { files: ['letter.pdf'], goal: 'TXT' });
});
