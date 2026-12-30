// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { near, many, openTool, pagesIn, same, sample, textPdf } from '../../kit/pages.page.mjs';
import { unzip } from '../../kit/zip.ts';

const CORAL = [235, 98, 85], GREEN = [42, 157, 143], BLUE = [69, 123, 157], YELLOW = [233, 196, 106];
export default ({ test, expect, serve, room, longer }) => test.describe('converter/join-pdf', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'join-pdf', expect, ...more });
  const files = bytes => [...unzip(new Uint8Array(bytes))].map(([name, data]) => ({ name, bytes: Buffer.from(data) }));

  test('join: two files in their order, with their own sizes and turns, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser), n = t.asked.length;
    await t.give('letter.pdf', 'sums.pdf'); await t.at('ready');
    await expect(t.tiles).toHaveCount(5);
    await expect(t.said).toHaveText('5 pages');
    await expect(t.note).toContainText('letter.pdf and 1 more');
    await expect(t.note).toContainText('Lost: The form: what is filled in stays to be read, and nobody can change it. The list of chapters. Links from page to page. The title and the author in the file.');
    await t.work();
    await expect(t.page.locator('.result .data')).toContainText('PDF, 5 pages');
    const { name, bytes } = await t.save();
    expect(name).toBe('letter-joined.pdf');
    expect(await pagesIn(bytes)).toEqual([{ size: [595, 842], turn: 0 }, { size: [420, 300], turn: 0 }, { size: [842, 595], turn: 90 }, { size: [612, 792], turn: 0 }, { size: [612, 792], turn: 0 }]);
    for (const [i, c] of (await t.look(bytes, [[0, .5, .1], [1, .5, .1], [2, .9, .5], [3, .5, .8], [4, .5, .5]])).entries()) near(expect, c, [CORAL, GREEN, YELLOW, BLUE, [255, 255, 255]][i]);
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('order, turn, take out and take back by key alone; the new file is as the strip shows it', async ({ browser }) => {
    const t = await open(browser), key = k => t.page.keyboard.press(k);
    await t.give('letter.pdf'); await t.at('ready');
    await t.tick(1).focus();
    await key('Alt+ArrowRight');
    await expect(t.said).toHaveText('Page 1 is page 2 now');
    await expect(t.tick(2), 'the focus goes with the page').toBeFocused();
    await key('r'); await expect(t.said).toHaveText('Page 2 is turned to the right');
    await key('ArrowRight'); await key('Delete');
    await expect(t.said).toHaveText('Page 3 is out, 2 are left');
    await key('Control+z'); await expect(t.said).toHaveText('The last step is taken back');
    await expect(t.tiles).toHaveCount(3);
    await t.main.focus(); await key('Enter'); await t.at('result');
    await expect(t.page.getByRole('button', { name: 'Save PDF' })).toBeFocused();
    const { name, bytes } = await t.save();
    expect(name).toBe('letter-new.pdf');
    expect(await pagesIn(bytes)).toEqual([{ size: [420, 300], turn: 0 }, { size: [842, 595], turn: 90 }, { size: [842, 595], turn: 90 }]);
    // the page that was turned to the right has its head at the right
    near(expect, (await t.look(bytes, [[1, .95, .5]]))[0], CORAL);
    await t.close();
  });

  test('order, turn and take out by finger: the grip takes a page, a press ticks it, and the buttons do the rest', async ({ browser }) => {
    const t = await open(browser, { hasTouch: true, isMobile: true }), touch = await t.context.newCDPSession(t.page), middle = async l => { const b = await l.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    await t.give('letter.pdf'); await t.at('ready');
    const from = await middle(t.tiles.nth(2).locator('[data-el="grip"]')), first = await t.tiles.nth(0).boundingBox(), to = { x: first.x + 4, y: first.y + 40 };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
    for (let i = 1; i <= 8; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(t.said).toHaveText('Page 3 is page 1 now');
    await t.tiles.nth(1).tap(); await expect(t.said).toHaveText('1 of 3 ticked');
    await t.tool('left').tap(); await expect(t.said).toHaveText('Page 2 is turned to the left');
    await t.tool('later').tap(); await expect(t.said).toHaveText('Page 2 is page 3 now');
    await t.tiles.nth(2).tap(); await t.tiles.nth(1).tap();
    await t.tool('delete').tap(); await expect(t.said).toHaveText('Page 2 is out, 2 are left');
    await t.main.tap(); await t.at('result');
    const { bytes } = await t.save();
    expect(await pagesIn(bytes)).toEqual([{ size: [842, 595], turn: 90 }, { size: [842, 595], turn: 270 }]);
    near(expect, (await t.look(bytes, [[1, .05, .5]]))[0], CORAL);
    await t.close();
  });

  test('split: the ticked pages, a cut at each tick, and each page; what is still to do is said', async ({ browser }) => {
    const t = await open(browser);
    await t.give('letter.pdf', 'sums.pdf'); await t.at('ready');
    await t.goal('Ticked pages');
    await expect(t.note).toContainText('Tick the pages that you want in the new PDF.'); await expect(t.main).toBeDisabled();
    await t.goal('Cut at ticks');
    await expect(t.note).toContainText('Tick each page where a new PDF begins.'); await expect(t.main).toBeDisabled();
    await t.tick(3).check(); await t.tick(4).check();
    await expect(t.note).toContainText('3 PDFs, in one ZIP.');
    await t.work();
    let { name, bytes } = await t.save(), all = files(bytes);
    expect(name).toBe('letter-split.zip');
    expect(all.map(f => f.name)).toEqual(['letter-1.pdf', 'letter-2.pdf', 'letter-3.pdf']);
    expect(await Promise.all(all.map(async f => (await pagesIn(f.bytes)).length))).toEqual([2, 1, 2]);
    await t.give('letter.pdf'); await t.at('ready');
    await expect(t.tiles, 'after a result a new file begins anew').toHaveCount(3);
    await t.goal('Ticked pages'); await t.tick(2).check(); await expect(t.note).toContainText('One PDF with 1 page.');
    await t.work();
    ({ name, bytes } = await t.save());
    expect([name, (await pagesIn(bytes)).map(p => p.size)]).toEqual(['letter-new.pdf', [[420, 300]]]);
    await t.give('letter.pdf'); await t.at('ready'); await t.goal('Each page'); await t.work();
    all = files((await t.save()).bytes);
    expect(all).toHaveLength(3);
    await t.close();
  });

  test('a password, a guard against changes, a broken file, another kind: it says so, and what is good still goes', async ({ browser }) => {
    const t = await open(browser), leaf = t.page.locator('#leaf'), whole = sample('join-pdf', 'letter.pdf');
    for (const [file, says] of [['locked.pdf', /locked with a password/], ['guarded.pdf', /protected against changes/], [{ name: 'cut.pdf', buffer: Buffer.from('%PDF-1.7\nnothing more') }, /This PDF is broken/], [{ name: 'a.pdf', buffer: Buffer.alloc(0) }, /This file is empty/], [{ name: 'a.pdf', buffer: Buffer.from('Dear Mr Almeida') }, /This is no PDF/], [{ name: 'a.pdf', buffer: Buffer.from('\x89PNG\r\n\x1a\n', 'latin1') }, /Inside, this file is PNG/]]) {
      await t.give(file); await expect(leaf).toContainText(says); await t.at('unread');
      await expect(t.page.locator('#live')).toContainText('hikite cannot open this file.');
      await expect(t.main).toHaveText('Choose another');
    }
    await t.give('sums.pdf', 'locked.pdf'); await t.at('ready');
    await expect(t.note).toContainText('Not in it: locked.pdf. This PDF is locked with a password');
    await expect(t.tiles).toHaveCount(2);
    // half of a file: the engine finds what is there, or it says that it is broken; it never hangs
    await t.give({ name: 'half.pdf', buffer: whole.subarray(0, whole.length >> 1) });
    await expect(t.main).toBeEnabled({ timeout: 20_000 });
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a hundred pages: they stand there, a number sends one to its place, and the new file has them all', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser);
    await t.give({ name: 'long.pdf', buffer: await many(100) }); await t.at('ready');
    await expect(t.tiles).toHaveCount(100);
    await t.tick(1).check();
    await t.page.getByLabel('To place').fill('100'); await t.tool('go').click();
    await expect(t.said).toHaveText('Page 1 is page 100 now');
    await t.work();
    const pages = await pagesIn((await t.save()).bytes);
    expect([pages.length, pages[0].size, pages[99].size]).toEqual([100, [595, 842], [420, 300]]);
    await t.close();
  });

  test('more than 500 pages do not come in at one time, and that is said', async ({ browser }) => {
    const t = await open(browser);
    await t.give({ name: 'book.pdf', buffer: await many(501) });
    await expect(t.page.locator('#leaf')).toContainText('This file has 501 pages, and hikite takes 500 at one time.', { timeout: 30_000 });
    await t.give({ name: 'half.pdf', buffer: await many(300) }); await t.at('ready');
    await t.give({ name: 'more.pdf', buffer: await many(300) }); await expect(t.note).toContainText('Not in it: more.pdf. hikite takes 500 pages at one time, and with this file they are 600.');
    await t.tool('every').click(); await t.tool('delete').click();
    await t.give({ name: 'more.pdf', buffer: await many(300) }); await expect(t.tiles, 'what is taken out does not count').toHaveCount(300);
    await t.close();
  });

  test('all pages taken out: nothing can be made, and Undo brings them back', async ({ browser }) => {
    const t = await open(browser);
    await t.give('sums.pdf'); await t.at('ready');
    await t.tool('every').click(); await t.tool('delete').click();
    await expect(t.page.getByText('No page is left. Undo brings them back.')).toBeVisible();
    await expect(t.main).toBeDisabled();
    await t.tool('undo').click(); await expect(t.tiles).toHaveCount(2); await expect(t.main).toBeEnabled();
    await t.close();
  });

  test('a result with a page that is empty, or with a page too few, is found and not kept', async ({ browser }) => {
    for (const code of [`const own = self.postMessage.bind(self); self.postMessage = m => own(m.made ? { made: new Blob([Uint8Array.from(atob('${(await many(3, () => [595, 842])).toString('base64')}'), c => c.charCodeAt(0))], { type: 'application/pdf' }) } : m);\n`, `const own = self.postMessage.bind(self); self.postMessage = m => own(m.made ? { made: new Blob(['%PDF-1.7']) } : m);\n`]) {
      const t = await open(browser, { worker: code });
      await t.give('letter.pdf'); await t.at('ready'); await t.main.click();
      await expect(t.page.getByText('The new file was not right when it was opened again, so it is not kept. The original is not changed.')).toBeVisible({ timeout: 20_000 });
      await t.at('ready');
      await expect(t.page.getByRole('button', { name: /^Save/ })).toHaveCount(0);
      await t.close();
    }
  });

  test('a blank page in the place of a page of text is found too', async ({ browser }) => {
    const blank = (await textPdf([''])).toString('base64'), t = await open(browser, { worker: `const own = self.postMessage.bind(self); self.postMessage = m => own(m.made ? { made: new Blob([Uint8Array.from(atob('${blank}'), c => c.charCodeAt(0))], { type: 'application/pdf' }) } : m);\n` });
    // a page full of words, one line, and one line in a weak grey
    for (const lines of [Array(45).fill('All the words of this line are here to be read'), ['One line'], ['/weak One line']]) {
      await t.give({ name: 'text.pdf', buffer: await textPdf(lines) }); await expect(t.main).toBeEnabled(); await t.at('ready');
      if (await t.tiles.count() > 1) { await t.tick(1).check(); await t.tool('delete').click(); }
      await t.main.click();
      await expect(t.page.getByText('The new file was not right when it was opened again')).toBeVisible({ timeout: 20_000 });
    }
    await t.close();
  });

  test('forms whose words are not drawn in the file go through the check, and their words are in the new one', async ({ browser }) => {
    const t = await open(browser);
    await t.give('form.pdf'); await t.at('ready');
    await t.tick(2).check(); await t.tool('right').click();
    await t.work();
    const { bytes } = await t.save();
    expect(await pagesIn(bytes)).toHaveLength(5);
    // the ink of a word is not the white of an empty field
    const dots = Array.from({ length: 60 }, (_, i) => [0, .12 + i * .002, 1 - 522 / 842]);
    expect((await t.look(bytes, dots)).some(c => c[0] < 160)).toBe(true);
    await t.close();
  });

  test('a file that is added while others are read joins them', async ({ browser }) => {
    const t = await open(browser);
    await t.page.evaluate(() => { const own = Blob.prototype.arrayBuffer; Blob.prototype.arrayBuffer = async function () { await new Promise(ok => setTimeout(ok, 250)); return own.call(this); }; });
    await t.give('letter.pdf', 'sums.pdf'); await t.at('reading');
    await t.give({ name: 'third.pdf', buffer: await textPdf(['third']) });
    await t.at('ready');
    await expect(t.tiles).toHaveCount(6);
    await expect(t.note).toContainText('letter.pdf and 2 more');
    await t.close();
  });

  test('a file that is dropped on the bar comes in, and the browser does not leave the page', async ({ browser }) => {
    const t = await open(browser);
    await t.page.evaluate(b => { const data = new DataTransfer(); data.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], 'dropped.pdf')); for (const type of ['dragover', 'drop']) document.querySelector('header').dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data })); }, sample('join-pdf', 'sums.pdf').toString('base64'));
    await t.at('ready'); await expect(t.note).toContainText('dropped.pdf');
    await t.close();
  });

  test('the editor shows "Join and split" too, and the next step goes on with the new file', async ({ browser }) => {
    const t = await open(browser);
    await t.page.evaluate(() => localStorage.setItem('hikite.closed', '{"free":true}'));
    await t.page.goto(`${site.origin}/editor.html#pdf`, { waitUntil: 'networkidle' });
    await t.page.getByRole('link', { name: 'Join and split' }).click();
    await expect(t.page).toHaveURL(/\/join-pdf\/$/);
    await t.give('sums.pdf'); await t.at('ready'); await t.work();
    await t.page.getByRole('button', { name: 'Turn it into JPEG, PNG or another' }).click();
    await expect(t.page).toHaveURL(/\/pdf-to-pictures\//);
    await t.at('ready');
    await expect(t.note).toContainText('sums-new.pdf');
    await expect(t.tiles).toHaveCount(2);
    await t.close();
  });

  same({ test, expect, room, longer }, 'join-pdf', () => site, { files: ['letter.pdf', 'sums.pdf'], goal: 'One PDF' });
});
