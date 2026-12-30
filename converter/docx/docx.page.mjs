// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share. The logic and the hard files are tested in docx.test.ts, in node.
import { openTool, sample } from '../../kit/pages.page.mjs';
import { unzip } from '../../kit/zip.ts';

export default ({ test, expect, serve, room, longer }) => test.describe('converter/docx', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'docx', expect, ...more });
  const lost = t => t.page.locator('#leaf .why'), said = t => t.page.locator('#way [data-el="said"]');
  /** The words of a PDF as pdf.js reads them, line by line, and how many dots of its first page are dark. */
  const wordsIn = (t, bytes) => t.page.evaluate(async b => {
    const at = performance.getEntriesByType('resource').map(r => r.name).find(n => /pdf\.min-.*\.mjs$/.test(n)), lib = await import(at), doc = await lib.getDocument({ data: Uint8Array.from(atob(b), c => c.charCodeAt(0)), verbosity: 0 }).promise, page = await doc.getPage(1);
    const { items } = await page.getTextContent(), viewport = page.getViewport({ scale: 1 }), canvas = Object.assign(document.createElement('canvas'), { width: viewport.width, height: viewport.height });
    await page.render({ canvas, viewport }).promise;
    const dark = (top, high) => canvas.getContext('2d').getImageData(0, top, canvas.width, high).data.filter((v, i) => i % 4 === 0 && v < 120).length;
    return { words: items.map(i => i.str).join(''), dark: dark(0, 200), links: (await page.getAnnotations()).map(a => a.url).filter(Boolean) };
  }, bytes.toString('base64'));

  test('a letter with its header, as each of the five: checked, saved, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser), n = t.asked.length, is = {};
    for (const [goal, name] of [['PDF', 'letter-office.pdf'], ['HTML', 'letter-office.html'], ['MD', 'letter-office.zip'], ['TXT', 'letter-office.txt'], ['EPUB', 'letter-office.epub']]) {
      await t.give('letter-office.docx'); await t.at('ready'); await t.goal(goal);
      await expect(lost(t)).toContainText('The header and the footer of each page: they stand one time');
      await t.work();
      await expect(t.page.locator('.result .said')).toContainText('Opened and checked. The original is not changed.');
      await expect(t.page.locator('.result .lost')).toContainText('The header and the footer');
      const { name: own, bytes } = await t.save();
      expect(own).toBe(name); is[goal] = bytes;
    }
    const { words, links } = await wordsIn(t, is.PDF);
    for (const text of [words, is.HTML.toString(), is.TXT.toString()]) for (const part of ['Water Street 3, Lisbon', 'Dear neighbours,', 'Account 0001']) expect(text).toContain(part);
    expect(links).toEqual(['https://house.example/']);
    expect([...unzip(new Uint8Array(is.MD)).keys()]).toEqual(['letter-office.md', 'pictures/1.png']);
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('letters that the typeface does not have, and words from right to left: seen on the page, and found as words', async ({ browser }) => {
    const t = await open(browser);
    await t.give('back.docx'); await t.at('ready');
    await expect(lost(t)).toContainText('Some letters are drawn as small pictures');
    await t.work();
    const back = await wordsIn(t, (await t.save()).bytes);
    for (const part of ['שלום עולם', 'hikite editor', 'مرحبا', '١٢٣']) expect(back.words).toContain(part);
    expect(back.dark).toBeGreaterThan(400); expect(back.links).toContain('https://example.org/he');
    await t.give('letters.docx'); await t.at('ready'); await t.work();
    const other = await wordsIn(t, (await t.save()).bytes);
    for (const part of ['Москва', '漢字', '😀', '한국어']) expect(other.words).toContain(part);
    await t.close();
  });

  test('what does not go is said, a new file with a word less is not kept, and after Stop one goes on', async ({ browser }) => {
    const t = await open(browser);
    for (const [name, buffer, says] of [['a.docx', Buffer.from('Dear all'), /This is no DOCX/], ['a.docx', sample('docx', 'letter.docx').subarray(0, 4000), /This DOCX is broken/], ['a.docx', Buffer.from('d0cf11e0a1b11ae1', 'hex'), /old Word/]]) {
      await t.give({ name, buffer }); await expect(t.page.locator('#leaf')).toContainText(says); await t.at('unread');
    }
    await t.give('hidden.docx'); await t.at('ready');
    for (const part of ['1 picture of the kind EMF', '1 picture that is broken', '1 chart', '1 comment']) await expect(lost(t)).toContainText(part);
    await t.page.locator('#main').click({ noWaitAfter: true }); await t.page.evaluate(() => document.getElementById('stop').click());
    await t.at('ready'); await expect(said(t)).toContainText('Stopped. The original is not changed.');
    await t.work(); expect((await t.save()).name).toBe('hidden.pdf');
    // the page of one pair: the other format is chosen, and the engines are found from there too
    await t.page.goto(`${site.origin}/docx/docx-to-epub/`); await t.give('letter.docx'); await t.at('ready');
    await expect(t.page.getByRole('radio', { name: 'EPUB' })).toBeChecked();
    await t.goal('PDF'); await t.work();
    await t.close();
    const poor = await open(browser, { worker: "const own = Blob; self.Blob = class extends own { constructor(parts, o) { super(o?.type === 'text/plain' ? [parts[0].replace('neighbours', '')] : parts, o); } };\n" });
    await poor.give('letter.docx'); await poor.at('ready'); await poor.goal('TXT'); await poor.main.click();
    await expect(said(poor)).toContainText('a word or a picture was not there'); await poor.at('ready');
    await poor.close();
  });

  test('once it was used it works with no network', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' }), kept = () => t.page.evaluate(async () => { const all = new Set(); for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) { const [, name] = /(mammoth|pdfmake|Liberation|pdf\.worker)/.exec(r.url) ?? []; if (name) all.add(name); } return all.size; });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.page.reload({ waitUntil: 'networkidle' });
    expect([await kept(), t.asked.filter(u => /mammoth|pdfmake|Liberation|pdf\.min/.test(u))], 'a first visit gets no engine').toEqual([0, []]);
    await t.give('letter.docx'); await t.at('ready'); await t.work();
    await expect.poll(kept, { timeout: 20_000 }).toBe(4);
    await t.page.waitForTimeout(500);
    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('letter.docx'); await t.at('ready'); await t.work();
    await t.close();
  });

  test('light and dark: each screen fits the window, at most three rows stand under the stage of a phone, and nothing is cut with words 40 percent longer', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser), back = () => t.page.evaluate(() => { for (const [node, data] of window.words) node.data = data; });
    const keep = () => t.page.evaluate(() => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); window.words = []; while (walk.nextNode()) window.words.push([walk.currentNode, walk.currentNode.data]); });
    for (const screen of ['start', 'unread', 'ready', 'result']) {
      if (screen === 'unread') { await t.give({ name: 'no.docx', buffer: Buffer.from('Dear Mr Almeida') }); await t.at('unread'); }
      if (screen === 'ready') { await t.give('hidden.docx'); await t.at('ready'); }
      if (screen === 'result') await t.work();
      for (const long of [false, true]) {
        if (long) { await keep(); await longer(t.page); }
        for (const [width, height] of [[320, 640], [390, 844], [1024, 540], [1440, 900]]) for (const colorScheme of ['light', 'dark']) {
          await t.page.setViewportSize({ width, height }); await t.page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
          const name = `${screen}, ${width} by ${height}, ${colorScheme}${long ? ', longer words' : ''}`;
          expect.soft(await room(t.page), name).toEqual([]);
          await expect.soft(screen === 'result' ? t.page.getByRole('button', { name: /^Save/ }) : t.main, name).toBeInViewport({ ratio: .99 });
          if (screen === 'ready' && width < 900) expect.soft(await t.page.locator('#tool').evaluate(tool => new Set([...tool.children].filter(e => e.id !== 'stage' && e.checkVisibility()).map(e => Math.round(e.getBoundingClientRect().top))).size), name).toBeLessThanOrEqual(3);
        }
        if (long) await back();
      }
    }
    expect(t.errors).toEqual([]);
    await t.close();
  });
});
