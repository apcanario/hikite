// The built page of escape (.apps/escape/, npm run apps): the app of esc with the theme of hikite. What the app itself does is tested in esc; here is what the theme changes, and that nothing of esc is lost on the way.
import { existsSync, readFileSync } from 'node:fs';

export default ({ test, expect, serve }) => test.describe('create/escape', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1440, height: 900 };
  /** The page on a device: what it stored before, what went wrong, and each address that is not its own. */
  async function open(browser, viewport = PHONE, { saved, ...how } = {}) {
    const site = await serve('.apps/escape'), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (/scene stopped/.test(m.text())) errors.push(m.text()); });
    page.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    if (saved) await page.addInitScript(s => { if (!localStorage.getItem('esc')) localStorage.setItem('esc', s); }, JSON.stringify(saved));
    await page.goto(`${site.origin}/index.html`); await page.waitForSelector('body:not(.boot)');
    const stored = key => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key), body = page.locator('body');
    return { page, context, errors, away, stored, body, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  const mode = (page, name) => page.locator(`#mode [data-mode="${name}"]`).click();
  const setting = async (page, name, value) => { await page.locator(`.set:has(${name}) > button`).click(); await page.locator(name).getByRole('radio', { name: value, exact: true }).click(); };

  test('it is not on the site before Pedro says yes, and create still leads to the app in its own repo', () => {
    expect(JSON.parse(readFileSync('create/escape/tool.json', 'utf8')).open).toBe(false);
    if (!existsSync('dist/tools.json')) return;
    expect(existsSync('dist/escape')).toBe(false);
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'escape').address).toBe('../esc/');
  });

  test('what people saved in esc is there the first time, and esc keeps its own', async ({ browser }) => {
    const saved = { start: 'sound', haptics: 'light', end: 20, colour: 'reef', scene: 'ink', motion: 'normal', autohide: false, bg: 20 }, t = await open(browser, DESK, { saved });
    await t.page.locator('#menu').click();
    await expect(t.page.locator('.set output')).toHaveText(['Reef', 'Ink', 'Tap', 'Light', '20 min', 'Sound', 'Normal', 'Off']);
    await setting(t.page, '#sScene', 'Whirl'); await setting(t.page, '#sColour', 'hikite');
    expect(await t.stored('hikite.escape')).toEqual({ ...saved, scene: 'whirl', colour: 'hikite' });
    expect(await t.stored('esc')).toEqual(saved);
    await t.page.reload(); await t.page.waitForSelector('body:not(.boot)');
    await expect(t.page.locator('.set output').nth(1)).toHaveText('Whirl');
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: start, the moods, the modes, a note, the pad, the four cards`, async ({ browser }) => {
    const t = await open(browser, size), { page, body } = t, title = page.locator('#title');
    await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
    await page.locator('#go').click(); await expect(body).toHaveClass(/playing/); await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    for (const [mood, says, low] of [['Relax', 'Low tide', 'D'], ['Happy', 'First light', 'D'], ['Energy', 'Desert wind', 'D'], ['Mystic', 'Quiet dawn', 'D'], ['Sleep', 'Night swell', 'F'], ['Calm', 'Slow water', 'D']]) {
      await page.locator('#moods button', { hasText: mood }).click();
      await expect(title).toHaveText(says); await expect(page.locator('#ding > span').first()).toHaveText(low);
      expect(await page.evaluate(() => getComputedStyle(document.body).colorScheme), mood).toBe(mood === 'Sleep' ? 'dark' : 'light dark');
    }
    await mode(page, 'play');
    const field = page.locator('#pan .field').first(); await field.click(); await expect(field.locator('.hit')).toHaveAttribute('data-hand', '');
    await page.locator('#menu').click(); await setting(page, '#sPad', 'Slide'); await page.locator('#done').click();
    const band = page.locator('#slide .band').nth(2); await band.click(); await expect(band.locator('.hit')).toHaveAttribute('data-hand', '');
    await mode(page, 'breathe'); await expect(title).toHaveText('What do you need?');
    for (const card of ['Panic', 'Calm down', 'Unwind', 'Sleep']) {
      await page.locator('.need', { has: page.locator('b', { hasText: new RegExp(`^${card}$`) }) }).click();
      await expect(title).toHaveText(card); await expect(page.locator('#gleft')).toHaveText(/^\d+:\d\d left$/); await expect(page.locator('#gword')).not.toBeEmpty();
      const at = () => page.locator('#gring').evaluate(e => +e.style.getPropertyValue('--at')), first = await at(); await expect.poll(at).not.toBe(first);
      await page.getByRole('button', { name: 'Stop' }).click(); await expect(title).toHaveText('What do you need?');
    }
    await page.locator('#go').click(); await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
    await t.end();
  });

  test('phone: See takes the handpan away, then the controls go by themselves, and the pull brings all back', async ({ browser }) => {
    const t = await open(browser), { page, body } = t;
    await page.locator('#go').click(); await page.locator('#eye').click();
    await expect(page.locator('#pan')).toBeHidden(); await expect(page.locator('#go')).toBeVisible(); await expect(body).not.toHaveClass(/hush/);
    await expect(body).toHaveClass(/hush/, { timeout: 7000 }); await expect(page.locator('#go')).toBeHidden();
    await page.locator('.shut').click(); await expect(body).not.toHaveClass(/see/); await expect(page.locator('#pan')).toBeVisible(); await expect(page.locator('#go')).toBeVisible();
    await page.locator('#eye').click(); await mode(page, 'listen'); await expect(page.locator('#pan')).toBeVisible(); // a mode leaves See
    await t.end();
  });
  test('desk: See takes all away at once, and a touch brings it back', async ({ browser }) => {
    const t = await open(browser, DESK), { page, body } = t;
    await page.locator('#go').click(); await page.locator('#eye').click(); await expect(body).toHaveClass(/hush/); await expect(page.locator('#moods')).toBeHidden();
    await page.mouse.click(700, 400); await expect(body).not.toHaveClass(/hush/); await expect(page.locator('#moods')).toBeVisible();
    await t.end();
  });

  for (const [name, size] of [['phone', PHONE], ['desk', DESK]]) test(`${name}: the sounds in any mix, the two lines and the settings`, async ({ browser }) => {
    const t = await open(browser, size), { page } = t, rain = page.locator('[data-amb=rain]'), birds = page.locator('[data-amb=birds]');
    if (size === PHONE) { await expect(rain).toBeHidden(); await page.getByRole('button', { name: 'sounds' }).click(); }
    await expect(rain).toHaveAttribute('aria-pressed', 'true'); await rain.click(); await birds.click();
    await expect(rain).toHaveAttribute('aria-pressed', 'false'); await expect(birds).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#bg').fill('10'); await expect(page.locator('#bgWord')).toHaveText('faint'); expect((await t.stored('hikite.escape')).bg).toBe(10);
    await page.locator('#rate').fill('90'); await expect(page.locator('#rateWord')).toHaveText('restless');
    if (size === PHONE) { await page.keyboard.press('Escape'); await expect(rain).toBeHidden(); await expect(page.locator('.to-sounds')).toBeFocused(); }
    await page.locator('#menu').click(); await expect(page.locator('.set')).toHaveCount(8);
    await page.locator('.set > button').nth(0).click(); await expect(page.locator('#sColour button')).toHaveCount(11);
    await page.locator('.set > button').nth(1).click(); await expect(page.locator('#sColour')).toBeHidden(); await expect(page.locator('#sScene button')).toHaveCount(12); // one is open at a time
    await page.locator('#done').click(); await expect(page.locator('#sheet')).toBeHidden(); await expect(page.locator('#menu')).toBeFocused();
    await t.end();
  });

  test('each of the eleven scenes is drawn in each colour group, and less motion stands still', async ({ browser }) => {
    const t = await open(browser, PHONE, { reducedMotion: 'no-preference' }), { page } = t;
    const print = () => page.evaluate(() => { const c = document.querySelector('#scene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 404) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0; return h; });
    await page.locator('#go').click(); await page.locator('#menu').click(); await page.locator('.set:has(#sScene) > button').click();
    const seen = new Set();
    for (const id of ['tide', 'rings', 'light', 'wind', 'ink', 'drift', 'wave', 'aurora', 'mountain', 'river', 'whirl']) { await page.locator(`#sScene [data-v="${id}"]`).click(); await page.waitForTimeout(1100); seen.add(await print()); }
    expect(seen.size).toBe(11);
    await setting(page, '#sMotion', 'Low'); await page.waitForTimeout(300); const one = await print(); await page.waitForTimeout(500); expect(await print()).toBe(one);
    await t.end();
  });

  test('it fits the window from 320 to 1920 px: nothing is cut, and what one presses is 44 px', async ({ browser }) => {
    const t = await open(browser), { page } = t, low = [];
    for (const [width, height] of [[320, 640], [360, 560], [390, 664], [390, 844], [844, 390], [1024, 540], [1024, 768], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      for (const name of ['listen', 'breathe']) {
        await mode(page, name); await page.waitForTimeout(60);
        low.push(...await page.evaluate(([w, h, name]) => { const bad = [], at = `${w}x${h} ${name}`;
          for (const b of document.querySelectorAll('header a, header button, #moods button, #mode button, #go, #needs button, #ding, #pan .field, [data-slot=sounds] button')) {
            const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden' || b.closest('[inert]')) continue;
            if (r.width < 43.9 || r.height < 43.9) bad.push(`${at}: ${b.id || b.textContent} is ${Math.round(r.width)} by ${Math.round(r.height)}`);
            if (!b.closest('#moods, [data-slot=sounds]') && (r.left < -1 || r.right > w + 1 || r.top < -1 || r.bottom > h + 1)) bad.push(`${at}: ${b.id || b.textContent} leaves the window`);
          }
          // each word stands inside its box and its box inside the window
          for (const b of document.querySelectorAll('#title, #sub, .need, #mode button, #go, .to-sounds, .wm')) { if (getComputedStyle(b).visibility === 'hidden' || !b.offsetWidth || b.closest('[inert]')) continue;
            const box = b.getBoundingClientRect(), air = parseFloat(getComputedStyle(b).fontSize) * .25 /* the box of a letter is higher than the letter */, walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); for (let n; (n = walk.nextNode());) { const range = document.createRange(); range.selectNodeContents(n); for (const r of range.getClientRects()) if (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - air || r.bottom > box.bottom + air) { if (!n.parentElement.closest('.start')) bad.push(`${at}: "${n.data}" is cut`); break; } } }
          if (document.documentElement.scrollWidth > w) bad.push(`${at}: the page is wider than the window`);
          return bad; }, [width, height, name]));
      }
    }
    expect(low).toEqual([]);
    await t.end();
  });
});
