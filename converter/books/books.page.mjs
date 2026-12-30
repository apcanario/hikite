// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share. The logic and the hard files are tested in books.test.ts, in node.
import { openTool, sample } from '../../kit/pages.page.mjs';
import { unzip, zip } from '../../kit/zip.ts';
import { epubOf } from './mobi.ts';
import * as reader from './reader/reader.js';

/** A style of a stranger: each way to write an address of the web that a browser would ask for. `at` marks the place and `.n` the element. */
const hostile = at => [String.raw`url(\68ttp://e.x/${at}1)`, String.raw`u\72l(http://e.x/${at}2)`, `image-set("http://e.x/${at}3" 1x)`, `url(//images.e.x/${at}4)`, String.raw`url(/\2f e.x/${at}5)`, String.raw`url(\\e.x/${at}6)`];
const rules = at => `@\\69mport "http://e.x/${at}0"; ${hostile(at).map((a, n) => `.${at}${n}{background:${a}}`).join(' ')} @font-face{font-family:${at};src:url(\\68ttp://e.x/${at}7)} .${at}f{font-family:${at}}`;
const elements = at => `${hostile(at).map((_, n) => `<p class="${at}${n}">w</p>`).join('')}<p class="${at}f">w</p>`;
/** A book with such a style in a tag, in `<style>` and in a file of its own, as the reader of MOBI would give it. */
const HOSTILE = {
  'OEBPS/a.css': rules('c'),
  'OEBPS/a.xhtml': `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><link rel="stylesheet" href="a.css"/><style>${rules('t')}</style></head><body>${elements('c')}${elements('t')}${hostile('s').map(a => `<p style='background:${a}'>w</p>`).join('')}</body></html>`,
};

export default ({ test, expect, serve, room, longer }) => test.describe('converter/books', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'books', expect, ...more });
  const lost = t => t.page.locator('#leaf .why'), said = t => t.page.locator('#way [data-el="said"]');
  const outside = t => t.asked.filter(u => !u.startsWith(site.origin) && !/^(blob|data):/.test(u));

  test('an EPUB and a Kindle book as each type: opened again and saved, and no address is asked', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser), is = {};
    for (const [file, goals] of [['pandoc.epub', ['PDF', 'HTML', 'MD', 'TXT']], ['calibre.azw3', ['EPUB', 'PDF']]]) {
      // after a result the same file is given once more, for the next type
      for (const goal of goals) { await t.give(file); await t.at('ready'); await t.goal(goal); await t.work(); is[`${file} ${goal}`] = await t.save(); }
    }
    expect(Object.values(is).map(f => f.name)).toEqual(['pandoc.pdf', 'pandoc.html', 'pandoc.zip', 'pandoc.txt', 'calibre.epub', 'calibre.pdf']);
    expect([...unzip(new Uint8Array(is['calibre.azw3 EPUB'].bytes)).keys()][0]).toBe('mimetype');
    expect([outside(t), t.errors]).toEqual([[], []]);
    await t.close();
  });

  test('a book that does not go says why, and the page of a pair has its type chosen', async ({ browser }) => {
    const t = await open(browser);
    for (const [name, buffer, says] of [['empty.epub', Buffer.alloc(0), /nothing in this file/], ['a.epub', Buffer.from('PK\x03\x04 cut'), /not whole/], ['a.mobi', Buffer.alloc(100), /no EPUB and no MOBI/], ['locked.azw', Buffer.from('\xeaDRMION\xee and more', 'latin1'), /copy protection/]]) {
      await t.give({ name, buffer }); await expect(t.page.locator('#leaf')).toContainText(says); await t.at('unread');
    }
    await t.page.goto(`${site.origin}/books/mobi-to-epub/`); await t.give('calibre-old.mobi'); await t.at('ready');
    await expect(t.page.getByRole('radio', { name: 'EPUB' })).toBeChecked();
    await expect(lost(t)).toContainText('spaces and indents');
    await t.goal('TXT'); await expect(lost(t)).toContainText('The list of chapters');
    await t.main.click({ noWaitAfter: true }); await t.page.evaluate(() => document.getElementById('stop').click());
    await t.at('ready'); await expect(said(t)).toContainText('Stopped. The original is not changed.');
    await t.work(); expect((await t.save()).name).toBe('calibre-old.txt');
    // a book too long for a PDF says so as soon as PDF is chosen, before any press
    const long = { 'META-INF/container.xml': '<container><rootfiles><rootfile full-path="a.opf"/></rootfiles></container>', 'a.opf': '<package><manifest><item id="a" href="a.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/></spine></package>', 'a.xhtml': `<html><body><p>${'word '.repeat(300_000)}</p></body></html>` };
    await t.give({ name: 'long.epub', buffer: Buffer.from(await (await zip(Object.entries(long).map(([name, text]) => ({ name, data: new Blob([text]) })))).arrayBuffer()) });
    await t.at('ready'); await t.goal('PDF');
    await expect(lost(t)).toContainText('too long for a PDF'); await expect(t.main).toBeDisabled();
    await t.goal('TXT'); await expect(t.main).toBeEnabled();
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a page of the new EPUB of a MOBI with hostile CSS asks for no address outside the book', async ({ browser }) => {
    const bytes = text => new TextEncoder().encode(text);
    const made = await epubOf(new Blob(['x']), { ...reader, openMobi: async () => ({ async *entries() { for (const [path, text] of Object.entries(HOSTILE)) yield { path, data: bytes(text) }; } }) });
    /** What Chromium asks for when it opens the page of these files. */
    const asked = async files => {
      const context = await browser.newContext(), page = await context.newPage(), out = [];
      await context.route('**/*', route => {
        const url = new URL(route.request().url()), file = url.host === 'book.test' && files[url.pathname.slice(1)];
        if (url.host !== 'book.test') out.push(url.href);
        return file ? route.fulfill({ body: Buffer.from(file), contentType: url.pathname.endsWith('.css') ? 'text/css' : 'application/xhtml+xml' }) : route.abort();
      });
      await page.goto('http://book.test/OEBPS/a.xhtml', { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready.then(() => new Promise(done => setTimeout(done, 500))));
      await context.close();
      return out;
    };
    // the book as it came does call out, from each of the three places: so the test would see it
    const raw = await asked(HOSTILE);
    for (const place of ['/s', '/t', '/c']) expect(raw.filter(u => new URL(u).pathname.startsWith(place)).length, place).toBeGreaterThan(3);
    expect(await asked(Object.fromEntries(unzip(new Uint8Array(await made.arrayBuffer()))))).toEqual([]);
  });

  test('once it was used it works with no network', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' }), kept = () => t.page.evaluate(async () => { const all = new Set(); for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) { const [, name] = /(reader|Liberation)/.exec(r.url) ?? []; if (name) all.add(name); } return all.size; });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.page.reload({ waitUntil: 'networkidle' });
    expect([await kept(), t.asked.filter(u => /reader-|pdfmake|Liberation|pdf\.min/.test(u))], 'a first visit gets no engine').toEqual([0, []]);
    await t.give('calibre.azw3'); await t.at('ready'); await t.goal('EPUB'); await t.work();
    await expect.poll(kept, { timeout: 20_000 }).toBe(1);
    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('calibre.azw3'); await t.at('ready'); await t.goal('EPUB'); await t.work();
    await t.close();
  });

  test('light and dark: each screen fits the window and nothing is cut with words 40 percent longer', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser), back = () => t.page.evaluate(() => { for (const [node, data] of window.words) node.data = data; });
    const keep = () => t.page.evaluate(() => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); window.words = []; while (walk.nextNode()) window.words.push([walk.currentNode, walk.currentNode.data]); });
    for (const screen of ['start', 'ready', 'result']) {
      if (screen === 'ready') { await t.give('calibre.azw3'); await t.at('ready'); }
      if (screen === 'result') await t.work();
      for (const long of [false, true]) {
        if (long) { await keep(); await longer(t.page); }
        for (const [width, height] of [[320, 640], [390, 844], [1440, 900]]) for (const colorScheme of ['light', 'dark']) {
          await t.page.setViewportSize({ width, height }); await t.page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
          const name = `${screen}, ${width} by ${height}, ${colorScheme}${long ? ', longer words' : ''}`;
          expect.soft(await room(t.page), name).toEqual([]);
          await expect.soft(screen === 'result' ? t.page.getByRole('button', { name: /^Save/ }) : t.main, name).toBeInViewport({ ratio: .99 });
        }
        if (long) await back();
      }
    }
    expect(t.errors).toEqual([]);
    await t.close();
  });
});
