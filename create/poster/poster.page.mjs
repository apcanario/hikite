// The built page of poster (.apps/poster/, npm run apps): the app of rstr with the theme of hikite. What the app itself does is tested in rstr; here is what the theme changes, and that nothing of rstr is lost on the way.
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export default ({ test, expect, serve }) => test.describe('create/poster', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1440, height: 900 }, KEY = 'hikite.poster';
  const layer = (id, level, v) => ({ id, level, v, on: true, pos: null });
  const design = (n, more = {}) => ({ v: 4, style: 'swiss', format: '3:4', mode: 'light', finish: 'clean', marks: 'off', seeds: { layout: 11000 + n, colour: 22000 + n, graphic: 33000 + n, type: 44000 + n }, pick: { mood: 'quirky', energy: 'bold' }, photo: null, params: {},
    text: [layer('a', 'headline', 'Slow water'), layer('b', 'subhead', 'Four nights of sound'), layer('c', 'data', [{ k: 'Where', v: 'Lisboa' }, { k: 'When', v: '23 Nov' }])], ...more });
  const settled = async page => { await page.waitForFunction(() => window.__rstr?.app?.stage() && document.querySelector('[data-testid=export]:enabled')); await page.evaluate(() => window.__rstr.idle(300000)); await expect(page.locator('.was, .gone')).toHaveCount(0); };
  const state = page => page.evaluate(() => window.__rstr.app.state()), stage = page => page.evaluate(() => window.__rstr.app.stage());
  /** The page on a device: what it stored before, what went wrong, and each address that is not its own. */
  async function open(browser, viewport = PHONE, { saved = { spec: design(5) }, folder = '.apps/poster', ...how } = {}) {
    const site = await serve(folder), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); context.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    if (saved) await page.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [KEY, JSON.stringify({ v: 1, ...saved })]);
    await page.goto(`${site.origin}/index.html`); await settled(page);
    return { page, context, site, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  const tab = (page, name) => page.locator(`[data-tab="${name}"]`).click(), id = (page, name) => page.getByTestId(name), shut = async page => { await id(page, 'close').click(); await expect(page.locator('dialog')).toHaveCount(0); };
  const advanced = async page => { await id(page, 'menu').click(); await page.locator('[data-advanced="1"]').click(); await shut(page); };

  test('it is on the site, open to search machines, the homes lead to it, and nothing in it names another address for its fonts', () => {
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'poster').address).toBe('poster/');
    const page = readFileSync('dist/poster/index.html', 'utf8'), code = readdirSync('dist/poster/assets').filter(f => f.endsWith('.js')).map(f => readFileSync(`dist/poster/assets/${f}`, 'utf8')).join('\n');
    expect(page).toContain('<link rel="canonical" href="https://hikite.org/poster/">'); expect(page).not.toContain('noindex'); expect(page.match(/rel="icon"/g)).toHaveLength(1);
    expect(code).toContain('../privacy.html'); expect(code + readFileSync('dist/poster/sw.js', 'utf8')).not.toMatch(/fonts\.(googleapis|gstatic)\.com\/css|https:\/\/fonts\.googleapis/);
    expect(readdirSync('dist/poster')).not.toContain('privacy.html');
    const sw = readFileSync('dist/poster/sw.js', 'utf8'); expect(JSON.parse(/const FILES = (.*);/.exec(sw)[1]).filter(f => f.includes('/gf/')), 'a first visit loads the list of the fonts and no 36 MB of them').toEqual(['./fonts/gf/manifest.json']);
  });

  test('phone: the rows of the drawing, a mood, an energy, a held part, Shuffle, Undo and Keep', async ({ browser }) => {
    const t = await open(browser), { page } = t, first = await stage(page);
    const tops = await page.evaluate(() => ['header', '.stage', '.app > .seg', '.locks', '.line', '.head', '.tabs', '.actions'].map(s => Math.round(document.querySelector(s).getBoundingClientRect().top)));
    expect(tops).toEqual([...tops].sort((a, b) => a - b)); expect(new Set(tops).size).toBe(8);
    await page.locator('[data-mood="raw"]').click(); await page.locator('[data-energy="wild"]').click(); await settled(page); expect((await state(page)).spec.pick).toMatchObject({ mood: 'raw', energy: 'wild' });
    await page.locator('[data-lock="colour"]').click(); const was = (await state(page)).spec.seeds;
    await page.getByRole('button', { name: 'Shuffle' }).click(); await settled(page); const now = (await state(page)).spec.seeds;
    expect(now.colour).toBe(was.colour); expect(now.layout).not.toBe(was.layout);
    await id(page, 'keep').click(); await expect(id(page, 'kept')).toHaveText('kept1');
    for (let i = 0; i < 3; i++) await id(page, 'back').click(); await settled(page); expect(await stage(page)).toBe(first);
    await page.reload(); await settled(page); expect(await stage(page)).toBe(first); await expect(id(page, 'kept')).toHaveText('kept1');
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: each group, and each of its controls can be used`, async ({ browser }) => {
    const t = await open(browser, size), { page } = t, bad = [];
    /** What is in sight of the group: nothing of no size, and the arrows of a row bring each option in. */
    const look = async what => { bad.push(...await page.evaluate(([what, wide]) => { const out = [], all = [...document.querySelectorAll('.panel :is(button, input:not([type=file]), textarea)')].filter(b => !b.matches('.more') && !b.closest('.swatch, .focuspad'));
      if (!all.length) out.push(`${what}: nothing to press`);
      for (const b of all) { const r = b.getBoundingClientRect(); if (r.width < 43.5 || r.height < 43.5) out.push(`${what}: ${b.dataset.ctl ?? b.textContent} ${Math.round(r.width)}x${Math.round(r.height)}`); if (wide && (r.left < innerWidth - 361 || r.right > innerWidth + 1)) out.push(`${what}: ${b.textContent} leaves its column`); }
      for (const f of document.querySelectorAll('.panel .fit')) if (f.dataset.fit && /^\W*$/.test(f.textContent) && /\w/.test(f.dataset.fit)) out.push(`${what}: nothing is left of "${f.dataset.fit}"`);
      return out; }, [what, size === DESK])); };
    const walk = async group => { await tab(page, group); await look(group); for (const n of await page.locator('.names [data-name]').evaluateAll(l => l.map(b => b.dataset.name))) { await page.locator(`.names [data-name="${n}"]`).click(); await look(`${group}, ${n}`); } };
    for (const g of ['mood', 'text', 'photo', 'colour', 'look']) await walk(g);
    await advanced(page);
    for (const g of ['style', 'layout', 'graphic', 'type', 'colour', 'text', 'photo']) await walk(g);
    expect(bad).toEqual([]);
    await t.end();
  });

  test('a row that scrolls says so with an arrow, and the chosen one is in sight', async ({ browser }) => {
    const t = await open(browser), { page } = t; await advanced(page); await tab(page, 'style');
    const lane = page.locator('.head .lane'); await expect(lane).toHaveAttribute('data-right', ''); await expect(lane).not.toHaveAttribute('data-left', '');
    await lane.locator('.more[data-to="right"]').click(); await expect(lane).toHaveAttribute('data-left', '');
    await page.locator('[data-style="punk"]').click(); await settled(page); expect((await state(page)).spec.style).toBe('punk');
    const hidden = () => page.evaluate(() => { const on = document.querySelector('[data-style="punk"]').getBoundingClientRect(); return on.left < 0 || on.right > innerWidth + 1; });
    await tab(page, 'photo'); await tab(page, 'style'); await expect.poll(hidden).toBe(false);
    await t.end();
  });

  test('the words: a layer, its door, and what the door says', async ({ browser }) => {
    const t = await open(browser), { page } = t; await tab(page, 'text');
    const field = page.locator('.field'); await field.press('End'); await field.press('Enter'); await field.pressSequentially('and stone'); await expect.poll(() => field.evaluate(f => [f.scrollTop > 0, f.scrollTop % f.clientHeight]), 'the second line is whole').toEqual([true, 0]);
    await page.locator('.names [data-add]').click(); await page.locator('.field').fill('New words'); await page.locator('[data-more]').click();
    const row = name => page.locator(`.sheet [data-row="${name}"]`);
    await expect(row('layer-level')).toHaveAttribute('data-says', 'Body'); await expect(row('layer-order')).toHaveAttribute('data-says', '4 of 4');
    await page.locator('[data-move="-1"]').click(); await expect(row('layer-order')).toHaveAttribute('data-says', '3 of 4'); await page.locator('[data-level-to="caption"]').click(); await expect(row('layer-level')).toHaveAttribute('data-says', 'Caption');
    await shut(page); await settled(page); expect((await state(page)).spec.text.map(l => l.level)).toEqual(['headline', 'subhead', 'caption', 'data']);
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['a small desk', { width: 1280, height: 800 }]]) test(`${name}: the four formats are in sight with no door open, one changes the poster, Shuffle keeps it and Export starts with it`, async ({ browser }) => {
    const t = await open(browser, size), { page } = t, row = page.getByRole('radiogroup', { name: 'Format' }), cells = row.getByRole('radio'), on = page.locator('.app > .seg [aria-checked="true"]'), ORDER = ['Square', '3:4', 'A size', '9:16'];
    const sheet = () => id(page, 'stage').evaluate(c => c.width / c.height), said = () => page.locator('.sheet [data-row="formats"] [aria-pressed="true"]').allTextContents();
    await expect(page.locator('dialog')).toHaveCount(0); await expect(cells).toHaveText(ORDER); await expect(on).toHaveText('3:4');
    const at = await cells.evaluateAll(l => l.map(b => { const r = b.getBoundingClientRect(); return { left: r.left, top: r.top, bottom: r.bottom, wide: r.width, high: r.height, hit: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }; }));
    expect(at.every(r => r.hit), 'nothing lies over a cell').toBe(true); expect(at.map(r => r.left)).toEqual(at.map(r => r.left).toSorted((a, b) => a - b)); expect(new Set(at.map(r => r.top)).size, 'one row').toBe(1);
    expect(Math.max(...at.map(r => r.wide)) - Math.min(...at.map(r => r.wide)), 'equal cells').toBeLessThanOrEqual(1); expect(at[0].high).toBeGreaterThanOrEqual(44);
    const work = await page.locator('.stage').boundingBox(); expect(Math.abs(at[0].top - work.y - work.height), 'the row lies at the foot of the work').toBeLessThanOrEqual(1);
    const seen = new Set([await stage(page)]);
    for (const [word, format, ratio] of [['Square', '1:1', 1], ['A size', 'A', 1080 / 1527], ['9:16', '9:16', 9 / 16], ['3:4', '3:4', 3 / 4], ['9:16', '9:16', 9 / 16]]) {
      await cells.filter({ hasText: word }).click(); await settled(page); expect((await state(page)).spec.format).toBe(format); await expect(on).toHaveText(word); expect(Math.abs(await sheet() - ratio)).toBeLessThan(.01); seen.add(await stage(page));
      const was = (await state(page)).spec.seeds.layout; await id(page, 'shuffle').click(); await settled(page); const now = (await state(page)).spec; expect(now.seeds.layout).not.toBe(was); expect(now.format, 'Shuffle keeps it').toBe(format); await expect(on).toHaveText(word);
      await id(page, 'export').click(); await expect(page.locator('.sheet [data-fmt]')).toHaveText(ORDER); expect(await said(), 'Export starts with it').toEqual([word]); await shut(page);
    }
    expect(seen.size).toBeGreaterThanOrEqual(5);
    // Export can take another one beside it, and the poster on the page stays as it is
    await id(page, 'export').click(); await page.locator('[data-fmt="A"]').click(); await expect(page.locator('[data-row="formats"]')).toHaveAttribute('data-says', '2'); await shut(page); expect((await state(page)).spec.format).toBe('9:16'); await expect(on).toHaveText('9:16');
    // the keys go through the row as the eye does
    await on.focus(); await page.keyboard.press('ArrowLeft'); await settled(page); await expect(on).toHaveText('A size'); expect((await state(page)).spec.format).toBe('A');
    await page.reload(); await settled(page); await expect(on).toHaveText('A size');
    await t.end();
  });

  test('the row of the formats takes no more than its line: the poster is the largest thing on a phone', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    for (const height of [664, 844]) { await page.setViewportSize({ width: 390, height }); await expect.poll(() => page.evaluate(() => { const high = s => document.querySelector(s).getBoundingClientRect().height, rows = ['.app > .seg', '.locks', '.line', '.head', '.tabs', '.actions'].map(high); return high('.stage canvas') > 3 * Math.max(...rows) && high('.stage') > innerHeight * .45; }), `${height}`).toBe(true); }
    // on its side the row lies under the work, beside the foot
    await page.setViewportSize({ width: 667, height: 375 });
    await expect.poll(() => page.evaluate(() => { const box = s => document.querySelector(s).getBoundingClientRect(), work = box('.stage'), foot = box('.actions > .shuffle'); return [...document.querySelectorAll('.app > .seg > button')].map(b => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && Math.abs(r.top - work.bottom) <= 2 && r.right <= work.right + 1 && r.bottom <= innerHeight + 1 && Math.abs(r.top - foot.top) <= 2; }); })).toEqual([true, true, true, true]);
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: Export takes the place of Shuffle and saves the files`, async ({ browser }) => {
    const t = await open(browser, size, { reducedMotion: 'no-preference' }), { page } = t, box = s => page.locator(s).first().evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); });
    const place = await box('.shuffle'), black = await box('[data-testid=export]');
    await id(page, 'export').click(); await expect.poll(async () => { const now = await box('.primary'); return now.every((v, i) => Math.abs(v - place[i]) <= 1); }).toBe(true);
    await page.locator('[data-fmt="9:16"]').click(); await page.locator('[data-kind="png"]').click(); await expect(page.locator('[data-row="formats"]')).toHaveAttribute('data-says', '2'); await expect(page.locator('[data-row="size"]')).toHaveAttribute('data-says', /2 files, 1080 px wide/);
    const files = []; page.on('download', d => files.push(d.suggestedFilename())); await page.getByRole('button', { name: 'Save 2 files' }).click(); await expect.poll(() => files.length, { timeout: 25000 }).toBe(2);
    expect(files.map(f => f.replace(/[0-9A-F]{4}-[0-9A-F]{4}/, '#')).sort()).toEqual(['poster-#-3x4-1080.png', 'poster-#-9x16-1080.png']);
    // a press on the black square shuts the door, as it opened it
    await page.mouse.click((black[0] + black[2]) / 2, (black[1] + black[3]) / 2); await expect(page.locator('dialog')).toHaveCount(0); await expect(id(page, 'export')).toBeFocused();
    await t.end();
  });

  test('Export: what it says never lies on another word, and the keyboard shows where it is', async ({ browser }) => {
    for (const size of [PHONE, DESK]) { const t = await open(browser, size, { saved: { spec: design(5, { format: 'A' }) } }), { page } = t;
      for (let i = 0; i < 40 && !await id(page, 'export').evaluate(e => e === document.activeElement); i++) await page.keyboard.press('Tab');
      expect(await id(page, 'export').evaluate(e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineColor === s.backgroundColor]; })).toEqual(['solid', false]);
      await page.keyboard.press('Enter'); await page.locator('[data-size="print"]').click(); await page.locator('[data-bleed="3mm"]').click(); await expect(page.locator('[data-row="size"]')).toHaveAttribute('data-says', /3 mm bleed/);
      expect(await page.locator('[data-row="size"]').evaluate(r => { const [name, says] = getComputedStyle(r).gridTemplateColumns.split(' ').map(parseFloat), c = r.querySelector('.cap').getBoundingClientRect(), s = r.querySelector('.seg').getBoundingClientRect(); return [getComputedStyle(r, '::after').position, c.width <= name + 1, says > 60, s.top >= c.top + 30]; })).toEqual(['static', true, true, true]);
      await page.getByRole('button', { name: 'Done' }).click(); await expect(page.locator('dialog')).toHaveCount(0); await t.end(); }
  });

  test('the menu: from it to Kept, the whole view, the seed, the fonts and the page about privacy of hikite', async ({ browser }) => {
    const t = await open(browser, PHONE, { saved: { spec: design(5), kept: [design(1), design(2)] } }), { page } = t, menu = () => id(page, 'menu').click();
    await menu(); await expect(page.locator('.sheet .link[href]')).toHaveAttribute('href', '../privacy.html'); await expect(page.getByRole('link', { name: 'Privacy policy' })).toBeVisible(); await expect(page.locator('[data-row="menu-kept"]')).toHaveAttribute('data-says', '2');
    await page.locator('.sheet').getByTestId('kept').click(); await expect(page.locator('dialog[open]')).toHaveCount(1); await page.getByRole('button', { name: 'Delete', exact: true }).click(); await page.locator('[data-kept="0"]').click(); await expect(id(page, 'kept')).toHaveText('kept1');
    await page.getByRole('button', { name: 'Delete', exact: true }).click(); await page.locator('[data-kept="0"]').click(); await expect(page.locator('dialog')).toHaveCount(0); await settled(page);
    await menu(); await page.locator('.sheet').getByTestId('full').click(); await expect(id(page, 'preview')).toBeVisible(); await id(page, 'preview-close').click(); await expect(id(page, 'preview')).toHaveCount(0);
    await page.waitForTimeout(600); await menu(); await id(page, 'to-fonts').click(); await expect(id(page, 'font-add')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to create' })).toHaveAttribute('href', '../create.html');
    await t.end();
  });

  test('a photo of a person is on the poster after a new start, and what rstr saved beside it is not touched', async ({ browser }) => {
    const t = await open(browser), { page } = t; await page.evaluate(() => localStorage.setItem('rstr.app.v1', 'as it was')); await tab(page, 'photo');
    const photo = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 700; const g = c.getContext('2d'); g.fillStyle = '#36c'; g.fillRect(0, 0, 900, 700); g.fillStyle = '#fc3'; g.fillRect(200, 100, 400, 400); return c.toDataURL('image/png').split(',')[1]; });
    await id(page, 'photo-input').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: Buffer.from(photo, 'base64') }); await expect.poll(async () => !!(await state(page)).spec.photo).toBe(true); await settled(page);
    const with_ = await stage(page); await page.waitForTimeout(300); await page.reload(); await settled(page); expect(await stage(page)).toBe(with_);
    expect(await page.evaluate(async () => [localStorage.getItem('rstr.app.v1'), (await indexedDB.databases()).filter(d => !d.name.startsWith('hikite.poster')).length])).toEqual(['as it was', 0]);
    await t.end();
  });

  test('each font comes from the site of hikite, and one that was used is there with no network', async ({ browser }) => {
    const site = await serve('dist'), context = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' }), page = await context.newPage(), away = []; context.on('request', r => { if (/^http/.test(r.url()) && !r.url().startsWith(site.origin)) away.push(r.url()); });
    await page.goto(`${site.origin}/poster/`); await settled(page); await page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    const kept = () => page.evaluate(async () => { const all = []; for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) if (/\/gf\/.*woff2/.test(r.url)) all.push(r.url); return all.length; });
    const first = await page.evaluate(() => new Set(performance.getEntriesByType('resource').map(r => r.name).filter(n => /\/gf\/.*woff2/.test(n))).size); await expect.poll(kept, 'also those of the first design, which came before the shell').toBeGreaterThanOrEqual(first);
    await page.evaluate(d => window.__rstr.app.load(d), design(7, { style: 'vapor' })); await settled(page);
    for (let i = 0; i < 3; i++) { await id(page, 'shuffle').click(); await settled(page); }
    await expect.poll(kept).toBeGreaterThan(0); const was = await stage(page); await page.waitForTimeout(400);
    await context.setOffline(true); await page.reload(); await settled(page); expect(await stage(page)).toBe(was); await expect(page.locator('.note')).toHaveCount(0);
    expect(away).toEqual([]); await context.close(); site.close();
  });

  test('a new build brings a new list of the fonts, and the fonts that were used stay', async ({ browser }) => {
    const box = mkdtempSync(join(tmpdir(), 'hikite-poster-')), list = join(box, 'poster/fonts/gf/manifest.json'), sw = join(box, 'poster/sw.js'); cpSync('dist/poster', join(box, 'poster'), { recursive: true });
    const site = await serve(box), context = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' }), page = await context.newPage();
    const kept = () => page.evaluate(async () => { const names = await caches.keys(), c = await caches.open(names.at(-1)), all = (await c.keys()).map(r => r.url), l = await c.match('./fonts/gf/manifest.json'); return { stores: names.length, fonts: all.filter(u => /\/gf\/.*woff2/.test(u)).length, edition: l && (await l.json()).edition }; });
    try {
      await page.goto(`${site.origin}/poster/`); await settled(page); await page.evaluate(d => window.__rstr.app.load(d), design(7, { style: 'vapor' })); await settled(page); await expect.poll(async () => (await kept()).fonts).toBeGreaterThan(0); const { fonts } = await kept();
      writeFileSync(list, JSON.stringify({ ...JSON.parse(readFileSync(list, 'utf8')), edition: 2 })); writeFileSync(sw, readFileSync(sw, 'utf8').replace(/'([0-9a-f]{12})'/, "'ba9876543210'"));
      await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }); await expect.poll(async () => { const k = await kept(); return k.stores === 1 && k.edition; }).toBe(2);
      expect((await kept()).fonts).toBeGreaterThanOrEqual(fonts);
    } finally { await context.close(); site.close(); rmSync(box, { recursive: true, force: true }); }
  });

  test('phone: a double tap on a door, on "done" and on Shuffle does one thing', async ({ browser }) => {
    const t = await open(browser, PHONE, { saved: { spec: design(5), kept: [design(1)] }, reducedMotion: 'no-preference' }), { page } = t, doors = page.locator('dialog:not(.gone)');
    // the clock of the page stands still for the two taps and says 150 ms: a slow machine needs longer for them than the guard of the app counts
    const two = async (x, y) => { const clock = ms => page.evaluate(n => { const own = globalThis.ownNow ??= performance.now.bind(performance); if (n === null) { performance.now = own; return; } if (n === 0) globalThis.held = own(); performance.now = () => globalThis.held + n; }, ms); await clock(0); await page.touchscreen.tap(x, y); await clock(150); await page.touchscreen.tap(x, y); await clock(null); };
    const middle = async s => { const b = await page.locator(s).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    for (const door of ['kept', 'menu', 'export']) { await two(...await middle(`[data-testid=${door}]`)); await expect(doors, `${door} is open`).toHaveCount(1); await page.waitForTimeout(800); const shutAt = await page.locator('dialog [data-testid=close]').boundingBox(), before = JSON.stringify((await state(page)).spec);
      await two(shutAt.x + 20, shutAt.y + shutAt.height - 30); await expect(doors, `${door} is shut`).toHaveCount(0); await page.waitForTimeout(800); expect(JSON.stringify((await state(page)).spec), 'what lies under "done" hears nothing').toBe(before); }
    await t.end();
  });

  test('with movement: a new sheet slides over the old one, a door slides away, and no press is lost', async ({ browser }) => {
    const t = await open(browser, PHONE, { reducedMotion: 'no-preference' }), { page } = t;
    await page.evaluate(() => { globalThis.was = 0; globalThis.gone = 0; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) { if (n.classList?.contains('was')) globalThis.was++; if (n.classList?.contains('gone')) globalThis.gone++; } }).observe(document.body, { childList: true, subtree: true }); });
    const first = (await state(page)).back?.length ?? 0; for (let i = 0; i < 4; i++) { await id(page, 'shuffle').click(); await page.waitForTimeout(120); } await settled(page);
    expect(await page.evaluate(() => globalThis.was)).toBeGreaterThan(0); const now = await state(page); if (now.back) expect(now.back.length - first).toBe(4);
    await id(page, 'menu').click(); await id(page, 'close').click(); await page.locator('[data-mood="clean"]').click(); await settled(page); expect((await state(page)).spec.pick.mood).toBe('clean'); expect(await page.evaluate(() => globalThis.gone)).toBe(1);
    await t.end();
  });

  test('light and dark, high contrast: the bar of the browser, and what is on', async ({ browser }) => {
    for (const [colorScheme, ground] of [['light', 'rgb(230, 229, 225)'], ['dark', 'rgb(25, 25, 26)']]) { const t = await open(browser, PHONE, { colorScheme }); expect(await t.page.locator('meta[name=theme-color]').getAttribute('content')).toBe(ground); await t.end(); }
    const t = await open(browser, PHONE, { forcedColors: 'active' }), line = s => t.page.locator(s).evaluate(e => getComputedStyle(e, '::after').translate);
    expect(await line('[data-tab="mood"]')).not.toBe(await line('[data-tab="text"]')); expect(await t.page.locator('.shuffle').evaluate(e => getComputedStyle(e).borderTopWidth)).toBe('2px');
    await t.end();
  });

  test('a phone with a notch and a home bar: nothing to press lies under them', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    for (const [w, h, st, sr, sb, sl] of [[390, 844, 47, 0, 34, 0], [844, 390, 0, 47, 21, 47], [932, 430, 0, 59, 21, 59]]) {
      await page.setViewportSize({ width: w, height: h }); await page.evaluate(v => { for (const [k, n] of Object.entries(v)) document.documentElement.style.setProperty(`--${k}`, `${n}px`); }, { st, sr, sb, sl });
      const out = s => page.evaluate(([s, w, h, st, sr, sb, sl]) => [...document.querySelectorAll(s)].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < sl - 1 || r.right > w - sr + 1 || r.top < st - 1 || r.bottom > h - sb + 1); }).map(b => b.dataset.testid ?? b.className), [s, w, h, st, sr, sb, sl]);
      expect(await out('header :is(a, button), .lock, .actions button, .stage canvas, .lane'), `${w}x${h}`).toEqual([]);
      await id(page, 'export').click(); expect(await out('.sheet, .primary'), `${w}x${h} Export`).toEqual([]); await shut(page);
      await page.locator('.stage canvas').click(); expect(await out('.pvclose'), `${w}x${h} whole`).toEqual([]); await id(page, 'preview-close').click(); await expect(page.locator('dialog')).toHaveCount(0); await page.waitForTimeout(550);
    }
    await t.end();
  });

  // in parts, for each window opens Export too: the machine of the gate is slow
  for (const [name, sizes] of Object.entries({ 'a phone': [[320, 640], [320, 480], [360, 560], [390, 664]], 'a phone on its side': [[568, 320], [844, 390], [932, 370], [932, 430]], 'a tablet and a desk': [[768, 1024], [1024, 540], [1024, 768], [1440, 900], [1920, 1080]] })) test(`it fits the window of ${name}, from 320 to 1920 px in all: nothing is cut, and what one presses is 44 px`, async ({ browser }) => {
    const t = await open(browser), { page } = t, low = [];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height }); await page.waitForTimeout(80);
      const look = what => page.evaluate(([w, h, what]) => { const bad = [], at = `${w}x${h} ${what}`, door = document.querySelector('dialog');
        for (const b of (door ?? document).querySelectorAll('button, a[href]')) { if (b.matches('.more') || !b.checkVisibility({ visibilityProperty: true })) continue; const r = b.getBoundingClientRect(), name = b.getAttribute('aria-label') || b.textContent;
          if (r.width < 43.5 || r.height < 43.5) bad.push(`${at}: ${name} is ${Math.round(r.width)} by ${Math.round(r.height)}`);
          if (!b.closest('.lane, .panel, dialog') && (r.left < -1 || r.right > w + 1 || r.top < -1 || r.bottom > h + 1)) bad.push(`${at}: ${name} leaves the window`);
          for (const f of b.querySelectorAll('.fit:not(.val)')) if (f.checkVisibility() && getComputedStyle(b).fontSize !== '0px' && (f.scrollWidth > f.clientWidth + 1 || f.textContent.endsWith('…'))) bad.push(`${at}: "${f.dataset.fit}" is cut`); }
        const s = document.querySelector('.stage canvas').getBoundingClientRect(); if (s.height < 60) bad.push(`${at}: the sheet is ${Math.round(s.height)} high`);
        if (document.documentElement.scrollWidth > w) bad.push(`${at}: the page is wider than the window`);
        return bad; }, [width, height, what]);
      low.push(...await look('mood')); await id(page, 'export').click(); low.push(...await look('Export'));
      await page.locator('.sheet').evaluate(d => { d.scrollTop = 1e4; }); if (!await page.evaluate(() => { const last = document.querySelector('[data-kind="png"]').getBoundingClientRect(), save = document.querySelector('.primary').getBoundingClientRect(); return last.bottom <= save.top + 1; })) low.push(`${width}x${height}: the last choice of Export lies under Save`);
      await shut(page); await page.waitForTimeout(520);
    }
    expect(low).toEqual([]);
    await t.end();
  });
});
