// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share. The logic and the hard files are tested in markdown.test.ts, in node.
import { openTool, sample } from '../../kit/pages.page.mjs';
import { unzip } from '../../kit/zip.ts';

export default ({ test, expect, serve, room, longer }) => test.describe('converter/markdown', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'markdown', expect, ...more });
  const lost = t => t.page.locator('#leaf .why'), said = t => t.page.locator('#way [data-el="said"]');
  const outside = t => t.asked.filter(u => !u.startsWith(site.origin) && !/^(blob|data):/.test(u));

  test('Markdown and HTML as each type: opened again, saved, and no address of the file is asked', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser), is = {};
    for (const [file, goals] of [['marks.md', ['PDF', 'DOCX', 'HTML', 'EPUB', 'TXT']], ['libreoffice-pictures.html', ['PDF', 'DOCX', 'MD', 'EPUB']]]) {
      // after a result the same file is given once more, for the next type
      for (const goal of goals) { await t.give(file); await t.at('ready'); await t.goal(goal); await t.work(); is[`${file} ${goal}`] = await t.save(); }
    }
    expect(Object.values(is).map(f => f.name)).toEqual(['marks.pdf', 'marks.docx', 'marks.html', 'marks.epub', 'marks.txt', 'libreoffice-pictures.pdf', 'libreoffice-pictures.docx', 'libreoffice-pictures.zip', 'libreoffice-pictures.epub']);
    expect([...unzip(new Uint8Array(is['libreoffice-pictures.html MD'].bytes)).keys()]).toEqual(expect.arrayContaining(['libreoffice-pictures.md', 'pictures/1.png']));
    expect(is['marks.md HTML'].bytes.toString()).toContain('a_name_with_lines');
    expect([outside(t), t.errors]).toEqual([[], []]);
    await t.close();
  });

  test('a page of a stranger: nothing of it runs or is fetched, and a file that does not go says why', async ({ browser }) => {
    const t = await open(browser);
    let asked = 0;
    t.page.on('dialog', d => { asked++; void d.dismiss(); });
    await t.give('traps.html'); await t.at('ready');
    for (const part of ['2 pictures that are not in the file', 'f.png', 'The scripts in the file', '2 parts that the file hides', '4 links that are no full address']) await expect(lost(t)).toContainText(part);
    await expect(t.page.getByRole('radio', { name: 'HTML', exact: true }), 'HTML does not become HTML').toHaveCount(0);
    await t.goal('EPUB'); await t.work();
    expect([asked, outside(t), t.errors]).toEqual([0, [], []]);
    for (const [name, buffer, says] of [['empty.md', Buffer.alloc(0), /nothing in this file/], ['a.md', Buffer.from('PK\x03\x04\0\0\0'), /This is no text/], ['deep.md', Buffer.from('> '.repeat(5000)), /inside one another/], ['big.md', Buffer.alloc(5 * 2 ** 20, 'word '), /too large/]]) {
      await t.give({ name, buffer }); await expect(t.page.locator('#leaf')).toContainText(says); await t.at('unread');
    }
    // the page of one pair, and Stop before a slow work
    await t.page.goto(`${site.origin}/markdown/md-to-docx/`); await t.give('readme-playwright.md'); await t.at('ready');
    await expect(t.page.getByRole('radio', { name: 'DOCX' })).toBeChecked();
    await t.goal('PDF'); await t.main.click({ noWaitAfter: true }); await t.page.evaluate(() => document.getElementById('stop').click());
    await t.at('ready'); await expect(said(t)).toContainText('Stopped. The original is not changed.');
    await t.work(); expect((await t.save()).name).toBe('readme-playwright.pdf');
    await t.close();
  });

  test('a PDF that a phone cannot hold is not begun, and one that does not end is stopped', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser);
    await t.page.clock.install();
    await t.give({ name: 'long.html', buffer: Buffer.from('<p>a b</p>'.repeat(45_000)) }); await t.at('ready'); await t.goal('PDF'); await t.main.click();
    await expect(said(t)).toContainText('too long for a PDF');
    // one paragraph of many looks: the engine takes long over it
    // on a page of its own: the clock of this test stands, so no screen says that a next file is being read
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give({ name: 'slow.html', buffer: Buffer.from(`<p>${'ab <b>cd</b> '.repeat(30_000)}</p>`) }); await t.at('ready'); await t.main.click(); await t.at('working');
    await t.page.clock.fastForward(121_000);
    await t.at('ready'); await expect(said(t)).toContainText('did not finish in two minutes');
    await t.goal('TXT'); await t.work(); expect((await t.save()).name).toBe('slow.txt');
    await t.close();
  });

  test('once it was used it works with no network', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' }), kept = () => t.page.evaluate(async () => { const all = new Set(); for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) { const [, name] = /(parsers|pdfmake|Liberation|pdf\.worker)/.exec(r.url) ?? []; if (name) all.add(name); } return all.size; });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.page.reload({ waitUntil: 'networkidle' });
    expect([await kept(), t.asked.filter(u => /parsers|pdfmake|Liberation|pdf\.min/.test(u))], 'a first visit gets no engine').toEqual([0, []]);
    await t.give('marks.md'); await t.at('ready'); await t.work();
    await expect.poll(kept, { timeout: 20_000 }).toBe(4);
    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('marks.md'); await t.at('ready'); await t.work();
    await t.close();
  });

  test('light and dark: each screen fits the window and nothing is cut with words 40 percent longer', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser), back = () => t.page.evaluate(() => { for (const [node, data] of window.words) node.data = data; });
    const keep = () => t.page.evaluate(() => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); window.words = []; while (walk.nextNode()) window.words.push([walk.currentNode, walk.currentNode.data]); });
    for (const screen of ['start', 'ready', 'result']) {
      if (screen === 'ready') { await t.give('traps.html'); await t.at('ready'); }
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
