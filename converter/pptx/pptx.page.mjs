// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share. The logic and the hard files are tested in pptx.test.ts, in node.
import { openTool, sample } from '../../kit/pages.page.mjs';
import { unzip } from '../../kit/zip.ts';

export default ({ test, expect, serve, room, longer }) => test.describe('converter/pptx', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'pptx', expect, ...more });
  const lost = t => t.page.locator('#leaf .why'), said = t => t.page.locator('#way [data-el="said"]');
  /** The words of all pages of a PDF, as pdf.js reads them. */
  const wordsIn = (t, bytes) => t.page.evaluate(async b => {
    const at = performance.getEntriesByType('resource').map(r => r.name).find(n => /pdf\.min-.*\.mjs$/.test(n)), lib = await import(at), doc = await lib.getDocument({ data: Uint8Array.from(atob(b), c => c.charCodeAt(0)), verbosity: 0 }).promise;
    let words = '';
    for (let n = 1; n <= doc.numPages; n++) words += (await (await doc.getPage(n)).getTextContent()).items.map(i => i.str).join('');
    return words;
  }, bytes.toString('base64'));

  test('the three files of the test and a hard one: checked, saved, a cut picture stays cut, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser), n = t.asked.length;
    const make = async (file, goal) => { await t.give(file); await t.at('ready'); await t.goal(goal); await t.work(); await expect(t.page.locator('.result .said')).toContainText('Opened and checked. The original is not changed.'); return t.save(); };
    const japanese = await make('japanese.pptx', 'PDF');
    expect((await wordsIn(t, japanese.bytes)).replace(/\s/g, ''), 'a drawn word is found as a word, the reader puts a space between two').toContain('ゾルゲと尾崎、淡々と最期');
    expect((await make('chart.pptx', 'HTML')).bytes.toString()).toMatch(/1st Qtr<\/p><\/td><td><p dir="auto">8\.2/);
    expect((await make('diagram.pptx', 'TXT')).bytes.toString()).toContain('- abc\n- def\n- ghi');
    const md = await make('hard.pptx', 'MD');
    expect(md.name).toBe('hard.zip');
    expect([...unzip(new Uint8Array(md.bytes)).keys()]).toEqual(['hard.md', 'pictures/1.png', 'pictures/2.png']);
    // the picture was cut to its green third: no red and no blue dot is in the new file
    const dots = await t.page.evaluate(async b => {
      const map = await createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))])), on = new OffscreenCanvas(map.width, map.height).getContext('2d');
      on.drawImage(map, 0, 0);
      const all = on.getImageData(0, 0, map.width, map.height).data;
      return { size: [map.width, map.height], other: all.filter((v, i) => i % 4 !== 1 && i % 4 !== 3 && v > 40).length };
    }, Buffer.from(unzip(new Uint8Array(md.bytes)).get('pictures/2.png')).toString('base64'));
    expect(dots).toEqual({ size: [100, 100], other: 0 });
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('what does not go is said, after Stop one goes on, and once used it works with no network', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' }), kept = () => t.page.evaluate(async () => { const all = new Set(); for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) { const [, name] = /(pdfmake|Liberation|pdf\.worker)/.exec(r.url) ?? []; if (name) all.add(name); } return all.size; });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.page.reload({ waitUntil: 'networkidle' });
    expect([await kept(), t.asked.filter(u => /pdfmake|Liberation|pdf\.min/.test(u))], 'a first visit gets no engine').toEqual([0, []]);
    for (const [name, buffer, says] of [['a.pptx', Buffer.from('Dear all'), /This is no PPTX/], ['a.pptx', sample('pptx', 'hard.pptx').subarray(0, 4000), /This PPTX is broken/], ['a.ppt', Buffer.from('d0cf11e0a1b11ae1', 'hex'), /old PowerPoint/]]) {
      await t.give({ name, buffer }); await expect(t.page.locator('#leaf')).toContainText(says); await t.at('unread');
    }
    await t.give('hard.pptx'); await t.at('ready');
    for (const part of ['1 hidden slide: it stays out', 'The notes of the speaker, on 1 slide: they stay out', 'Dates, footers and slide numbers', 'The look of the slides']) await expect(lost(t)).toContainText(part);
    await t.page.locator('#main').click({ noWaitAfter: true }); await t.page.evaluate(() => document.getElementById('stop').click());
    await t.at('ready'); await expect(said(t)).toContainText('Stopped. The original is not changed.');
    await t.work(); expect((await t.save()).name).toBe('hard.pdf');
    await expect.poll(kept, { timeout: 20_000 }).toBe(3);
    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('hard.pptx'); await t.at('ready'); await t.work();
    await t.close();
    // a writing that never ends is stopped after the same two minutes as a reading: the clock is put forward, nothing is waited for
    const stuck = await open(browser, { worker: "const own = self.postMessage.bind(self); self.postMessage = d => { if (!d.done) own(d); };\n" });
    await stuck.page.clock.install(); await stuck.page.reload(); await expect(stuck.main).toBeVisible();
    await stuck.give('chart.pptx'); await stuck.at('ready'); await stuck.goal('TXT'); await stuck.main.click(); await stuck.at('working');
    await stuck.page.clock.fastForward(121_000);
    await expect(said(stuck)).toContainText('two minutes'); await stuck.at('ready');
    await stuck.close();
  });

  test('light and dark: each screen fits the window, and nothing is cut with words 40 percent longer', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser), back = () => t.page.evaluate(() => { for (const [node, data] of window.words) node.data = data; });
    const keep = () => t.page.evaluate(() => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); window.words = []; while (walk.nextNode()) window.words.push([walk.currentNode, walk.currentNode.data]); });
    for (const screen of ['start', 'ready', 'result']) {
      if (screen === 'ready') { await t.give('hard.pptx'); await t.at('ready'); }
      if (screen === 'result') await t.work();
      for (const long of [false, true]) {
        if (long) { await keep(); await longer(t.page); }
        for (const [width, height] of [[320, 640], [390, 844], [1024, 540], [1440, 900]]) for (const colorScheme of ['light', 'dark']) {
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
