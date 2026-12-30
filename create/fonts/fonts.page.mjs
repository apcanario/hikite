// The built page of fonts (.apps/fonts/, npm run apps): the app fnt with the theme of hikite. What the app itself does is tested in fnt; here is what the theme changes, and that nothing of fnt is lost on the way.
import { readFileSync, readdirSync } from 'node:fs';

export default ({ test, expect, serve }) => test.describe('create/fonts', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1440, height: 900 }, FONT = 'hikite.fonts fnt.font.';
  /** The windows in groups, so that no test does all of them: a machine with no graphics card needs about twice the time. */
  const WINDOWS = { 'a phone': [[320, 640], [320, 480], [360, 560], [390, 664], [768, 1024]], 'a phone on its side': [[568, 320], [844, 390], [932, 370], [932, 430]], 'a large screen': [[932, 500], [1024, 540], [1024, 768], [1440, 900], [1920, 1080]] };
  const REASONS = { 'a phone': [[320, 480], [360, 640], [390, 844]], 'a phone on its side': [[568, 320], [844, 390], [932, 430]], 'a large screen': [[932, 430], [1024, 768], [1440, 900]] }; // the first one is a phone still: the page goes over to the large form while it is open
  const key = (page, name) => page.locator(`[data-key="${name}"]`), group = (page, name) => page.locator(`[data-slot="groups"] [data-key="${name}"]`).click();
  const bar = (page, name) => page.getByRole('slider', { name, exact: true }), places = page => page.locator('.places'), made = page => page.evaluate(() => { const e = document.createElement('span'); e.style.cssText = 'position:absolute;font:100px var(--made)'; e.textContent = 'Hamburgefonts'; document.querySelector('.places').append(e); const w = e.getBoundingClientRect().width; e.remove(); return w; });
  /** What stands behind a slider, or beside the forms, and is cut. */
  const cut = page => page.evaluate(() => [...document.querySelectorAll('.s :is(.n, .v, .w), .why, [data-slot="notes"] > *')].filter(n => n.checkVisibility() && getComputedStyle(n).clipPath === 'none' && n.textContent && (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1 || n.closest('.s, .ag') && !n.closest('[data-wide] .ag') && n.getBoundingClientRect().height > n.closest('.s, .ag').getBoundingClientRect().height + 1)).map(n => `${innerWidth}: ${n.textContent}`));
  const stands = async page => { await page.waitForFunction(() => document.querySelector('.places .face') && document.fonts.check('27px test6') && [...document.fonts].every(f => f.status !== 'loading')); await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))); };
  /** The page on a device: what went wrong, and each address that is not its own. */
  async function open(browser, viewport = PHONE, { hash = '', ...how } = {}) {
    const site = await serve('.apps/fonts'), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); context.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    await page.goto(`${site.origin}/index.html${hash}`); await stands(page);
    return { page, context, site, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  const box = (page, s) => page.locator(s).first().evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); });
  const fontsOn = page => page.evaluate(k => Object.keys(localStorage).filter(x => x.startsWith(k)).map(x => localStorage.getItem(x)).filter(v => v !== 'gone').map(v => JSON.parse(v)), FONT);

  test('it is on the site, open to search machines, and the page about privacy is that of hikite', () => {
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'fonts').address).toBe('fonts/');
    const page = readFileSync('dist/fonts/index.html', 'utf8'), all = readdirSync('dist/fonts', { recursive: true }).map(f => f.replaceAll('\\', '/')), code = all.filter(f => f.endsWith('.js')).map(f => readFileSync(`dist/fonts/${f}`, 'utf8')).join('\n');
    expect(page).toContain('<link rel="canonical" href="https://hikite.org/fonts/">'); expect(page).not.toContain('noindex'); expect(page.match(/rel="icon"/g)).toHaveLength(1); expect(page.match(/name="description"/g)).toHaveLength(1);
    expect(page + code).not.toMatch(/[^/]privacy\.html/); expect(all).not.toContain('privacy.html'); expect(all).toContain('licences/paper.txt');
  });

  test('phone: the rows of the drawing; a slider makes a font of one\'s own, and it is there after a new start', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    const tops = await page.evaluate(() => ['bar', 'words', 'own', 'line', 'tiles', 'groups', 'main'].map(s => Math.round(document.querySelector(`[data-slot="${s}"]`).getBoundingClientRect().top)));
    expect(tops).toEqual([...tops].sort((a, b) => a - b)); expect(new Set(tops).size).toBe(7);
    await expect(bar(page, 'Weight')).toHaveAttribute('aria-valuetext', 'light'); await expect(page.locator('#tests button').first()).toHaveAttribute('aria-pressed', 'true');
    await bar(page, 'Weight').press('End'); await expect(bar(page, 'Weight')).toHaveAttribute('aria-valuetext', 'very heavy'); await expect(page.locator('#mine button')).toHaveText(['Mine 1']);
    await page.locator('[data-pick="width"]').click(); await expect(bar(page, 'Weight')).toBeHidden(); await bar(page, 'Width').press('Home'); await expect(bar(page, 'Width')).toHaveAttribute('aria-valuetext', 'very narrow');
    expect((await fontsOn(page)).map(f => [f.name, f.s.weight, f.s.width])).toEqual([['Mine 1', 137, -40]]);
    await page.evaluate(() => localStorage.setItem('fnt.font.old', 'as it was')); await page.goto(`${t.site.origin}/index.html`); await stands(page);
    await expect(page.locator('#mine button')).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator('#mine button')).toHaveCount(1); expect(await page.evaluate(() => localStorage.getItem('fnt.font.old')), 'what fnt saved is not touched').toBe('as it was');
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: each group, and each of its controls can be used`, async ({ browser }) => {
    const t = await open(browser, size), { page } = t, bad = [];
    const look = async what => bad.push(...await page.evaluate(([what, wide]) => { const out = [], all = [...document.querySelectorAll(':is([data-slot=line], [data-slot=tiles]) :is(button, [role=slider])')].filter(b => !b.matches('.go') && b.checkVisibility());
      if (!all.length) out.push(`${what}: nothing to press`);
      for (const b of all) { const r = b.getBoundingClientRect(), n = b.ariaLabel || b.textContent; if (r.width < 43.5 || r.height < 43.5) out.push(`${what}: ${n} ${Math.round(r.width)}x${Math.round(r.height)}`); if (wide && (r.left < innerWidth - 361 || r.right > innerWidth + 1)) out.push(`${what}: ${n} leaves its column`); if (b.scrollHeight > b.clientHeight + 1) out.push(`${what}: ${n} is cut at the foot`); }
      return out; }, [what, size === DESK]));
    for (const g of ['sliders', 'more']) { await group(page, g); await look(g); if (size === PHONE) for (const b of await page.locator(`[data-slot="tiles"] [data-pane="${g}"] [data-pick]`).all()) { await b.click(); await look(await b.textContent()); await expect(page.locator('[data-slot="line"] :is(.s, .ag button):visible').first()).toBeVisible(); } }
    expect(await page.locator('[role=slider]').count()).toBeGreaterThanOrEqual(21);
    await group(page, 'deco'); await look('deco'); await page.getByRole('checkbox', { name: /^Closed tops/ }).click(); await expect(page.locator('#say')).toHaveValue(/^UVWY The quick/); await page.locator('.wide').click(); await look('deco, mix'); await expect(page.locator('.wide small')).toBeVisible(); await page.getByRole('button', { name: 'All plain' }).click(); await page.getByRole('button', { name: 'Undo All plain' }).click();
    await group(page, 'letter'); await look('letter'); await page.getByRole('button', { name: 'E', exact: true }).click(); await page.locator('.forms button').nth(1).click(); await look('letter, E'); expect(Object.keys((await fontsOn(page))[0].s.deco.forms)).toContain('E');
    await group(page, 'wrong'); await page.locator('#ten button').nth(1).click(); await look('wrong'); await expect(page.locator('#copy')).toHaveText('Copy your result: e');
    // with serifs the forms rest, and the app says how to go on
    await page.locator('#tests button').nth(2).click(); await group(page, 'deco'); await look('deco with serifs'); await page.getByRole('button', { name: 'Set Serifs to 0' }).click(); await expect(page.locator('.wide')).toBeVisible();
    expect(bad).toEqual([]);
    await t.end();
  });

  for (const [width, height] of [[360, 640], [390, 844], [1280, 800]]) for (const name of ['Shape', 'Weight']) test(`${width} px: a drag over all of ${name} goes on to its end and never back`, async ({ browser }) => {
    const t = await open(browser, { width, height }), { page } = t, show = async n => { if (width < 900) await page.locator(`[data-pick="${n.toLowerCase()}"]`).click(); };
    // Weight on a font that has the last shape already, and not at its full Intensity: there Weight rests
    if (name === 'Weight') { await show('Shape'); for (const k of ['Home', 'ArrowRight', 'End']) await bar(page, 'Shape').press(k); await expect(bar(page, 'Shape')).toHaveAttribute('aria-valuenow', '100'); }
    await show(name);
    const line = bar(page, name).locator('.bar'), at = async () => Number(await bar(page, name).getAttribute('aria-valuenow')), r = await line.boundingBox(), y = r.y + r.height / 2; await bar(page, name).press('Home');
    await page.mouse.move(r.x + 1, y); await page.mouse.down(); const seen = [], wide = new Set();
    for (let x = 0; x <= r.width + 24; x += 4) { await page.mouse.move(r.x + 1 + x, y); seen.push(await at()); wide.add((await line.boundingBox()).width); }
    await page.mouse.up(); expect(seen).toEqual([...seen].sort((a, b) => a - b)); expect(seen.at(-1)).toBe(100); expect(wide.size, 'the line keeps its width').toBe(1);
    await t.end();
  });

  test('a row that scrolls says so with an arrow, and the chosen one is in sight', async ({ browser }) => {
    const t = await open(browser), { page } = t, lane = page.locator('[data-slot="tiles"] [data-pane="sliders"] .lane');
    await expect(lane).toHaveAttribute('data-right', ''); await expect(lane).not.toHaveAttribute('data-left', ''); await lane.locator('.more[data-to="right"]').click(); await expect(lane).toHaveAttribute('data-left', '');
    await page.locator('[data-pick="spacing"]').click(); await group(page, 'more'); await group(page, 'sliders');
    await expect.poll(() => page.locator('[data-pick="spacing"]').evaluate(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })).toBe(true);
    // the row of letters stays under the finger, also when the first one of many is taken off
    await group(page, 'wrong'); const ten = page.locator('#ten'); await ten.locator('button').nth(1).click(); await ten.evaluate(e => { e.scrollLeft = 1e4; }); const was = await ten.evaluate(e => e.scrollLeft); await ten.locator('button').nth(8).click(); expect(await ten.evaluate(e => e.scrollLeft)).toBe(was);
    await t.end();
  });

  test('the letters as a page: on both grounds, one text, and the key leads back', async ({ browser }) => {
    for (const [colorScheme, first] of [['light', 'light'], ['dark', 'dark']]) for (const size of [PHONE, DESK]) {
      const t = await open(browser, size, { colorScheme }), { page } = t; await page.getByRole('button', { name: 'As a page' }).click(); const other = first === 'light' ? 'dark' : 'light';
      const [a, b, place] = await Promise.all([box(page, `.show.${first}`), box(page, `.show.${other}`), box(page, '[data-slot="words"]')]); expect(size === PHONE ? a[1] < b[1] : a[0] < b[0], 'the ground of the mode comes first').toBe(true); expect([a[0], a[1], b[2], b[3]]).toEqual(place);
      await page.locator('.show.dark h3').fill('Slow water'); await expect(page.locator('.show.light h3')).toHaveText('Slow water');
      await page.waitForTimeout(450); /* the app takes a second press at once for a double tap */ await page.getByRole('button', { name: 'As a page' }).click(); await expect(page.locator('.show.dark')).toBeHidden(); await t.end();
    }
  });

  test('the menu: a new name, Delete and back again, and the page about privacy of hikite', async ({ browser }) => {
    const t = await open(browser), { page } = t; await key(page, 'menu').click(); await expect(page.locator('[data-fact="own"]')).toContainText('Move a slider'); await expect(page.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '../privacy.html'); await key(page, 'done').click();
    await bar(page, 'Weight').press('End'); await key(page, 'menu').click(); await page.getByRole('textbox', { name: 'Name of this font' }).fill('Slow'); await page.keyboard.press('Enter'); await expect(page.locator('[data-fact="this"] b')).toHaveText('Slow');
    await page.waitForTimeout(450); await key(page, 'drop').click(); await expect(key(page, 'drop')).toHaveText('Undo delete'); expect(await fontsOn(page)).toEqual([]); await page.waitForTimeout(450); await key(page, 'drop').click(); await key(page, 'done').click(); await expect(page.locator('#mine button')).toHaveText(['Slow']); await expect(page.locator('[data-slot="door"]')).toBeHidden();
    await expect(page.getByRole('link', { name: 'Back to create' })).toHaveAttribute('href', '../create.html');
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}, with movement: Save makes the font, says that it is on its way, and is done`, async ({ browser }) => {
    const t = await open(browser, size, { reducedMotion: 'no-preference' }), { page } = t;
    // both signs go away again, so they are noted when they come
    await page.evaluate(() => { globalThis.said = []; const m = document.querySelector('[data-slot="main"]'); new MutationObserver(() => { const w = m.dataset.word; if (globalThis.said.at(-1)?.[0] !== w) globalThis.said.push([w, m.textContent.trim(), getComputedStyle(m, '::before').animationName]); }).observe(m, { attributes: true, childList: true }); });
    const file = page.waitForEvent('download'); await page.getByRole('button', { name: 'Save TTF' }).click(); const d = await file; expect(d.suggestedFilename()).toMatch(/^Letter-Test-1-\w+\.ttf$/); expect(readFileSync(await d.path()).subarray(0, 4).toString('hex')).toBe('00010000');
    await expect(key(page, 'save')).toHaveText('Save TTF'); expect(await page.evaluate(() => globalThis.said)).toEqual([['making', 'Making the font', 'made'], ['saved', 'Saved', 'none'], ['save', 'Save TTF', 'none']]);
    await t.end();
  });

  test('phone, with movement: a double tap on the menu, on "done" and on the page does one thing, and no press is lost', async ({ browser }) => {
    const t = await open(browser, PHONE, { reducedMotion: 'no-preference' }), { page } = t, root = places(page), text = () => page.locator('#mine button').count();
    /** Two taps that the page hears 150 ms apart, however slow the machine is: the app counts with the time of the event. */
    const two = async s => { const [l, u, r, b] = await box(page, s); await page.evaluate(([x, y]) => { const from = performance.now(); for (const ms of [0, 150]) { const e = document.elementFromPoint(x, y); for (const type of ['pointerdown', 'mousedown', 'click']) { const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, detail: 1 }); Object.defineProperty(ev, 'timeStamp', { value: from + ms }); e.dispatchEvent(ev); } } }, [(l + r) / 2, s.includes('done') ? b - 30 : (u + b) / 2]); };
    await two('[data-key="menu"]'); await expect(root).toHaveAttribute('data-door', ''); await page.waitForTimeout(800); await two('[data-key="done"]'); await expect(root).not.toHaveAttribute('data-door', ''); expect(await text(), 'what lies under "done" hears nothing').toBe(0); await page.waitForTimeout(800);
    await two('[data-key="page"]'); await expect(root).toHaveAttribute('data-page', ''); await page.waitForTimeout(450); await key(page, 'page').click(); await expect(root).not.toHaveAttribute('data-page', '');
    // while the door still slides away, the row under it hears the next press
    await key(page, 'menu').click(); await page.keyboard.press('Escape'); await group(page, 'more'); await expect(root).toHaveAttribute('data-group', 'more'); await page.locator('#tests button').nth(3).click(); await expect(page.locator('#tests button').nth(3)).toHaveAttribute('aria-pressed', 'true');
    await t.end();
  });

  test('a link of fnt opens the font here, and "copy link" gives one with this address', async ({ browser }) => {
    const t = await open(browser, PHONE, { permissions: ['clipboard-read', 'clipboard-write'] }), { page } = t; await bar(page, 'Weight').press('End'); await key(page, 'link').click(); await expect(key(page, 'link')).toHaveText('copied');
    const link = await page.evaluate(() => navigator.clipboard.readText()); expect(link.startsWith(t.site.origin)).toBe(true); await t.end();
    const two = await open(browser, PHONE, { hash: new URL(link).hash }); expect((await fontsOn(two.page)).map(f => f.s.weight)).toEqual([137]); await two.end();
  });

  /** Each named slider, at each size: what is cut there. */
  const whole = async (page, pick, sizes) => {
    const bad = [];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      for (const p of pick) { const b = page.locator(`[data-pick="${p}"]`); await group(page, p === 'cut' || p === 'xh' ? 'more' : 'sliders'); if (await b.isVisible()) await b.click(); bad.push(...await cut(page)); if (p === 'form') await expect(page.locator('.why'), `${width}`).toBeVisible(); }
    }
    await page.setViewportSize(DESK); return bad;
  };
  // a test for each reason: all of them in one took longer than a test may on GitHub
  for (const [where, sizes] of Object.entries(REASONS)) test(`${where}: why a slider or a form rests stands there whole, beside Smooth to square and with Serifs`, async ({ browser }) => {
    const t = await open(browser, DESK), { page } = t;
    await bar(page, 'Smooth to square').press('End'); expect(await whole(page, ['cut', 'form'], sizes)).toEqual([]); await page.locator('#tests button').first().click();
    await group(page, 'letter'); await page.locator('.forms button').nth(1).click(); await group(page, 'sliders'); await bar(page, 'Serifs').press('End'); expect(await whole(page, ['serifs'], sizes)).toEqual([]);
    await t.end();
  });
  for (const shape of ['Cassiopeia', 'Loud vowels', 'One stroke gone']) for (const [where, sizes] of Object.entries(REASONS)) test(`${where}: why a slider or a form rests stands there whole, with ${shape}`, async ({ browser }) => {
    const t = await open(browser, DESK), { page } = t;
    await bar(page, 'Shape').press('Home'); for (let i = 0; i < 25 && !(await bar(page, 'Shape').getAttribute('aria-valuetext')).startsWith(shape); i++) await bar(page, 'Shape').press('ArrowRight');
    await expect(bar(page, 'Shape')).toHaveAttribute('aria-valuetext', shape); await bar(page, 'Intensity').press('End'); await bar(page, 'Weight').press('End');
    expect(await whole(page, ['weight', 'width', 'shape', 'form', 'xh'], sizes)).toEqual([]);
    await t.end();
  });

  test('phone: the browser gives no copy: the key says "hold it", whole at each width, and the link stands there', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('no'); } } }); document.execCommand = () => false; });
    await key(page, 'link').click(); await expect(key(page, 'link')).toHaveText('hold it'); await expect(page.locator('#address')).toBeVisible();
    for (const width of [320, 360, 390]) { await page.setViewportSize({ width, height: 700 }); expect(await key(page, 'link').evaluate(b => b.scrollWidth <= b.clientWidth && [...b.childNodes].every(n => { const g = document.createRange(); g.selectNodeContents(n); return g.getBoundingClientRect().width <= b.clientWidth; }))).toBe(true); }
    expect(await cut(page)).toEqual([]);
    await t.end();
  });
  test('phone: no file can be made: the app says it on a whole plate, over the link too', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('no'); } } }); document.execCommand = () => false; URL.createObjectURL = () => { throw new Error('no'); }; });
    await key(page, 'link').click(); await expect(page.locator('#address')).toBeVisible(); await page.setViewportSize({ width: 390, height: 700 });
    await key(page, 'save').click(); const note = page.locator('#saved[data-seen]'); await expect(note).toHaveText(/not made/); expect(await note.evaluate(e => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.width === b.width; })).toBe(true);
    expect(await cut(page)).toEqual([]);
    await t.end();
  });
  test('phone: a shape that is on its way says so, and one that does not come too, and all of it is whole', async ({ browser }) => {
    const t = await open(browser), { page } = t; let come = () => {}; const wait = new Promise(ok => { come = ok; });
    await page.route('**/assets/gone-*.js', async r => { await wait; await r.abort(); }); await page.locator('[data-pick="shape"]').click(); for (let i = 0; i < 25 && !(await bar(page, 'Shape').getAttribute('aria-valuetext')).startsWith('One stroke gone'); i++) await bar(page, 'Shape').press('ArrowRight');
    expect(await bar(page, 'Shape').locator('.v').evaluate(e => getComputedStyle(e, '::after').content), 'the letters are on their way').toBe('"loading"'); for (const [width, height] of [[320, 480], [390, 844]]) { await page.setViewportSize({ width, height }); expect(await cut(page)).toEqual([]); }
    come(); await expect(page.locator('#lack')).toHaveText(/did not load/); await expect(page.locator('#lack')).toBeVisible(); expect(await cut(page)).toEqual([]);
    await t.end();
  });

  test('with no network it starts, takes another shape and saves a font', async ({ browser }) => {
    const site = await serve('dist'), context = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' }), page = await context.newPage(), bad = []; page.on('pageerror', e => bad.push(e.message)); page.on('request', r => { if (/^http/.test(r.url()) && !r.url().startsWith(site.origin)) bad.push(r.url()); });
    await page.goto(`${site.origin}/fonts/`); await stands(page); await page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(`${site.origin}/fonts/sw.js`);
    await context.setOffline(true); await page.reload(); await stands(page); const was = await made(page);
    await page.locator('[data-pick="shape"]').click(); await bar(page, 'Shape').press('End'); await expect(bar(page, 'Shape')).toHaveAttribute('aria-valuenow', '100'); await expect(bar(page, 'Shape')).not.toHaveAttribute('aria-valuetext', /load/); await expect.poll(() => made(page), 'the letters are other ones').not.toBe(was);
    const file = page.waitForEvent('download'); await page.getByRole('button', { name: 'Save TTF' }).click(); expect((await file).suggestedFilename()).toMatch(/\.ttf$/); expect(bad).toEqual([]); await context.close(); site.close();
  });

  test('light and dark, high contrast: the bar of the browser, and what is on', async ({ browser }) => {
    for (const [colorScheme, ground] of [['light', 'rgb(230, 229, 225)'], ['dark', 'rgb(25, 25, 26)']]) { const t = await open(browser, PHONE, { colorScheme }); await expect(t.page.locator('meta[name=theme-color]')).toHaveCount(1); await expect(t.page.locator('meta[name=theme-color]')).toHaveAttribute('content', ground); await t.end(); }
    const t = await open(browser, PHONE, { forcedColors: 'active' }), line = s => t.page.locator(s).evaluate(e => getComputedStyle(e, '::after').translate);
    expect(await line('[data-key="sliders"]')).not.toBe(await line('[data-key="more"]')); expect(await key(t.page, 'save').evaluate(e => getComputedStyle(e).borderTopWidth)).toBe('2px');
    await group(t.page, 'letter'); await t.page.locator('.forms button').nth(1).click(); expect(await t.page.locator('.strip .on').first().evaluate(e => getComputedStyle(e, '::before').backgroundColor !== getComputedStyle(e).backgroundColor), 'the point of a letter with another form').toBe(true); await group(t.page, 'sliders');
    expect(await t.page.evaluate(() => [...document.querySelectorAll('[data-slot="line"] .s:not([hidden]) :is(.fill, .k)')].filter(e => e.checkVisibility()).map(e => getComputedStyle(e).backgroundColor !== getComputedStyle(document.body).backgroundColor))).toEqual([true, true]);
    await t.end();
  });

  test('a phone with a notch and a home bar: nothing to press lies under them', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    for (const [w, h, st, sr, sb, sl] of [[390, 844, 47, 0, 34, 0], [844, 390, 0, 47, 21, 47], [932, 430, 0, 59, 21, 59]]) {
      await page.setViewportSize({ width: w, height: h }); await page.evaluate(v => { for (const [k, n] of Object.entries(v)) document.documentElement.style.setProperty(`--${k}`, `${n}px`); }, { st, sr, sb, sl });
      const out = s => page.evaluate(([s, w, h, st, sr, sb, sl]) => [...document.querySelectorAll(s)].filter(b => { const r = b.getBoundingClientRect(); return b.checkVisibility({ visibilityProperty: true }) && r.width && (r.left < sl - 1 || r.right > w - sr + 1 || r.top < st - 1 || r.bottom > h - sb + 1); }).map(b => b.dataset.key ?? b.className), [s, w, h, st, sr, sb, sl]);
      expect(await out('[data-slot="bar"] :is(a, button), .lane, .s, #say, [data-slot="main"], [data-slot="second"]'), `${w}x${h}`).toEqual([]);
      await key(page, 'menu').click(); expect(await out('[data-slot="door"], [data-key="done"]'), `${w}x${h} menu`).toEqual([]); await key(page, 'done').click(); await page.waitForTimeout(450);
    }
    await t.end();
  });

  for (const [where, sizes] of Object.entries(WINDOWS)) test(`${where}: it fits the window from 320 to 1920 px: nothing is cut, and what one presses is 44 px`, async ({ browser }) => {
    const t = await open(browser), { page } = t, low = [];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height }); await page.waitForTimeout(80);
      const look = what => page.evaluate(([w, h, what]) => { const bad = [], at = `${w}x${h} ${what}`, door = what === 'menu' && document.querySelector('[data-slot="door"]');
        for (const b of (door || document).querySelectorAll('button, a[href], [role=slider]')) { if (b.matches('.go') || !b.checkVisibility({ visibilityProperty: true })) continue; const r = b.getBoundingClientRect(), name = b.getAttribute('aria-label') || b.textContent;
          if (r.width < 43.5 || r.height < 43.5) bad.push(`${at}: ${name} is ${Math.round(r.width)} by ${Math.round(r.height)}`);
          if (!b.closest('.lane, [data-slot="tiles"], .facts') && (r.left < -1 || r.right > w + 1 || r.top < -1 || r.bottom > h + 1)) bad.push(`${at}: ${name} leaves the window`);
          if (b.matches('[role=slider]')) for (const n of b.querySelectorAll('.n, .v, .w')) if (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 3) bad.push(`${at}: "${n.textContent}" is cut`);
          if (b.scrollWidth > b.clientWidth + 1 && !b.closest('.box, [data-slot="foot"]')) bad.push(`${at}: ${name} is wider than its field`); }
        const s = document.querySelector('#say'), r = s.getBoundingClientRect(); if (r.height < 60 || s.scrollHeight > s.clientHeight + 1) bad.push(`${at}: the words have ${Math.round(r.height)} px and need ${s.scrollHeight}`);
        if (document.documentElement.scrollWidth > w) bad.push(`${at}: the page is wider than the window`);
        return bad; }, [width, height, what]);
      for (const g of ['deco', 'wrong', 'letter', 'more', 'sliders']) { await group(page, g); low.push(...await look(g)); } if (await page.locator('[data-pick="bends"]').isVisible()) { await page.locator('[data-pick="bends"]').click(); low.push(...await look('bends')); }
      await key(page, 'menu').click(); low.push(...await look('menu')); await key(page, 'done').click(); await page.waitForTimeout(450);
    }
    expect(low).toEqual([]);
    await t.end();
  });
});
