// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share. The logic and the hard files are tested in books.test.ts, in node.
import { openTool, sample } from '../../kit/pages.page.mjs';
import { unzip } from '../../kit/zip.ts';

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
    expect(t.errors).toEqual([]);
    await t.close();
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
