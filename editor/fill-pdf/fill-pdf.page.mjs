// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { readFileSync } from 'node:fs';
import * as lib from '../../kit/pdf-lib/pdf-lib.esm.min.js';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));

export default ({ test, expect, serve, room, longer }) => test.describe('editor/fill-pdf', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  async function open(browser, more = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), asked = [], errors = [];
    page.on('filechooser', () => {}); page.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${site.origin}/fill-pdf/`, { waitUntil: 'networkidle' });
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 25_000 }), press = name => page.getByRole('button', { name, exact: true }).click();
    return {
      page, asked, errors, at, press, main: page.locator('#main'),
      give: (name, buffer = sample(name)) => page.locator('#pick').setInputFiles({ name, buffer, mimeType: '' }),
      /** A press on the page, in its points from the left upper corner. */
      async spot(x, y, touch = false) { const p = await page.evaluate(([x, y]) => { const r = document.getElementById('over').getBoundingClientRect(), [, , w, h] = document.getElementById('marks').getAttribute('viewBox').split(' '); return [r.x + x * r.width / w, r.y + y * r.height / h]; }, [x, y]); await (touch ? page.touchscreen.tap(...p) : page.mouse.click(...p)); },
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
    const t = await open(browser, { serviceWorkers: 'allow' }), all = []; t.page.context().on('request', r => all.push(r.url()));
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
    const t = await open(browser, { hasTouch: true, isMobile: true }), before = sample('fields.pdf'), n = t.asked.length;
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
    for (const [words, y] of [['Rua do Açúcar 12', 115], ['Rwanda road +0', 149], ['Αθήνα София', 183]]) { await t.press('Text'); await t.spot(134, y); await t.page.keyboard.type(words); }
    await t.press('Tick'); await t.spot(61, 252);
    await t.press('Tick'); await t.spot(61, 276); await t.page.getByRole('radio', { name: 'Cross' }).click();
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
    await t.press('Tick'); await box.last().focus(); await t.page.keyboard.press('r');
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
    await expect(t.page.locator('#notes')).toContainText('The place for a signature stays empty.');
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
    await t.press('Change it again'); await t.press('Text'); await t.page.keyboard.insertText('שלום');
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
    await t.page.getByRole('spinbutton', { name: 'Page' }).fill('120'); await t.page.keyboard.press('Enter');
    await expect(t.page.locator('#view')).toHaveAttribute('aria-label', 'many.pdf, page 120 of 120');
    await t.press('Text'); await t.page.keyboard.type('Here');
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

  for (const [width, height] of [[320, 568], [390, 844], [360, 560], [1024, 540], [1440, 900]]) for (const colorScheme of ['light', 'dark']) test(`${width} by ${height}, ${colorScheme}: nothing is cut or too small to press, also with longer words`, async ({ browser }) => {
    const t = await open(browser, { viewport: { width, height }, colorScheme }), fine = async (what, words = false) => {
      expect(await room(t.page), what).toEqual([]);
      const main = await t.page.locator('[data-kind="main"]:visible').first().boundingBox();
      expect(main.y + main.height, `${what}: the main action is in sight`).toBeLessThanOrEqual(height + 1);
      if (words) { await longer(t.page); expect(await room(t.page), `${what}, longer words`).toEqual([]); }
    };
    await fine('start');
    await t.give('letter.pdf', Buffer.from('Dear')); await t.at('unread'); await fine('a file that does not go', true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('va-21-0966.pdf'); await t.at('ready'); await fine('an office form');
    expect((await t.page.locator('#view').boundingBox()).height, 'one still sees the page').toBeGreaterThan(110);
    await t.press('First field'); await t.page.keyboard.type('12'); await fine('a field');
    await t.press('Next'); await fine('the next field');
    await t.press('Tick'); await fine('a mark');
    await t.press('Text'); await t.page.keyboard.type('A text'); await fine('a text');
    await t.press('Place'); await fine('its place');
    expect(await t.page.locator('#numbers input').evaluateAll(all => all.filter(i => i.scrollWidth > i.clientWidth).map(i => i.id)), 'each number is whole').toEqual([]);
    await t.press('Done'); await t.press('Make the PDF'); await t.at('result'); await fine('the result');
    await t.close();
  });
});
