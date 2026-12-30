// The built page of video (.apps/video/, npm run apps): the app vdo with the theme of hikite. What the app itself does is tested in vdo; here is what the theme changes, and that nothing of vdo is lost on the way.
import { readFileSync, readdirSync } from 'node:fs';

export default ({ test, expect, serve }) => test.describe('create/video', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1440, height: 900 };
  /** What vdo saved on a device where the last film was one of Brutalist. With no graphics card, as on GitHub, its shader starts in half a second, and that of a new visit in more than two. */
  const LIGHT = { s: { work: { theme: 'brutalist', scene: 'crush' } } };
  /** The page on a device: what went wrong, and each address that is not its own. `saved`: null is a first visit. */
  async function open(browser, viewport = PHONE, { saved = LIGHT, ...how } = {}) {
    const site = await serve('.apps/video'), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); context.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    if (saved) await page.addInitScript(s => { if (!localStorage.getItem('hikite.video.vdo')) localStorage.setItem('hikite.video.vdo', s); }, JSON.stringify(saved));
    await page.goto(`${site.origin}/index.html`); await page.waitForFunction(() => window.vdo && document.querySelector('[data-slot="picture"] canvas')?.width > 200);
    return { page, context, site, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  const state = page => page.evaluate(() => JSON.parse(JSON.stringify(window.vdo.run.s))), key = (page, name) => page.locator(`#app > [data-slot] > [data-name="${name}"]`), main = page => page.locator('#app > [data-slot="foot"] > [data-slot="main"]');
  const group = (page, name) => page.locator(`#app > [data-slot="groups"] [data-name="${name}"]`).click(), tile = (page, id) => page.locator(`#app > [data-slot="tiles"] [data-name="${id}"]`).click(), choice = (page, id, i) => page.locator(`[data-control="${id}"] .chips > button`).nth(i);
  const shut = async page => { await page.waitForTimeout(400); await page.getByRole('button', { name: 'done' }).click(); await expect(page.locator('.sheet')).toHaveCount(0); await page.waitForTimeout(400); };

  test('it is on the site, open to search machines, and its privacy is that of hikite', () => {
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'video').address).toBe('video/');
    const page = readFileSync('dist/video/index.html', 'utf8'), code = readdirSync('dist/video/assets').filter(f => f.endsWith('.js')).map(f => readFileSync(`dist/video/assets/${f}`, 'utf8')).join('\n');
    expect(page).toContain('<link rel="canonical" href="https://hikite.org/video/">'); expect(page).not.toMatch(/noindex|rel="manifest"/); for (const one of [/rel="icon"/g, /<meta name="description"/g]) expect(page.match(one)).toHaveLength(1);
    expect(code).toContain('../privacy.html'); expect(code).not.toContain('apcanario.github.io'); expect(readdirSync('dist/video').sort()).toEqual(['assets', 'index.html', 'sw.js']);
  });

  test('a first visit: the rows of the drawing, and the first film', async ({ browser }) => {
    const t = await open(browser, PHONE, { saved: null }), { page } = t;
    const tops = await page.evaluate(() => ['bar', 'picture', 'own', 'line', 'tiles', 'groups', 'foot'].map(s => Math.round(document.querySelector(`#app > [data-slot="${s}"]`).getBoundingClientRect().top)));
    expect(tops).toEqual([...tops].sort((a, b) => a - b)); expect(new Set(tops).size).toBe(7); expect((await state(page)).work.theme).toBe('swiss'); await expect(main(page)).toHaveAccessibleName('Play');
    await t.end();
  });

  test('the film of a first visit waits for Play, and Pause stops it', async ({ browser }) => {
    const t = await open(browser, PHONE, { saved: null }), { page } = t; await expect(main(page)).toHaveAccessibleName('Play'); await main(page).click(); await expect(main(page)).toHaveAccessibleName('Pause'); await main(page).click(); await expect(main(page)).toHaveAccessibleName('Play');
    await t.end();
  });

  test('a theme, and Undo takes it back', async ({ browser }) => {
    const t = await open(browser), { page } = t, first = (await state(page)).work; expect(first.theme).toBe('brutalist');
    await choice(page, 'theme', 3).click(); const now = (await state(page)).work; expect(now.theme).toBe('liquid'); await key(page, 'undo').click(); expect((await state(page)).work).toMatchObject({ theme: 'brutalist', scene: first.scene });
    await t.end();
  });

  test('a scene and Hold; and all of it is there after a reload, under names of its own', async ({ browser }) => {
    const t = await open(browser), { page } = t, first = (await state(page)).work;
    await choice(page, 'scene', 2).click(); const { scene } = (await state(page)).work; expect(scene).not.toBe(first.scene);
    await key(page, 'held').click(); expect((await state(page)).desk.held).toBe(true); await expect(key(page, 'held')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => { const { work, desk } = JSON.parse(localStorage.getItem('hikite.video.vdo')).s; return [work.scene, desk?.held]; })).toEqual([scene, true]); expect(await page.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('hikite.video')))).toEqual([]);
    await page.reload(); await page.waitForFunction(() => window.vdo); expect((await state(page)).work.scene).toBe(scene); await expect(key(page, 'held')).toHaveAttribute('aria-pressed', 'true');
    await key(page, 'undo').click(); expect((await state(page)).work.scene, 'the last steps are kept too').toBe(first.scene);
    await t.end();
  });

  /** What a person cannot press as it stands: too small, out of the window, or cut. */
  const SIZES = (page, what) => page.evaluate(async what => { await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); /* the theme dresses a new row before it is painted */ const out = [], all = [...document.querySelectorAll('#app :is(button, a, input)')].filter(b => b.checkVisibility({ visibilityProperty: true }) && !b.matches('.more, .drop'));
      for (const b of all) { const r = b.getBoundingClientRect(), n = b.dataset.name ?? b.getAttribute('aria-label') ?? b.textContent; if (r.width < 43.5 || r.height < 43.5) out.push(`${what}: ${n} ${Math.round(r.width)}x${Math.round(r.height)}`); if (!b.closest('.lane, [data-slot="tiles"], [data-slot="line"], .sheet') && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) out.push(`${what}: ${n} leaves the window`); if (b.scrollWidth > b.clientWidth + 1 && !b.matches('input, [data-slot="main"], [data-slot="second"]')) out.push(`${what}: ${n} is cut`); }
      if (![...document.querySelectorAll('[data-slot="picture"] canvas')].some(c => c.getBoundingClientRect().height >= 60)) out.push(`${what}: no picture`); return out; }, what);
  const WINDOWS = [['phone', PHONE], ['a small phone on its side', { width: 568, height: 320 }], ['a low wide window', { width: 1000, height: 520 }], ['desk', DESK]];
  // Swiss has the most names for scenes and the most colours, so those groups are looked at on a first visit. Each theme has one shader, and with no graphics card its start takes about 2 s: a test starts one, or two at the most
  for (const [name, size] of WINDOWS) for (const [groups, how] of [[['Scene'], { saved: null }], [['Film'], { saved: null }], [['Colour'], { saved: null }], [['Form', 'Effects'], {}], [['Sound'], {}]]) test(`${name}: ${groups.join(' and ')}, each of their controls can be used`, async ({ browser }) => {
    const t = await open(browser, size, how), { page } = t, bad = [];
    const look = async what => bad.push(...await SIZES(page, what));
    for (const g of groups) { await group(page, g); if (g === 'Sound') await choice(page, 'source', 1).click(); await look(g); for (const id of await page.locator('#app > [data-slot="tiles"] > .names > button').evaluateAll(l => l.map(b => b.dataset.name))) { await tile(page, id); await look(`${g}, ${id}`); } }
    expect(bad).toEqual([]);
    await t.end();
  });

  for (const [name, size] of WINDOWS) for (const [groups, work] of [[['Themes', 'Colours'], { theme: 'swiss', scene: 'one', source: 'beat' }], [['Tempo', 'Sound', 'Output'], { ...LIGHT.s.work, source: 'beat' }]]) test(`${name}: the pads with ${groups.join(', ')} can be used`, async ({ browser }) => {
    // Swiss has the longest names on the pads and the most colours; with the beat on, as a person plays
    const t = await open(browser, size, { saved: { s: { work } } }), { page } = t, bad = []; await key(page, 'play').click(); await expect(page.locator('.play-pads .pad').first()).toContainText(work.theme === 'swiss' ? 'Fine lines' : 'Slabs');
    for (const g of groups) { await page.locator(`.play [data-name="${g}"]`).click(); bad.push(...await SIZES(page, g)); }
    expect(bad).toEqual([]); await t.end();
  });

  test('a row that scrolls says so with an arrow, and the chosen one comes out from under it', async ({ browser }) => {
    const t = await open(browser), { page } = t, free = () => page.evaluate(() => { const l = document.querySelector('#app > [data-slot="tiles"]'), a = l.querySelector('[aria-pressed="true"]').getBoundingClientRect(); return a.left >= (l.hasAttribute('data-left') ? 45 : 0) && a.right <= innerWidth - (l.hasAttribute('data-right') ? 45 : 0) + 1; });
    await group(page, 'Colour'); const lane = page.locator('#app > [data-slot="tiles"]'); await expect(lane).toHaveAttribute('data-right', ''); await expect(lane).not.toHaveAttribute('data-left', '');
    await tile(page, 'wander'); await expect.poll(free).toBe(true); await lane.locator('.more[data-to="right"]').click(); await expect(lane).not.toHaveAttribute('data-right', ''); await tile(page, 'drift'); await expect.poll(free).toBe(true);
    await t.end();
  });

  test('a new row is dressed in the same step in which vdo makes it, so no press comes before', async ({ browser }) => {
    const t = await open(browser), { page } = t; await group(page, 'Colour');
    expect(await page.evaluate(() => { document.querySelector('#app > [data-slot="tiles"] [data-name="wander"]').click(); return document.querySelector('[data-control="wander"] .switch').dataset.one; })).toBe('Keep them');
    await t.end();
  });

  test('a choice of two: a press on the one that is on changes nothing, and in the middle it is a switch', async ({ browser }) => {
    const t = await open(browser), { page } = t; await group(page, 'Colour'); await tile(page, 'wander');
    const two = page.locator('[data-control="wander"] .switch'), box = await two.boundingBox(), half = i => page.mouse.click(box.x + box.width * (i ? .75 : .25), box.y + box.height / 2);
    await half(0); expect((await state(page)).work.wander, 'a press on the one that is on changes nothing').toBe(false); await half(1); expect((await state(page)).work.wander).toBe(true); await half(1); expect((await state(page)).work.wander).toBe(true); await two.press('Enter'); expect((await state(page)).work.wander).toBe(false);
    // a voice presses in the middle: there it is a switch, both ways
    for (const now of [true, false]) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); expect((await state(page)).work.wander).toBe(now); }
    await t.end();
  });

  test('several effects at once, and what a slider says', async ({ browser }) => {
    const t = await open(browser), { page } = t; await group(page, 'Effects'); await tile(page, 'mix'); await choice(page, 'mix', 0).click(); await choice(page, 'mix', 5).click(); expect((await state(page)).work.over).toMatchObject({ grain: 50, print: 50 });
    await tile(page, 'over-print'); await page.locator('[data-control="over-print"] input').fill('90'); expect((await state(page)).work.over.print).toBe(90); await expect(page.locator('[data-control="over-print"] output')).toHaveAttribute('data-says', 'very high');
    // at its lowest the effect is still on, so the slider stays under the finger; Mix takes it away
    const strong = page.locator('[data-control="over-print"] input'), line = await strong.boundingBox(); await strong.press('Home'); await expect(strong).toBeFocused(); expect((await state(page)).work.over.print).toBe(1);
    await page.mouse.move(line.x + line.width / 2, line.y + 20); await page.mouse.down(); await page.mouse.move(line.x - 20, line.y + 20, { steps: 4 }); await page.mouse.move(line.x + line.width / 2, line.y + 20, { steps: 4 }); await page.mouse.up(); expect((await state(page)).work.over.print).toBeGreaterThan(30);
    await tile(page, 'mix'); await choice(page, 'mix', 5).click(); await expect(page.locator('[data-slot="tiles"] [data-name="over-print"]')).toHaveCount(0);
    await t.end();
  });

  test('a sound brings the controls that follow it', async ({ browser }) => {
    const t = await open(browser), { page } = t; await group(page, 'Sound'); await expect(page.locator('.say')).toHaveText('The film goes by its own tempo'); await choice(page, 'source', 1).click(); await expect(page.locator('[data-slot="tiles"] [data-name="react"]')).toBeVisible();
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: Export takes the place of Play; a second tap hits nothing in the door`, async ({ browser }) => {
    const t = await open(browser, size, { reducedMotion: 'no-preference' }), { page } = t, was = (await state(page)).desk, at = await key(page, 'out').boundingBox();
    await page.mouse.dblclick(at.x + at.width / 2, at.y + at.height / 2); await expect(page.locator('.sheet[data-is="export"]:not(.gone)')).toHaveCount(1); expect((await state(page)).desk).toEqual(was);
    await expect(main(page)).toHaveAccessibleName('Save the film'); const row = id => page.locator(`.sheet:not(.gone) [data-control="${id}"]`);
    await expect(row('closed')).toHaveAttribute('data-says', 'the end is the beginning'); await expect(row('seconds')).toHaveAttribute('data-says', '15 s'); await expect(page.locator('.sheet .shape')).toHaveAttribute('data-says', /^of the screen, \d+ x \d+$/);
    await page.waitForTimeout(800); await choice(page, 'seconds', 0).click(); await expect(row('seconds')).toHaveAttribute('data-says', '8 s');
    await page.getByRole('button', { name: 'done' }).click(); await expect(page.locator('.sheet')).toHaveCount(0); await expect(main(page)).toHaveAccessibleName('Play');
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: Save begins to make the film and says so, and Cancel ends it`, async ({ browser }) => {
    const t = await open(browser, size, { reducedMotion: 'no-preference' }), { page } = t; await key(page, 'out').click(); await expect(main(page)).toHaveAccessibleName('Save the film');
    // that the file is a film is tested in vdo: here it is only asked for, and ended again
    await main(page).click(); await expect(main(page)).toBeDisabled(); await expect(main(page)).toHaveAccessibleName('Making the film'); await expect(page.locator('#app')).toHaveAttribute('data-making', ''); await page.locator('.sheet .stop').click(); await expect(main(page)).toHaveAccessibleName('Save the film');
    await expect(page.locator('.toast'), 'it was ended, and not finished').toHaveText('Stopped: no file was made');
    await page.getByRole('button', { name: 'done' }).click(); await expect(page.locator('.sheet')).toHaveCount(0); await expect(main(page)).toHaveAccessibleName('Play');
    await t.end();
  });

  test('the menu: Kept, its Delete, and privacy', async ({ browser }) => {
    const t = await open(browser), { page } = t; const { theme, scene } = (await state(page)).work; await key(page, 'keep').click(); await choice(page, 'scene', 4).click(); expect((await state(page)).work.scene).not.toBe(scene); await key(page, 'keep').click(); await key(page, 'menu').click();
    await expect(page.getByRole('heading', { name: 'video' })).toBeVisible(); await expect(page.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '../privacy.html'); await page.waitForTimeout(400);
    await page.getByRole('button', { name: /^Kept/ }).click(); await expect(page.locator('.kept .one')).toHaveCount(2); await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Delete', exact: true }).click(); const one = await page.locator('.kept .one').first().boundingBox(); await page.mouse.click(one.x + 20, one.y + 40); await expect(page.locator('.kept .one')).toHaveCount(1);
    await page.getByRole('button', { name: 'Press the ones to delete' }).click(); await page.locator('.kept .pic').click(); await expect(page.locator('.sheet')).toHaveCount(0); expect((await state(page)).work).toMatchObject({ theme, scene }); await page.waitForTimeout(400);
    await key(page, 'menu').click(); await shut(page); await t.end();
  });

  test('Start again gives the first film, and Undo brings the other one back', async ({ browser }) => {
    const t = await open(browser), { page } = t, { theme, scene } = (await state(page)).work; await key(page, 'menu').click(); await page.waitForTimeout(400); await page.getByRole('button', { name: /^Start again/ }).click(); await expect(page.locator('.sheet')).toHaveCount(0); expect((await state(page)).work.theme).toBe('swiss'); await page.waitForTimeout(400);
    await key(page, 'undo').click(); expect((await state(page)).work).toMatchObject({ theme, scene }); await t.end();
  });

  test('a door holds the keyboard: Tab goes to no row that lies under it, and "done" gives the focus back', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    for (const name of ['out', 'menu']) {
      await key(page, name).focus(); await page.keyboard.press('Enter'); await expect(page.locator('.sheet')).toHaveCount(1); const under = [];
      for (let i = 0; i < 24; i++) { await page.keyboard.press('Tab'); under.push(await page.evaluate(() => { const e = document.activeElement; return e.closest('[data-slot="picture"], [data-slot="own"], [data-slot="line"], [data-slot="tiles"], [data-slot="groups"]') ? e.dataset.name ?? e.textContent : null; })); }
      expect(under.filter(Boolean)).toEqual([]); await page.getByRole('button', { name: 'done' }).press('Enter'); await expect(page.locator('.sheet')).toHaveCount(0); await expect(key(page, name)).toBeFocused();
    }
    await t.end();
  });

  test('while the film plays the theme does nothing that nobody asked for', async ({ browser }) => {
    const t = await open(browser), { page } = t; await main(page).click(); await page.waitForTimeout(500);
    // the theme sets --room of a row each time it measures one; the film writes its words again with each picture
    const measured = await page.evaluate(async () => { let n = 0; const see = new MutationObserver(l => { n += l.length; }); see.observe(document.querySelector('#app > [data-slot="groups"] > .names'), { attributes: true, attributeFilter: ['style'] }); await new Promise(ok => setTimeout(ok, 1200)); see.disconnect(); return n; });
    expect(measured).toBe(0); await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['a small desk', { width: 1280, height: 800 }]]) test(`${name}: the shapes of the film are in sight with no door open, one changes the film, and Undo, Next, Export and a reload know it`, async ({ browser }) => {
    const t = await open(browser, size), { page } = t, cells = page.getByRole('radiogroup', { name: 'Format' }).getByRole('radio'), on = page.locator('[data-slot="format"] [aria-checked="true"]'), now = async () => (await state(page)).work.format, film = () => page.locator('#app > [data-slot="picture"] .stage > canvas:not(.was)').evaluate(c => { const r = c.getBoundingClientRect(); return r.width / r.height; });
    await expect(page.locator('.sheet')).toHaveCount(0); await expect(cells).toHaveText(['Screen', '9:16', '4:5', 'Square', '16:9']); await expect(on).toHaveText('Screen');
    const at = await cells.evaluateAll(l => l.map(b => { const r = b.getBoundingClientRect(); return { top: r.top, wide: r.width, high: r.height, hit: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }; })), work = await page.locator('#app > [data-slot="picture"]').boundingBox();
    expect(at.every(r => r.hit && r.high >= 44 && r.top === at[0].top), 'one row, and nothing lies over it').toBe(true); expect(Math.max(...at.map(r => r.wide)) - Math.min(...at.map(r => r.wide)), 'equal cells').toBeLessThanOrEqual(1); expect(Math.abs(at[0].top - work.y - work.height), 'at the foot of the picture').toBeLessThanOrEqual(1);
    for (const [word, format, ratio] of [['16:9', '16:9', 16 / 9], ['Square', '1:1', 1], ['4:5', '4:5', 4 / 5], ['9:16', '9:16', 9 / 16]]) { await cells.filter({ hasText: word }).click(); await expect(on).toHaveText(word); expect(await now()).toBe(format); await expect.poll(async () => Math.abs(await film() - ratio)).toBeLessThan(.02); }
    await key(page, 'undo').click(); await expect(on).toHaveText('4:5'); expect(await now()).toBe('4:5');
    await key(page, 'next').click(); await expect(on).toHaveText('4:5'); expect(await now(), 'the next scene keeps it').toBe('4:5');
    await on.focus(); await page.keyboard.press('ArrowRight'); await expect(on).toHaveText('Square'); await expect(on).toBeFocused();
    await key(page, 'out').click(); await expect(page.locator('.sheet .shape')).toHaveAttribute('data-says', /^square, 1080 x 1080$/); await shut(page);
    await page.reload(); await page.waitForFunction(() => window.vdo && document.querySelector('[data-slot="format"]')); await expect(on).toHaveText('Square');
    await t.end();
  });

  test('the shape of the film: Kept, Start again, while it plays, and no more in Form', async ({ browser }) => {
    const t = await open(browser), { page } = t, on = page.locator('[data-slot="format"] [aria-checked="true"]'), press = f => page.locator(`[data-format="${f}"]`).click(), menu = async () => { await key(page, 'menu').click(); await page.waitForTimeout(400); }, now = async () => (await state(page)).work.format;
    await press('16:9'); await key(page, 'keep').click(); await press('4:5'); await menu(); await page.locator('.sheet [data-way]').filter({ hasText: 'Kept' }).click(); await page.waitForTimeout(400); await page.locator('.sheet .kept .pic').first().click(); await expect(on).toHaveText('16:9'); expect(await now()).toBe('16:9');
    await expect(page.locator('.sheet')).toHaveCount(0); await page.waitForTimeout(400); await main(page).click(); await expect(main(page)).toHaveAccessibleName('Pause'); await press('9:16'); await expect(on).toHaveText('9:16'); await expect(main(page), 'it plays on').toHaveAccessibleName('Pause'); await main(page).click();
    await menu(); await page.getByRole('button', { name: /^Start again/ }).click(); await expect(on).toHaveText('Screen'); expect(await now()).toBe('screen');
    await expect(page.locator('.sheet')).toHaveCount(0); await page.waitForTimeout(400); await group(page, 'Form'); await expect(page.locator('#app > [data-slot="tiles"] [data-name]').first()).toBeVisible(); await expect(page.locator('#app > [data-slot="tiles"] [data-name="format"], [data-control="format"]')).toHaveCount(0);
    await t.end();
  });

  test('the shape of the film beside an open Export: it can be pressed where no door covers it, and rests while the film is made', async ({ browser }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 844, height: 390 }]) { const t = await open(browser, size), { page } = t, says = page.locator('.sheet .shape'), wide = page.locator('[data-format="16:9"]'), square = page.locator('[data-format="1:1"]');
      await key(page, 'out').click(); await page.waitForTimeout(400); await wide.click(); await expect(says).toHaveAttribute('data-says', '16:9, 1920 x 1080');
      await main(page).click(); await expect(main(page)).toHaveAccessibleName('Making the film'); await expect(square).toBeDisabled(); await expect(says).toHaveAttribute('data-says', '16:9, 1920 x 1080');
      await page.locator('.sheet .stop').click(); await expect(main(page)).toHaveAccessibleName('Save the film'); await expect(square).toBeEnabled(); await square.click(); await expect(says).toHaveAttribute('data-says', 'square, 1080 x 1080'); await t.end(); }
  });

  test('the row of the shapes leaves with the others for See and for the pads', async ({ browser }) => {
    const t = await open(browser), { page } = t, row = page.locator('[data-slot="format"]'); await page.locator('[data-format="16:9"]').click();
    await key(page, 'see').click(); await expect(row).not.toBeVisible(); await page.mouse.click(200, 400); await expect(row).toBeVisible();
    await key(page, 'play').click(); await expect(row).not.toBeVisible(); await page.getByRole('button', { name: 'Pads' }).click(); await expect(row).toBeVisible(); await t.end();
  });

  test('the row of the shapes fits each window', async ({ browser }) => {
    const t = await open(browser), { page } = t; await page.locator('[data-format="16:9"]').click(); // a page of its own: after See and the pads the browser can still be full screen, and such a window takes no other size
    for (const [width, height] of [[320, 480], [320, 640], [360, 560], [390, 664], [568, 320], [844, 390], [932, 430], [932, 520], [768, 1024], [1024, 768], [1440, 900]]) { await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => { const box = e => e.getBoundingClientRect(), work = box(document.querySelector('#app > [data-slot="picture"]')), main = box(document.querySelector('#app [data-slot="main"]')), out = [];
        for (const b of document.querySelectorAll('[data-slot="format"] > button')) { const r = box(b); if (r.width < 43.5 || r.height < 43.5) out.push(`${b.textContent} is ${Math.round(r.width)} by ${Math.round(r.height)}`); if (b.scrollWidth > b.clientWidth) out.push(`${b.textContent} is cut`); if (Math.abs(r.top - work.bottom) > 2 || r.left < work.left - 1 || r.right > work.right + 1) out.push(`${b.textContent} is not at the foot of the picture`); }
        if (main.bottom > innerHeight + 1 || main.height < 44) out.push('Play leaves the window'); if (work.height < 100) out.push(`the picture is ${Math.round(work.height)} high`);
        for (const b of document.querySelectorAll('#app > [data-slot="own"] > button')) if (box(b).height < 43.5) out.push(`${b.textContent} is low`); return out; }), `${width}x${height}`).toEqual([]); }
    await t.end();
  });

  // The fifth theme (HK-73): the eleven living pictures of escape. That each saved film is the film that was seen is tested in vdo, in its full run.
  const ESCAPE = { s: { work: { theme: 'escape', scene: 'tide' } } }, ELEVEN = ['Tide', 'Rings', 'Light', 'Wind', 'Ink', 'Drift', 'Wave', 'Aurora', 'Sun', 'River', 'Whirl'];
  for (const [name, size, colorScheme] of [['phone', PHONE, 'light'], ['desk', DESK, 'dark']]) test(`${name}, ${colorScheme}: Escape stands beside the four themes, and each of its eleven scenes is a picture of its own that moves`, async ({ browser }) => {
    const t = await open(browser, size, { colorScheme }), { page } = t, words = id => page.locator(`[data-control="${id}"] .chips > button`);
    await expect(words('theme')).toHaveText(['Swiss', 'Phosphor', 'Brutalist', 'Liquid', 'Escape']); await choice(page, 'theme', 4).click(); await expect(words('scene')).toHaveText(ELEVEN);
    /** The film in small, and how far its darkest point is from its lightest. */
    const film = () => page.evaluate(async () => { await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 40; g.drawImage(document.querySelector('[data-slot="picture"] .stage > canvas:not(.was)'), 0, 0, 40, 40); const d = [...g.getImageData(0, 0, 40, 40).data].filter((_, i) => i % 4 < 3); return { text: d.join(), range: d.reduce((a, v) => Math.max(a, v), 0) - d.reduce((a, v) => Math.min(a, v), 255) }; });
    const seen = new Set(); for (let i = 0; i < ELEVEN.length; i++) { await choice(page, 'scene', i).click(); await expect(choice(page, 'scene', i)).toHaveAttribute('aria-checked', 'true'); await expect.poll(async () => { const f = await film(); return f.range > 40 && !seen.has(f.text); }, ELEVEN[i]).toBe(true); seen.add((await film()).text); }
    const still = (await film()).text; await main(page).click(); await expect(main(page)).toHaveAccessibleName('Pause'); await expect.poll(async () => (await film()).text !== still).toBe(true); await t.end();
  });

  test('a phone of 320 px: the five themes, the eleven scenes and the ten banks of the pads can all be reached and pressed', async ({ browser }) => {
    const t = await open(browser, { width: 320, height: 640 }, { saved: ESCAPE }), { page } = t, bad = await SIZES(page, 'Scene');
    /** Each word of a row, brought into sight, is whole and not under an arrow. */
    const whole = row => page.locator(row).evaluate(async (row, name) => { const out = []; for (const b of row.querySelectorAll(':scope > button')) { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) || b.scrollWidth > b.clientWidth) out.push(`${name}: ${b.textContent}`); } return out; }, row);
    bad.push(...await whole('[data-control="theme"] .chips'), ...await whole('[data-control="scene"] .chips')); await choice(page, 'scene', 10).click(); expect((await state(page)).work.scene).toBe('whirl');
    await key(page, 'play').click(); await expect(page.locator('.play-banks > button')).toHaveCount(10); bad.push(...await SIZES(page, 'Themes'), ...await whole('.play-banks'));
    const pads = page.locator('.play-pads .pad'); await page.getByRole('button', { name: 'Escape 1' }).click(); await expect(pads).toHaveText(ELEVEN.slice(0, 8).map((n, i) => `${i + 1}${n}`)); await page.getByRole('button', { name: 'Escape 2' }).click(); await expect(pads).toHaveText([...ELEVEN.slice(8).map((n, i) => `${i + 1}${n}`), '4', '5', '6', '7', '8']);
    expect(bad).toEqual([]); await t.end();
  });

  test('a film of Escape is saved from the page, and the file plays', async ({ browser }) => {
    const t = await open(browser, PHONE, { saved: ESCAPE, acceptDownloads: true }), { page } = t; await page.locator('[data-format="1:1"]').click();
    await page.evaluate(() => window.vdo.run.put(s => ({ ...s, desk: { ...s.desk, seconds: 3, frames: 24, sound: false } }))); // the shortest film: a machine with no graphics chip draws each picture slowly
    await key(page, 'out').click(); await page.waitForTimeout(400); const come = page.waitForEvent('download'); await main(page).click(); const file = await come; expect(file.suggestedFilename()).toMatch(/^vdo-escape-.*\.mp4$/);
    const film = await page.evaluate(async data => { const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'video/mp4' })); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(v.error.message)); }); return [v.videoWidth, v.videoHeight, Math.round(v.duration)]; }, readFileSync(await file.path()).toString('base64'));
    expect(film).toEqual([1080, 1080, 3]); await t.end();
  });

  /** What the video of four themes wrote on a device, word for word: a kept film, and another one as the film of now. */
  const BEFORE = '{"s":{"work":{"theme":"brutalist","seed":64,"scene":"press","call":1,"from":null,"evolve":50,"speed":50,"density":45,"size":55,"trail":60,"palette":"oxide","ground":"own","first":false,"inks":2,"wander":false,"drift":60,"pool":["press","slice","crush","topple"],"source":"none","react":60,"bass":100,"middle":80,"high":60,"hold":35,"format":"4:5","effect":"none","over":{"grain":0,"glitch":0,"bokeh":0,"film":0,"tape":0,"print":0,"glow":0},"kick":60},"desk":{"held":false,"frames":30,"sound":true,"seconds":15,"closed":true,"left":[]}},"kept":[{"theme":"brutalist","seed":889,"scene":"towers","call":0,"from":{"row":[{"kind":"loop","visit":{"scene":5,"inks":[0,1,2],"v":[0.6503060339018703,0.3713908276986331,0.06656228937208652,0.3101235027424991],"shift":0},"beats":8,"turn":0,"clock":0}],"at":0,"step":0,"round":0,"t":0,"stood":0,"time":0},"evolve":50,"speed":60,"density":50,"size":50,"trail":60,"palette":"concrete","ground":"own","first":false,"inks":2,"wander":false,"drift":60,"pool":["press","crush","type","break","hall","towers","topple","slice","bars","swell"],"source":"none","react":60,"bass":100,"middle":80,"high":60,"hold":35,"format":"screen","effect":"none","over":{"grain":0,"glitch":0,"bokeh":0,"film":0,"tape":0,"print":0,"glow":0},"kick":60}],"undo":[{"last":0},{"work":{"theme":"brutalist","seed":889,"scene":"towers","call":0,"from":null,"evolve":50,"speed":60,"density":50,"size":50,"trail":60,"palette":"concrete","ground":"own","first":false,"inks":2,"wander":false,"drift":60,"pool":["press","crush","type","break","hall","towers","topple","slice","bars","swell"],"source":"none","react":60,"bass":100,"middle":80,"high":60,"hold":35,"format":"screen","effect":"none","over":{"grain":0,"glitch":0,"bokeh":0,"film":0,"tape":0,"print":0,"glow":0},"kick":60}},{"work":{"theme":"brutalist","seed":64,"scene":"press","call":1,"from":null,"evolve":50,"speed":50,"density":45,"size":55,"trail":60,"palette":"oxide","ground":"own","first":false,"inks":2,"wander":false,"drift":60,"pool":["press","slice","crush","topple"],"source":"none","react":60,"bass":100,"middle":80,"high":60,"hold":35,"format":"screen","effect":"none","over":{"grain":0,"glitch":0,"bokeh":0,"film":0,"tape":0,"print":0,"glow":0},"kick":60}}]}';
  test('what the video of four themes saved on a device opens as before: the film of now, and a kept one', async ({ browser }) => {
    const before = JSON.parse(BEFORE), t = await open(browser, PHONE, { saved: before }), { page } = t;
    const set = w => ({ ...w, pool: [...w.pool].sort() }); /* vdo has always put the pool in the order of its list when it opens */ expect(set((await state(page)).work)).toEqual(set(before.s.work)); await key(page, 'menu').click(); await page.waitForTimeout(400); await page.getByRole('button', { name: /^Kept/ }).click(); await page.waitForTimeout(400); await page.locator('.kept .pic').first().click(); await expect(page.locator('.sheet')).toHaveCount(0);
    const { theme, scene, seed, palette, speed, density, size } = before.kept[0]; expect((await state(page)).work).toMatchObject({ theme, scene, seed, palette, speed, density, size }); await t.end();
  });

  test('See: the rows leave and a touch brings them back; the pads play, and Loop says its state', async ({ browser }) => {
    const t = await open(browser, PHONE, { reducedMotion: 'no-preference' }), { page } = t, bar = page.locator('#app > [data-slot="bar"]');
    await key(page, 'see').click(); await expect(bar).not.toBeVisible(); await expect.poll(() => page.locator('#app > [data-slot="picture"]').evaluate(e => e.clientHeight)).toBe(844); await page.mouse.click(200, 400); await expect(bar).toBeVisible(); await expect.poll(() => bar.evaluate(e => e.getBoundingClientRect().top)).toBe(0);
    await key(page, 'play').click(); await expect(page.getByRole('button', { name: 'Pads' })).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator('.play-pads .pad')).toHaveCount(8); await expect(key(page, 'undo')).toBeDisabled();
    await page.locator('.play-loop').click(); await expect(page.locator('.play-loop')).toHaveText('Wait'); await page.locator('.play-loop').click(); await expect(page.locator('.play-loop')).toHaveText('Loop');
    await page.locator('.play [data-name="Sound"]').click(); const none = page.getByRole('button', { name: 'None' }); await expect(none).toHaveAttribute('aria-pressed', 'true'); await page.getByRole('button', { name: 'Beat' }).click(); await expect(none).toHaveAttribute('aria-pressed', 'false'); await none.click(); await expect(none).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Pads' }).click(); await expect(page.locator('.play')).toHaveCount(0); await expect(key(page, 'keep')).toBeEnabled();
    await t.end();
  });
});
