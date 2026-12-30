// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import * as lib from '../../kit/pdf-lib/pdf-lib.esm.min.js';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));

export default ({ test, expect, serve, room, longer, buildTools }) => test.describe('editor/fill-pdf', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  /** `quiet`: waits until nothing is fetched any more, for a test that counts it. Else the page is ready when its code has run, which gives the row of keys its face. */
  const READY = page => page.locator('#row[data-face]').waitFor({ state: 'attached' });
  async function open(browser, { quiet = false, ...more } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), asked = [], errors = [];
    page.on('filechooser', () => {}); page.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${site.origin}/fill-pdf/`, { waitUntil: quiet ? 'networkidle' : 'load' }); await READY(page);
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 25_000 }), press = name => page.getByRole('button', { name, exact: true }).click();
    return {
      page, asked, errors, at, press, main: page.locator('#main'),
      give: (name, buffer = sample(name)) => page.locator('#pick').setInputFiles({ name, buffer, mimeType: '' }),
      /** One of the tools. On a phone they stand in the row again when what was on is done. */
      async tool(name) { const done = page.locator('#close'); if (await done.isVisible()) await done.click(); await press(name); },
      /** Draws a name with the finger or the mouse on the paper of the signature. */
      async sign() { const r = await page.locator('#ink [data-el="paper"]').boundingBox(), to = (x, y) => [r.x + x * r.width, r.y + y * r.height]; await page.mouse.move(...to(.15, .6)); await page.mouse.down(); for (const p of [[.25, .3], [.3, .65], [.45, .4], [.5, .7], [.85, .5]]) await page.mouse.move(...to(...p), { steps: 6 }); await page.mouse.up(); },
      /** A press on the page, in its points from the left upper corner. */
      async spot(x, y, touch = false) { await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))); /* the page has the room that the row under it left */ const p = await page.evaluate(([x, y]) => { const r = document.getElementById('over').getBoundingClientRect(), [, , w, h] = document.getElementById('marks').getAttribute('viewBox').split(' '); return [r.x + x * r.width / w, r.y + y * r.height / h]; }, [x, y]); await (touch ? page.touchscreen.tap(...p) : page.mouse.click(...p)); },
      async make() { await press('Make the PDF'); await at('result'); const [d] = await Promise.all([page.waitForEvent('download'), press('Save PDF')]); return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) }; },
      close: () => context.close(),
    };
  }
  /** The fields of a file by name: value and state, as the file has them. */
  async function read(bytes) {
    const doc = await lib.PDFDocument.load(bytes, { updateMetadata: false }), key = lib.PDFName.of, out = {};
    for (const [, one] of doc.context.enumerateIndirectObjects()) if (one instanceof lib.PDFDict && one.has(key('T'))) { const v = one.lookup(key('V')); out[one.lookup(key('T')).decodeText()] = { v: v?.decodeText?.() ?? '', as: String(one.get(key('AS')) ?? ''), dict: one }; }
    return { doc, out, key };
  }

  test('a first visit fetches no engine, also not for the offline store; from its first use on a form opens and is written with no network', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow', quiet: true }), all = []; t.page.context().on('request', r => all.push(r.url()));
    const heavy = list => list.filter(u => /pdf\.min|pdf\.worker|pdf-lib|openjpeg|jbig2|Foxit|Liberation/.test(u));
    const kept = () => t.page.evaluate(async () => (await Promise.all((await caches.keys()).map(async n => (await (await caches.open(n)).keys()).map(r => r.url)))).flat());
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    expect((await kept()).length, 'the shell is there').toBeGreaterThan(5);
    expect([heavy([...t.asked, ...all]), heavy(await kept())]).toEqual([[], []]);
    await t.give('fields.pdf');
    await t.at('ready');
    await expect.poll(async () => heavy(await kept()).length).toBe(8);
    await t.page.context().setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('fields.pdf');
    await t.at('ready');
    await t.press('First field'); await t.page.keyboard.insertText('Ana'); await t.press('Done');
    expect((await t.make()).bytes.subarray(0, 5).toString()).toBe('%PDF-');
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a form with fields, by finger on a phone: text with Polish letters, a choice, ticks; saved, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser, { hasTouch: true, isMobile: true, quiet: true }), before = sample('fields.pdf'), n = t.asked.length;
    expect(t.asked.some(u => /pdf\.|pdf-lib|Liberation/.test(u)), 'no engine comes with the page').toBe(false);
    await t.give('fields.pdf');
    await t.at('ready');
    await expect(t.main).toBeDisabled();
    await t.page.getByRole('button', { name: 'First field' }).tap();
    await t.page.keyboard.insertText('Łucja Conceição');
    await t.page.keyboard.press('Enter');
    await expect(t.page.getByRole('textbox', { name: 'Street' })).toBeFocused();
    await t.press('Next'); await t.page.keyboard.insertText('1900-123');
    await t.press('Next'); await t.page.getByLabel('Town').selectOption('Porto');
    await t.press('Done');
    await t.spot(178, 242, true); // the box of "Novels"
    await expect(t.page.getByRole('button', { name: 'Ticked' })).toHaveAttribute('aria-pressed', 'true');
    await t.spot(288, 272, true); // "Plastic"
    const { name, bytes } = await t.make(), { out, doc } = await read(bytes);
    expect(name).toBe('fields-filled.pdf');
    expect(doc.getPageCount()).toBe(2);
    expect([out['person.name'] ?? out.name, out.town].map(f => f.v)).toEqual(['Łucja Conceição', 'Porto']);
    expect([out['read.novels'] ?? out.novels, out['read.comics'] ?? out.comics].map(f => f.as)).toEqual(['/Yes', '/Off']);
    expect(out.card.v).toBe('plastic');
    expect(bytes.length, 'only the letters that are used go into the file').toBeLessThan(before.length + 25_000);
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a form with only lines: a text stands where one pressed, also next to another one, and the letters go into it', async ({ browser }) => {
    const t = await open(browser);
    await t.give('lines.pdf');
    await t.at('ready');
    for (const [words, y] of [['Rua do Açúcar 12', 115], ['Rwanda road +0', 149], ['Αθήνα София', 183]]) { await t.tool('Text'); await t.spot(134, y); await t.page.keyboard.type(words); }
    await t.tool('Tick'); await t.spot(61, 252);
    await t.tool('Tick'); await t.spot(61, 276); await t.page.getByRole('radio', { name: 'Cross' }).click();
    const boxes = await t.page.locator('#desk [data-el="box"]').evaluateAll(all => all.map(b => [b.ariaLabel, b.dataset.turn, Math.round(Number(b.dataset.y) + Number(b.dataset.high) / 2)]));
    expect(boxes.map(b => b.slice(0, 2))).toEqual([['Rua do Açúcar 12', '0'], ['Rwanda road +0', '0'], ['Αθήνα София', '0'], ['A tick', '0'], ['A cross', '0']]);
    for (const [i, y] of [115, 149, 183, 252, 276].entries()) expect(Math.abs(boxes[i][2] - y)).toBeLessThan(3);
    await t.make();
    await expect(t.page.locator('.result .lost')).toHaveText('Nothing is lost.');
    await t.press('Change it again');
    await t.at('ready');
    await expect(t.page.locator('#desk [data-el="box"]')).toHaveCount(5);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('by finger: three quick ticks are three ticks and come no nearer; with the keyboard up one still reads the field', async ({ browser }) => {
    const t = await open(browser, { hasTouch: true, isMobile: true });
    await t.give('fields.pdf'); await t.at('ready');
    for (const x of [178, 288, 398]) await t.spot(x, 242, true);
    await expect(t.page.locator('#marks path')).toHaveCount(3);
    await expect(t.page.getByRole('button', { name: 'Smaller', exact: true })).toHaveAttribute('aria-disabled', 'true');
    await t.spot(350, 122, true);
    await expect(t.page.locator('#one')).toBeFocused();
    await t.page.setViewportSize({ width: 390, height: 500 }); // as a browser does it for the keyboard
    await expect(t.page.getByRole('button', { name: 'Text' })).toBeHidden();
    await expect.poll(() => t.page.evaluate(() => document.getElementById('over').getBoundingClientRect().width / 595)).toBeGreaterThan(.8);
    const [spot, view] = [await t.page.locator('.now .spot').boundingBox(), await t.page.locator('#view').boundingBox()];
    expect(spot.y).toBeGreaterThanOrEqual(view.y); expect(spot.y + spot.height).toBeLessThanOrEqual(view.y + view.height);
    await t.page.keyboard.press('Enter');
    await expect(t.page.getByRole('textbox', { name: 'Street' })).toBeFocused();
    await t.close();
  });

  test('letters typed on a box go into it, and never turn it', async ({ browser }) => {
    const t = await open(browser);
    await t.give('lines.pdf'); await t.at('ready');
    await t.press('Text');
    const box = t.page.locator('#desk [data-el="box"]');
    await box.focus(); await t.page.keyboard.type('Rory r');
    await expect(box).toHaveAttribute('aria-label', 'Rory r');
    await expect(box).toHaveAttribute('data-turn', '0');
    await t.tool('Tick'); await box.last().focus(); await t.page.keyboard.press('r');
    await expect(box.last()).toHaveAttribute('data-turn', '0');
    await t.close();
  });

  test('a turned page: the picture of a field has the sides of the field, as the file has them', async ({ browser }) => {
    const t = await open(browser);
    await t.give('turned.pdf'); await t.at('ready');
    await t.press('First field'); await t.page.keyboard.type('Conceicao');
    const { out, key } = await read((await t.make()).bytes), field = (out['person.name'] ?? out.name).dict;
    const four = a => a.asArray().map(v => v.asNumber()), [a, b, c, d] = four(field.lookup(key('Rect'))), box = four(field.lookup(key('AP')).lookup(key('N')).dict.lookup(key('BBox')));
    expect(box.slice(2).map(Math.round)).toEqual([c - a, d - b].map(Math.round));
    await t.close();
  });

  test('what does not go is said in plain words, with a way on, and the next file works', async ({ browser }) => {
    const t = await open(browser), form = sample('fields.pdf'), leaf = t.page.locator('#leaf');
    for (const [name, bytes, says] of [
      ['locked.pdf', sample('dd-0293-locked.pdf'), /locked against changes/], ['password.pdf', sample('password.pdf'), /opens only with a password/], ['xfa.pdf', sample('xfa-only.pdf'), /only Adobe Reader shows \(XFA\)/],
      ['cut.pdf', form.subarray(0, form.length >> 1), /broken/], ['head.pdf', form.subarray(0, 40), /broken/], ['noise.pdf', Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(40_000, 'x9 0 obj<<')]), /broken/],
      ['letter.pdf', Buffer.from('Dear Mr Almeida'), /Inside, this file is no PDF/], ['nothing.pdf', Buffer.alloc(0), /This file is empty/],
    ]) {
      await t.give(name, bytes);
      await expect(leaf, name).toContainText(name);
      await expect(leaf, name).toContainText(says);
      await t.at('unread');
      await expect(t.main).toHaveText('Choose another');
    }
    await t.give('fields.pdf');
    await t.at('ready');
    await t.close();
  });

  test('an office form with a second form inside (XFA): what is lost is said before, and the cells take one letter each', async ({ browser }) => {
    const t = await open(browser);
    await t.give('va-21-0966.pdf');
    await t.at('ready');
    await expect(t.page.locator('#notes')).toContainText('Lost: the second form inside it (XFA)');
    await expect(t.page.locator('#notes')).toContainText('The place for a certified signature stays empty.');
    await t.press('First field');
    await t.page.keyboard.type('123');
    await expect(t.page.locator('#one'), 'no more than the form lets in').toHaveValue('12');
    await expect(t.page.getByText('No more than 2 letters go in here.')).toBeVisible();
    await expect(t.page.locator('.now text')).toHaveText(['1', '2']);
    const { bytes } = await t.make(), { doc, key } = await read(bytes);
    await expect(t.page.locator('.result .lost')).toContainText('Lost: The second form inside it (XFA)');
    expect(doc.catalog.lookup(key('AcroForm')).has(key('XFA'))).toBe(false);
    await t.close();
  });

  test('a digital signature: said before that it holds no more', async ({ browser }) => {
    const t = await open(browser);
    await t.give('signed.pdf');
    await t.at('ready');
    await expect(t.page.locator('#notes')).toContainText('Lost: the digital signature in it');
    await t.close();
  });

  test('a long text gets smaller letters, and one that is too long says that its end is cut, before and after', async ({ browser }) => {
    const t = await open(browser), size = () => t.page.locator('.now text').first().evaluate(e => Number(e.getAttribute('font-size')));
    await t.give('fields.pdf'); await t.at('ready');
    await t.page.locator('[data-id]').first().waitFor();
    for (let i = 0; i < 10; i++) await t.press(i ? 'Next' : 'First field');
    await expect(t.page.getByLabel('Why do you want a card?')).toBeFocused();
    await t.page.keyboard.insertText('I read.'); const large = await size();
    await t.page.keyboard.insertText(' Every evening, on the balcony, until it is dark.'.repeat(24));
    expect(await size()).toBeLessThan(large);
    await expect(t.page.getByText('the end is cut off')).toBeHidden();
    await t.page.keyboard.insertText(' Every evening, on the balcony, until it is dark.'.repeat(80));
    await expect(t.page.getByText('Too long: the end is cut off on the page.')).toBeVisible();
    await t.make();
    await expect(t.page.locator('.result .lost')).toContainText('Lost: The end of a text');
    await t.close();
  });

  test('letters that the typeface has not: said at once, and no PDF is made without them', async ({ browser }) => {
    const t = await open(browser);
    await t.give('fields.pdf'); await t.at('ready');
    await t.press('First field'); await t.page.keyboard.insertText('Ana 漢字');
    await expect(t.page.getByText('hikite cannot write these: 漢 字')).toBeVisible();
    await t.press('Done'); await t.press('Make the PDF');
    await t.at('ready');
    await expect(t.page.locator('#one')).toBeFocused();
    await t.page.locator('#one').fill('Ana');
    await t.make();
    await t.close();
  });

  test('a choice in letters that the typeface has not: said under the list, and no PDF is made with it', async ({ browser }) => {
    const { doc, out, key } = await read(sample('fields.pdf')), t = await open(browser);
    out.town.dict.set(key('Opt'), doc.context.obj(['Lisboa', '中文'].map(v => lib.PDFHexString.fromText(v))));
    await t.give('list.pdf', Buffer.from(await doc.save({ updateFieldAppearances: false }))); await t.at('ready');
    await t.press('First field'); for (let i = 0; i < 3; i++) await t.press('Next');
    await t.page.getByLabel('Town').selectOption('中文');
    await expect(t.page.getByText('hikite cannot write these: 中 文')).toBeVisible();
    await t.press('Done'); await t.press('Make the PDF'); await t.at('ready');
    await expect(t.page.getByLabel('Town')).toBeFocused();
    await t.close();
  });

  test('all by key: a field, a tick, a text that is moved with the arrows, undo and redo', async ({ browser }) => {
    const t = await open(browser), key = t.page.keyboard, box = t.page.locator('#desk [data-el="box"]');
    await t.give('fields.pdf'); await t.at('ready');
    await t.page.getByRole('button', { name: 'First field' }).focus(); await key.press('Enter');
    await key.type('Marta'); await key.press('Enter');
    await expect(t.page.getByRole('textbox', { name: 'Street' })).toBeFocused();
    await t.page.getByRole('button', { name: 'Done' }).focus(); await key.press('Enter');
    await t.page.getByRole('button', { name: 'Text' }).focus(); await key.press('Enter');
    await key.type('by hand');
    await box.focus(); const x = Number(await box.getAttribute('data-x'));
    await key.press('ArrowRight'); await expect(box).toHaveAttribute('data-x', String(x + 10));
    await key.press('Control+z'); await expect(box).toHaveAttribute('data-x', String(x));
    await expect(t.page.getByText('Undone: The place')).toBeVisible();
    await key.press('Control+Shift+z'); await expect(box).toHaveAttribute('data-x', String(x + 10));
    await key.press('Delete'); await expect(box).toHaveCount(0);
    await t.press('Undo'); await expect(box).toHaveAttribute('aria-label', 'by hand');
    for (let i = 0; i < 4; i++) await t.press('Undo');
    await expect(box).toHaveCount(0);
    await expect(t.main, 'nothing is filled in any more').toBeDisabled();
    await t.press('Redo'); await expect(t.page.locator('#one')).toHaveValue('Marta');
    await t.close();
  });

  test('a form that leaves the drawing of its words to the reader: what was in it is still seen', async ({ browser }) => {
    const { doc, out, key } = await read(sample('fields.pdf'));
    doc.catalog.lookup(key('AcroForm')).set(key('NeedAppearances'), doc.context.obj(true)); out.town.dict.delete(key('AP'));
    const t = await open(browser);
    await t.give('plain.pdf', Buffer.from(await doc.save({ updateFieldAppearances: false }))); await t.at('ready');
    await t.press('First field'); await t.page.keyboard.type('Ana');
    const after = await read((await t.make()).bytes);
    expect(after.out.town.dict.has(key('AP'))).toBe(true);
    expect(after.out.town.v).toBe('Lisboa');
    expect(after.doc.catalog.lookup(key('AcroForm')).has(key('NeedAppearances'))).toBe(false);
    out.town.dict.set(key('V'), lib.PDFHexString.fromText('漢字')); out.town.dict.delete(key('I'));
    await t.give('far.pdf', Buffer.from(await doc.save({ updateFieldAppearances: false }))); await expect(t.page.locator('#name')).toHaveText('far.pdf'); await t.at('ready');
    await expect(t.page.locator('#notes'), 'what cannot be drawn is said before').toContainText('Lost: the words of 1 field');
    await t.press('First field'); for (let i = 0; i < 3; i++) await t.press('Next');
    await t.page.getByLabel('Town').selectOption('Faro'); await t.make();
    await expect(t.page.locator('.result .lost'), 'and no more when other words took their place').toHaveText('Nothing is lost.');
    await t.close();
  });

  test('check boxes that share one name: the one that is on is seen, and another one takes its place', async ({ browser }) => {
    const t = await open(browser);
    await t.give('boxes.pdf'); await t.at('ready');
    await expect(t.page.locator('#marks path')).toHaveCount(1);
    await t.spot(247, 85); // "Maybe"
    await expect(t.page.locator('#marks path')).toHaveCount(1);
    const { doc, key } = await read((await t.make()).bytes), states = doc.context.enumerateIndirectObjects().map(([, o]) => o instanceof lib.PDFDict && o.get(key('AS'))).filter(Boolean).map(String);
    expect(states).toEqual(['/Off', '/Off', '/maybe']);
    await t.close();
  });

  test('a list where one can also type: its own words stay, and the words of the list become its values', async ({ browser }) => {
    const t = await open(browser), value = async () => (await read((await t.make()).bytes)).out.land.v;
    await t.give('boxes.pdf'); await t.at('ready');
    for (let i = 0; i < 4; i++) await t.press(i ? 'Next' : 'First field');
    const land = t.page.getByLabel('Country');
    await expect(land).toHaveValue('Malta');
    await land.fill('Łotwa'); expect(await value()).toBe('Łotwa');
    await t.press('Change it again'); // the field that was on is still on
    await land.fill('Polska'); expect(await value()).toBe('PL');
    await t.close();
  });

  test('a second file of the same size: its own page is seen, and not that of the first', async ({ browser }) => {
    const look = p => p.locator('#paper').evaluate(c => c.toDataURL().length), a = await open(browser), b = await open(browser);
    await a.give('boxes.pdf'); await a.at('ready');
    await b.give('va-21-0966.pdf'); await b.at('ready'); await b.give('boxes.pdf'); await expect(b.page.locator('#name')).toHaveText('boxes.pdf'); await b.at('ready');
    expect(await look(b.page)).toBe(await look(a.page));
    await a.close(); await b.close();
  });

  test('a wrong file leaves the form as it was, with all that was written', async ({ browser }) => {
    const t = await open(browser);
    await t.give('fields.pdf'); await t.at('ready'); await t.press('First field'); await t.page.keyboard.type('Ana');
    await t.give('letter.pdf', Buffer.from('Dear'));
    await expect(t.page.locator('#notes')).toContainText('letter.pdf: Inside, this file is no PDF.');
    await t.at('ready'); await expect(t.page.locator('#name')).toHaveText('fields.pdf');
    const { name, bytes } = await t.make();
    expect([name, (await read(bytes)).out['person.name']?.v ?? (await read(bytes)).out.name.v]).toEqual(['fields-filled.pdf', 'Ana']);
    await t.close();
  });

  test('letters that a reader gives back in another form do not stop the work; words from right to left are refused', async ({ browser }) => {
    const t = await open(browser);
    await t.give('lines.pdf'); await t.at('ready');
    await t.press('Text'); await t.page.keyboard.insertText('5 µg μ, ﬁn, 10 Ω Ω, co\u00adop, a\u200bb,\tc');
    await t.make();
    await t.press('Change it again'); await t.tool('Text'); await t.page.keyboard.insertText('שלום');
    await expect(t.page.getByText('hikite cannot write these: ש ל ו ם')).toBeVisible();
    await t.press('Make the PDF'); await t.at('ready');
    await t.close();
  });

  test('two page turns at once: the last one counts; Stop three times is said one time', async ({ browser }) => {
    const t = await open(browser);
    await t.give('many.pdf'); await t.at('ready');
    await t.page.evaluate(() => { const p = document.getElementById('page'); for (const v of [90, 2]) { p.value = v; p.dispatchEvent(new Event('change', { bubbles: true })); } });
    await t.page.waitForTimeout(500);
    await expect(t.page.locator('#view')).toHaveAttribute('aria-label', 'many.pdf, page 2 of 120');
    await t.press('Text'); await t.page.keyboard.type('x');
    for (let i = 0; i < 3; i++) { await t.page.evaluate(() => { document.getElementById('main').click(); document.getElementById('stop').click(); }); await t.at('ready'); }
    await expect(t.page.getByText('Stopped. The original is not changed.').and(t.page.locator('li'))).toHaveCount(1);
    await t.close();
  });

  test('many pages: the last one is reached by its number, and a text goes on it alone', async ({ browser }) => {
    const t = await open(browser);
    await t.give('many.pdf'); await t.at('ready');
    await t.press('Page 1'); await t.page.getByRole('spinbutton', { name: 'Page' }).fill('120'); await t.page.keyboard.press('Enter');
    await expect(t.page.locator('#view')).toHaveAttribute('aria-label', 'many.pdf, page 120 of 120');
    await t.tool('Text'); await t.page.keyboard.type('Here');
    const { bytes } = await t.make(), { doc, key } = await read(bytes), drawn = doc.getPages().map((p, i) => p.node.lookup(key('Contents')) instanceof lib.PDFArray ? i + 1 : 0).filter(Boolean);
    expect(drawn, 'only this page has something new').toEqual([120]);
    await t.close();
  });

  test('Stop, a file that is dropped while one works, and the file of a home', async ({ browser }) => {
    const t = await open(browser, { reducedMotion: 'no-preference' });
    await t.give('va-21-0966.pdf'); await t.at('ready');
    await t.press('First field'); await t.page.keyboard.type('12'); await t.press('Make the PDF'); await t.at('working');
    await expect(t.page.locator('[data-kind="main"]:visible'), 'nothing is filled while it works').toHaveCount(0);
    await t.press('Stop'); await t.at('ready');
    await expect(t.page.locator('#notes')).toContainText('Stopped. The original is not changed.');
    await expect(t.main).toBeEnabled();
    await t.page.evaluate(async b => { const d = new DataTransfer(); d.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], 'dropped.pdf', { type: 'application/pdf' })); document.getElementById('view').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: d })); }, sample('lines.pdf').toString('base64'));
    await expect(t.page.locator('#name')).toHaveText('dropped.pdf');
    await expect.poll(() => t.page.evaluate(() => { const { tool, name } = JSON.parse(localStorage['hikite.last'])[0]; return [tool, name]; })).toEqual(['fill-pdf', 'dropped.pdf']);
    await t.page.goto(`${site.origin}/editor.html`); await t.page.evaluate(() => localStorage.setItem('hikite.closed', '{"free":true}')); await t.page.reload();
    const window = t.page.waitForEvent('filechooser');
    await t.page.getByRole('button', { name: 'Open a document' }).click();
    await (await window).setFiles({ name: 'from-home.pdf', mimeType: 'application/pdf', buffer: sample('lines.pdf') });
    await expect(t.page.locator('#name')).toHaveText('from-home.pdf', { timeout: 15_000 });
    await t.close();
  });

  /** The rows under the page: what can be pressed or written in, by its height on the screen, and the blocks that hold it. The page is the view, or the door over it. */
  const rows = page => page.evaluate(() => {
    const seen = e => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.unseen, [data-off], header') && getComputedStyle(e).clipPath === 'none', top = Math.min(...['#under', '#more', '#note', '#way > [data-el="said"]', '#stop', '#main', '.result [data-kind="main"]'].flatMap(q => [...document.querySelectorAll(q)]).filter(e => seen(e) && e.offsetHeight > 1).map(e => e.getBoundingClientRect().top));
    const foot = document.querySelector('#sheet > [data-el="foot"]'), folded = getComputedStyle(foot).clipPath !== 'none' || !foot.checkVisibility();
    const from = folded ? top : foot.getBoundingClientRect().top, bands = [];
    for (const e of document.querySelectorAll('main :is(button, input, select, textarea)')) { const r = e.getBoundingClientRect(); if (!seen(e) || r.width < 2 || r.top < from - 1 || folded && foot.contains(e)) continue; bands.push([r.top, r.bottom]); }
    bands.sort((a, b) => a[0] - b[0]);
    let many = 0, end = -1; for (const [a, b] of bands) { if (a >= end - 2) many++; end = Math.max(end, b); }
    return many;
  });
  test('on a phone at most three rows stand under the page, in each state, and the page has more than half of the window', async ({ browser }) => {
    // each form on a page of its own, all at the same time
    await Promise.all(['va-21-0966.pdf', 'fields.pdf', 'lines.pdf'].map(async form => {
    const t = await open(browser, { hasTouch: true, isMobile: true }), counts = {}, high = async () => (await t.page.locator('#view').boundingBox()).height;
    const look = async (what, page = true) => { counts[what] = await rows(t.page); expect(counts[what], what).toBeLessThanOrEqual(3); expect(counts[what], what).toBeGreaterThan(0); if (page) expect(await high(), `${what}: the page is the large thing`).toBeGreaterThan(844 / 2); };
    await look('start', false);
    await t.give('letter.pdf', Buffer.from('Dear')); await t.at('unread'); await look('a file that does not go', false);
      await t.give(form); await expect(t.page.locator('#name')).toHaveText(form); await t.at('ready'); await look(`${form}: the file`);
      if (form === 'lines.pdf') expect((await t.page.getByRole('button', { name: 'Another file' }).boundingBox()).width, 'with one key the words have the rest of the row').toBeLessThan(120);
      if (form !== 'lines.pdf') { await t.press('First field'); for (let i = 0; i < 9; i++) { await look(`${form}: field ${i + 1}`); await t.press('Next'); } await t.press('Done'); }
      await t.press('Page 1'); await look(`${form}: the number of the page`); await t.press('Done');
      for (const name of ['Text', 'Tick', 'Date']) { await t.press(name); await look(`${form}: ${name}`); await t.press('Place'); await look(`${form}: the place of ${name}`); await t.press('Done'); }
      await t.press('Undo'); await look(`${form}: undone`);
      await t.tool('Sign'); await look(`${form}: where one signs`, false); await t.sign(); await t.press('Put it on the page'); await look(`${form}: a signature`); await t.press('Place'); await look(`${form}: the place of a signature`); await t.press('Done');
    // the result is the page of all tools (kit/result.ts): with Save, the next steps and another file it has four rows, as in design/approved/result-390-light.png
    await t.press('Make the PDF'); await t.at('result');
    if (form !== 'lines.pdf') expect(counts[`${form}: field 1`]).toBe(3);
    await t.close();
    }));
  });

  test('on a phone the keys that move the page are folded: a screen reader and the keyboard find them, they take no room, and the number of the page unfolds them', async ({ browser }) => {
    const t = await open(browser), view = t.page.locator('#view'), foot = t.page.locator('#sheet > [data-el="foot"]'), more = t.page.getByRole('button', { name: 'Larger', exact: true });
    const shut = () => foot.evaluate(e => getComputedStyle(e).clipPath !== 'none');
    await t.give('fields.pdf'); await t.at('ready');
    const high = (await view.boundingBox()).height;
    expect(await shut()).toBe(true);
    for (const name of ['Smaller', 'Larger', 'To the left', 'Up', 'Down', 'To the right']) await expect(foot.getByRole('button', { name, exact: true })).toHaveCount(1);
    await view.focus(); for (let i = 0; i < 2; i++) await t.page.keyboard.press('Tab');
    await expect(more).toBeFocused(); expect(await shut()).toBe(false);
    expect((await view.boundingBox()).height, 'it lies over the page').toBe(high);
    const wide = () => t.page.locator('#over').evaluate(e => e.getBoundingClientRect().width), was = await wide();
    await t.page.keyboard.press('Enter'); await expect.poll(wide).toBeGreaterThan(was);
    await t.press('Page 1'); expect(await shut()).toBe(false); await more.click();
    await t.press('Done'); expect(await shut()).toBe(true);
    await t.close();
  });

  /** The pictures of a page: how many, and if the page itself names them. */
  const pictures = (doc, key, at = 0) => { const all = doc.getPages()[at].node.lookup(key('Resources')).lookup(key('XObject')); return all.keys().map(k => all.lookup(k)).filter(o => String(o.dict.get(key('Subtype'))) === '/Image'); };
  test('a form is filled in, dated and signed by finger in one go; a second time the first signature and the first words stay', async ({ browser }) => {
    const t = await open(browser, { hasTouch: true, isMobile: true, locale: 'pt-PT' }), n = t.asked.length;
    await t.give('lines.pdf'); await t.at('ready');
    await t.press('Text'); await t.spot(134, 115, true); await t.page.keyboard.insertText('Quartz');
    await t.press('Done'); await t.page.locator('#view').press('0');
    await t.press('Date'); await t.spot(92, 722, true);
    const today = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
    await expect(t.page.locator('#many')).toHaveValue(today);
    await expect(t.page.locator('#many'), 'no keyboard comes up for a date').not.toBeFocused();
    await t.press('Done'); await t.press('Sign');
    await expect(t.page.getByText('It is a picture of your name, and no certified signature.')).toBeVisible();
    await expect(t.main).toHaveText('Put it on the page'); await expect(t.main).toBeDisabled();
    const r = await t.page.locator('#ink [data-el="paper"]').boundingBox(), touch = await t.page.context().newCDPSession(t.page), finger = (type, x, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: r.x + x * r.width, y: r.y + y * r.height }] });
    await finger('touchStart', .15, .6); for (const [x, y] of [[.25, .3], [.3, .65], [.45, .4], [.5, .7], [.85, .5]]) await finger('touchMove', x, y); await finger('touchEnd');
    await expect(t.main).toBeEnabled(); await t.main.tap();
    await expect(t.page.getByText('Press the place where it goes.')).toBeVisible();
    await t.page.locator('#view').press('0'); await t.spot(400, 722, true);
    await expect(t.page.getByText('Your signature. It is a picture, and no certified signature.')).toBeVisible();
    const box = t.page.getByRole('group', { name: 'A signature' }), [x, y, wide, high] = await box.evaluate(b => [b.dataset.x, b.dataset.y, b.dataset.wide, b.dataset.high].map(Number));
    expect(Math.abs(x + wide / 2 - 400)).toBeLessThan(2); expect(y).toBeLessThan(722); expect(y + high).toBeGreaterThan(722);
    const first = await t.make(), a = await read(first.bytes);
    expect(pictures(a.doc, a.key)).toHaveLength(1);
    expect(await t.page.evaluate(() => Object.keys(localStorage)), 'nobody asked to keep it').not.toContain('hikite.fill-pdf');
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    // the new file comes in again, and a second person signs
    await t.give('signed-once.pdf', first.bytes); await expect(t.page.locator('#name')).toHaveText('signed-once.pdf'); await t.at('ready');
    await t.press('Text'); await t.spot(134, 149, true); await t.page.keyboard.insertText('Bim'); await t.press('Done');
    await t.press('Sign'); await expect(t.main, 'the signature went with the first file').toBeDisabled(); await t.sign(); await t.press('Put it on the page');
    const b = await read((await t.make()).bytes), fonts = b.doc.getPages()[0].node.lookup(b.key('Resources')).lookup(b.key('Font')).keys().map(String).filter(k => /Hikite/.test(k));
    expect(pictures(b.doc, b.key)).toHaveLength(2); expect(fonts).toHaveLength(2);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a typed name is a signature too, all by key; Cancel and Escape put nothing on the page; undo takes it away', async ({ browser }) => {
    const t = await open(browser), key = t.page.keyboard, box = t.page.locator('#desk [data-el="box"]'), door = t.page.locator('#ink');
    await t.give('lines.pdf'); await t.at('ready');
    await t.press('Sign'); await expect(t.page.getByRole('radio', { name: 'Draw' })).toBeFocused();
    await key.press('Escape'); await expect(door).toBeHidden(); await expect(t.main).toHaveText('Make the PDF');
    await t.press('Sign'); await key.press('ArrowRight'); await key.press('Tab'); await key.type('Ana Sá'); await t.press('Cancel');
    await expect(box).toHaveCount(0); await expect(t.main).toBeDisabled();
    await t.press('Sign'); await expect(t.main).toBeEnabled(); await t.main.focus(); await key.press('Enter');
    await expect(box).toBeFocused(); const x = Number(await box.getAttribute('data-x')); await key.press('ArrowRight'); await expect(box).toHaveAttribute('data-x', String(x + 10));
    await t.press('Undo'); await t.press('Undo'); await expect(box).toHaveCount(0); await t.press('Redo'); await expect(box).toHaveCount(1);
    const { doc, key: k } = await read((await t.make()).bytes); expect(pictures(doc, k)).toHaveLength(1);
    await t.close();
  });

  test('the date that one drops on a field goes into the field, and undo takes it out', async ({ browser }) => {
    const t = await open(browser, { locale: 'en-GB' }), box = t.page.locator('#desk [data-el="box"]');
    await t.give('fields.pdf'); await t.at('ready');
    await t.press('Date'); await t.spot(350, 152);
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    await expect(t.page.getByRole('textbox', { name: 'Street' })).toHaveValue(today); await expect(box).toHaveCount(0); await expect(t.page.locator('#live')).toHaveText('The date is in the field Street. Undo brings back what was there.');
    await t.press('Undo'); await expect(box).toHaveCount(1); await t.press('Redo'); await expect(box).toHaveCount(0);
    const { out } = await read((await t.make()).bytes); expect((out['person.street'] ?? out.street).v).toBe(today);
    await t.close();
  });

  test('a signature that a field would cover is not called done', async ({ browser }) => {
    const { doc, out, key } = await read(sample('fields.pdf')), street = (out['person.street'] ?? out.street).dict, t = await open(browser);
    street.set(key('MK'), doc.context.obj({ BG: [1, 1, .8] }));
    await t.give('ground.pdf', Buffer.from(await doc.save({ updateFieldAppearances: false }))); await t.at('ready');
    await t.press('First field'); await t.press('Next'); await t.page.keyboard.insertText('a'); await t.press('Done'); await t.page.locator('#view').press('0');
    await t.press('Sign'); await t.sign(); await t.press('Put it on the page'); await t.spot(300, 152); await t.press('Done');
    await t.press('Make the PDF'); await expect(t.page.locator('#notes')).toContainText('Move the signature to a free place.'); await t.at('ready');
    await t.close();
  });

  test('a signature is on the page with the press, also when the browser is slow to write a picture, and the next press says where it goes', async ({ browser }) => {
    const t = await open(browser), box = t.page.locator('#desk [data-el="box"]');
    // Chromium writes the picture of toBlob only when the page rests: on a busy one its answer took 1 s or almost 7 s (HK-62). Here it always does
    await t.page.evaluate(() => { const own = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (...a) { setTimeout(() => own.apply(this, a), 7000); }; });
    await t.give('lines.pdf'); await t.at('ready');
    const here = () => t.page.evaluate(() => { document.getElementById('main').click(); return document.querySelectorAll('#desk [data-el="box"]').length; }), middle = one => one.evaluate(b => [Number(b.dataset.x) + b.dataset.wide / 2, Number(b.dataset.y) + b.dataset.high * .7]);
    await t.press('Sign'); await t.sign(); expect(await here(), 'drawn').toBe(1); await t.spot(300, 500);
    const [x, y] = await middle(box); expect(Math.abs(x - 300)).toBeLessThan(2); expect(Math.abs(y - 500)).toBeLessThan(2);
    await t.press('Done'); await t.press('Sign'); await t.page.getByRole('radio', { name: 'Type' }).check(); await t.page.getByRole('textbox', { name: 'Your name' }).fill('Ana Sá'); await here(); await expect(box, 'typed').toHaveCount(2); await t.spot(200, 300);
    const [left, top] = await middle(box.last()); expect(Math.abs(left - 200)).toBeLessThan(2); expect(Math.abs(top - 300)).toBeLessThan(2);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a small signature on free ground is found, down to the least size', async ({ browser }) => {
    const t = await open(browser); await t.give('lines.pdf'); await t.at('ready');
    await t.press('Sign'); await t.sign(); await t.press('Put it on the page'); await t.spot(400, 500);
    for (const wide of [24, 10]) {
      await t.press('Place'); await t.page.getByLabel('Width').fill(String(wide)); await t.page.keyboard.press('Enter');
      await expect(t.page.getByRole('group', { name: 'A signature' })).toHaveAttribute('data-wide', String(wide));
      await t.make(); await t.press('Change it again'); await t.at('ready'); if (wide > 10) await t.press('Place');
    }
    await t.close();
  });

  test('the whole paper of the signature is seen, with its line: on a phone, on its side, on a desk', async ({ browser }) => {
    await Promise.all([[844, 390], [740, 360], [932, 430], [390, 844], [360, 560], [1440, 900]].map(async ([width, height]) => {
    const t = await open(browser, { viewport: { width, height } }); await t.give('lines.pdf'); await t.at('ready'); await t.press('Sign');
    const paper = await t.page.locator('#ink [data-el="paper"]').boundingBox(), door = await t.page.locator('#cover').boundingBox();
    const at = `${width} by ${height}`; expect(paper.y, at).toBeGreaterThanOrEqual(door.y); expect(paper.y + paper.height, at).toBeLessThanOrEqual(door.y + door.height + 1);
    expect(paper.width, `${at}: large enough for a finger`).toBeGreaterThan(250); expect(Math.abs(paper.width / paper.height - 2), at).toBeLessThan(.05);
    expect(await room(t.page), at).toEqual([]);
    if (width === 390) { // the keyboard comes up
      await t.page.getByRole('radio', { name: 'Type' }).check(); const name = t.page.getByRole('textbox', { name: 'Your name' }); await name.focus(); await t.page.setViewportSize({ width, height: 470 });
      await expect.poll(async () => { const n = await name.boundingBox(), d = await t.page.locator('#cover').boundingBox(); return n.y >= d.y && n.y + n.height <= d.y + d.height; }).toBe(true);
    }
    await t.close();
    }));
  });

  test('the focus stays with what one does: the arrows move what was just placed, and the end leads back to the key', async ({ browser }) => {
    const t = await open(browser), key = t.page.keyboard, box = t.page.locator('#desk [data-el="box"]'), at = name => expect(t.page.getByRole('button', { name, exact: true })).toBeFocused();
    await t.give('many.pdf'); await t.at('ready');
    await t.press('Sign'); await t.press('Cancel'); await at('Sign');
    await t.press('Page 1'); await t.press('Done'); await at('Page 1');
    for (const name of ['Tick', 'Date']) { await t.press(name); await t.spot(200, 300); await expect(box).toBeFocused(); await key.press('Delete'); await expect(box).toHaveCount(0); await t.press(name); await t.press('Done'); await at(name); await t.press('Undo'); }
    await t.press('Tick'); await t.press('Done'); await t.press('Page 1'); await t.page.getByRole('spinbutton', { name: 'Page' }).fill('2'); await key.press('Enter'); await expect(t.page.locator('#view')).toHaveAttribute('aria-label', /page 2 of/); await t.press('Done');
    await t.press('Undo'); await expect(t.page.locator('#view'), 'one sees what goes back').toHaveAttribute('aria-label', /page 1 of/);
    await t.close();
  });

  test('kept signatures: off as long as the page about privacy does not say so; with the switch on they stay on the device until one takes them away', async ({ browser }) => {
    const off = await open(browser); await off.give('lines.pdf'); await off.at('ready'); await off.press('Sign'); await off.sign();
    await expect(off.page.getByText('Keep on this device')).toBeHidden(); await off.close();
    const box = mkdtempSync(join(resolve('node_modules'), '.kept-')), dir = join(box, 'editor/fill-pdf');
    for (const part of ['kit', 'lib', 'editor/fill-pdf']) cpSync(part, join(box, part), { recursive: true });
    const file = join(dir, 'kept.ts'), code = readFileSync(file, 'utf8'), on = code.replace('KEEPS: boolean = false;', 'KEEPS: boolean = true;');
    if (code !== on) writeFileSync(file, on); else expect(code, 'the switch is one line').toContain('KEEPS: boolean = true;');
    await buildTools(box, join(box, 'out'));
    const own = await serve(join(box, 'out')), context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' }), page = await context.newPage(), store = () => page.evaluate(() => localStorage['hikite.fill-pdf'] ?? null);
    const start = async () => { await page.goto(`${own.origin}/fill-pdf/`, { waitUntil: 'load' }); await READY(page); await page.locator('#pick').setInputFiles({ name: 'lines.pdf', buffer: sample('lines.pdf'), mimeType: '' }); await expect(page.locator('main')).toHaveAttribute('data-now', 'ready', { timeout: 25_000 }); await page.getByRole('button', { name: 'Sign', exact: true }).click(); };
    try {
      await start(); const r = await page.locator('#ink [data-el="paper"]').boundingBox();
      await page.mouse.move(r.x + 60, r.y + 90); await page.mouse.down(); await page.mouse.move(r.x + 200, r.y + 40, { steps: 5 }); await page.mouse.up();
      expect(await store(), 'only when one asks for it').toBe(null);
      await page.getByRole('button', { name: 'Keep on this device' }).click();
      expect(JSON.parse(await store()).signatures).toHaveLength(1); expect(await room(page)).toEqual([]);
      await start(); await expect(page.locator('#main')).toBeDisabled();
      await page.getByRole('button', { name: 'Use the drawn signature 1' }).click(); await page.getByRole('button', { name: 'Put it on the page' }).click();
      await expect(page.getByRole('group', { name: 'A signature' })).toHaveCount(1);
      await page.getByRole('button', { name: 'Done' }).click(); await page.getByRole('button', { name: 'Sign', exact: true }).click();
      await longer(page); expect(await room(page), 'longer words').toEqual([]);
      await page.getByRole('button', { name: 'Take signature 1 off this device' }).click(); expect(await store(), 'one press, and it is gone').toBe(null);
    } finally { await context.close(); own.close(); rmSync(box, { recursive: true, force: true }); }
  });

  for (const [width, height] of [[320, 568], [390, 844], [360, 560], [1024, 540], [1440, 900]]) test(`${width} by ${height}, light and dark: nothing is cut or too small to press, also with longer words`, async ({ browser }) => {
    // both at the same time: mostly a page waits, and the gate has 10 minutes for all pages
    await Promise.all(['light', 'dark'].map(async colorScheme => {
    const t = await open(browser, { viewport: { width, height }, colorScheme }), fine = async (state, words = false) => {
      const what = `${colorScheme}: ${state}`;
      expect(await room(t.page), what).toEqual([]);
      const main = await t.page.locator('[data-kind="main"]:visible').first().boundingBox();
      expect(main.y + main.height, `${what}: the main action is in sight`).toBeLessThanOrEqual(height + 1);
      if (words) { await longer(t.page); expect(await room(t.page), `${what}, longer words`).toEqual([]); }
    };
    await fine('start');
    await t.give('letter.pdf', Buffer.from('Dear')); await t.at('unread'); await fine('a file that does not go', true);
    await t.page.reload({ waitUntil: 'load' }); await READY(t.page);
    await t.give('va-21-0966.pdf'); await t.at('ready'); await fine('an office form');
    expect((await t.page.locator('#view').boundingBox()).height, 'one still sees the page').toBeGreaterThan(110);
    await t.press('First field'); await t.page.keyboard.type('12'); await fine('a field');
    await t.press('Next'); await fine('the next field');
    await t.tool('Tick'); await fine('a mark');
    await t.tool('Text'); await t.page.keyboard.type('A text'); await fine('a text');
    await t.press('Place'); await fine('its place');
    expect(await t.page.locator('#numbers input').evaluateAll(all => all.filter(i => i.scrollWidth > i.clientWidth).map(i => i.id)), 'each number is whole').toEqual([]);
    await t.tool('Date'); await fine('the date');
    if (width < 900) { await t.press('Done'); await t.press('Page 1'); await fine('the number of the page'); }
    await t.tool('Sign'); await fine('no signature yet'); await t.sign(); await fine('a signature');
    await t.press('Put it on the page'); await fine('the signature on the page');
    await t.press('Done'); await t.press('Make the PDF'); await t.at('result'); await fine('the result');
    await t.press('Change it again'); await t.at('ready');
    await longer(t.page); expect(await room(t.page), 'the tools, longer words').toEqual([]);
    // a browser draws a letter a little wider than another one does: a word has 2 px to spare in its key
    const tight = () => t.page.locator('#row > button').evaluateAll(all => all.filter(b => b.checkVisibility()).flatMap(b => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width > b.getBoundingClientRect().width - 2 ? [b.textContent] : []; }));
    expect(await tight(), 'each word has room in its key').toEqual([]);
    await t.page.locator('[value="first"]').click(); expect(await room(t.page), 'a field, longer words').toEqual([]); expect(await tight(), 'also in the row of a field').toEqual([]);
    if (await t.page.locator('#close').isVisible()) await t.page.locator('#close').click();
    await t.page.locator('[value="text"]').click(); await t.page.locator('[value="place"]').click(); expect(await room(t.page), 'the numbers, longer words').toEqual([]);
    await t.page.locator('#close').click(); await t.page.locator('[value="sign"]').click(); expect(await room(t.page), 'where one signs, longer words').toEqual([]);
    await t.close();
    }));
  });
});
