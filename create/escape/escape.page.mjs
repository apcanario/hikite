// The built page of escape (.apps/escape/, npm run apps): the app of esc with the theme of hikite. What the app itself does is tested in esc; here is what the theme changes, and that nothing of esc is lost on the way.
import { cpSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export default ({ test, expect, serve }) => test.describe('create/escape', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1440, height: 900 };
  /** The page on a device: what it stored before, what went wrong, and each address that is not its own. */
  async function open(browser, viewport = PHONE, { saved, ...how } = {}) {
    const site = await serve('.apps/escape'), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (/scene stopped/.test(m.text())) errors.push(m.text()); });
    page.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    if (saved) await page.addInitScript(s => { if (!localStorage.getItem('hikite.escape')) { localStorage.setItem('hikite.escape', s); localStorage.setItem('esc', '{"bg":33}'); } }, JSON.stringify(saved));
    await page.goto(`${site.origin}/index.html`); await page.waitForSelector('body:not(.boot)');
    const stored = key => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key), body = page.locator('body');
    return { page, context, errors, away, stored, body, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  /** A press lights its field as yours. escape can play the same field a moment later, and its quiet plate takes the place of yours: so the light is noted when it comes, and not looked for afterwards. */
  const pressed = async field => {
    const plate = field.locator('.hit');
    await plate.evaluate(e => { e.wasHand = false; e.removeAttribute('data-hand'); new MutationObserver(() => { if (e.dataset.hand === '') e.wasHand = true; }).observe(e, { attributeFilter: ['data-hand'] }); });
    await field.click();
    await expect.poll(() => plate.evaluate(e => e.wasHand === true), 'the press is seen as yours').toBe(true);
  };
  const mode = (page, name) => page.locator(`#mode [data-mode="${name}"]`).click();
  const setting = async (page, name, value) => { await page.locator(`.set:has(${name}) > button`).click(); await page.locator(name).getByRole('radio', { name: value, exact: true }).click(); };

  test('it is on the site, open to search machines, and the homes lead to it (Pedro, 30 December 2026: "Escape looks great, continue")', () => {
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'escape').address).toBe('escape/');
    const page = readFileSync('dist/escape/index.html', 'utf8');
    expect(page).toContain('<link rel="canonical" href="https://hikite.org/escape/">'); expect(page).not.toContain('noindex'); expect(page).toContain('href="../privacy.html"');
    for (const f of ['index.html', 'style.css', 'front/theme.js']) expect(readFileSync(`dist/escape/${f}`, 'utf8').replace(/\?v=\w+/g, ''), f).toBe(readFileSync(`.apps/escape/${f}`, 'utf8').replace(/\?v=\w+/g, ''));
  });

  test('a recording that is changed later is fetched again, and the old one does not stay', async ({ browser }) => {
    const box = mkdtempSync(join(tmpdir(), 'hikite-escape-')); cpSync('dist/escape', join(box, 'escape'), { recursive: true });
    const site = await serve(box), context = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' }), page = await context.newPage(), to = `${site.origin}/escape/`;
    const size = () => page.evaluate(async () => { for (const key of await caches.keys()) { const r = await (await caches.open(key)).match('./audio/rain.mp3', { ignoreSearch: true }); if (r) return (await r.arrayBuffer()).byteLength; } return 0; });
    try {
      await page.goto(to); await page.evaluate(() => navigator.serviceWorker.ready); await page.locator('#go').click(); await expect.poll(size).toBe(statSync('dist/escape/audio/rain.mp3').size);
      cpSync('dist/escape/audio/birds.mp3', join(box, 'escape/audio/rain.mp3')); // another recording, and the shell that its build makes
      const sw = join(box, 'escape/sw.js'), text = readFileSync(sw, 'utf8'); writeFileSync(sw, text.replace(/rain\.mp3\?h=\w+/, 'rain.mp3?h=0123456789ab').replace(/'([0-9a-f]{12})'/, "'ba9876543210'"));
      await page.reload(); await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }); await expect.poll(size).toBe(0);
      await page.locator('#go').click(); await expect.poll(size).toBe(statSync('dist/escape/audio/birds.mp3').size);
    } finally { await context.close(); site.close(); rmSync(box, { recursive: true, force: true }); }
  });

  test('with no network it opens and plays, with the recordings that were used', async ({ browser }) => {
    const site = await serve('dist'), context = await browser.newContext({ viewport: PHONE, hasTouch: true, reducedMotion: 'reduce' }), page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const kept = () => page.evaluate(async () => { const all = []; for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) if (r.url.includes('.mp3')) all.push(r.url.split('/').at(-1).split('?')[0]); return all.sort(); });
    await page.goto(`${site.origin}/escape/`); await page.evaluate(() => navigator.serviceWorker.ready);
    expect(await kept(), 'a first visit keeps no recording: they weigh 8 MB').toEqual([]);
    await page.locator('#go').click(); await expect.poll(kept).toEqual(['rain.mp3', 'waves.mp3']);
    await page.locator('.to-sounds').click(); await expect.poll(kept).toEqual(['birds.mp3', 'leaves.mp3', 'rain.mp3', 'river.mp3', 'waves.mp3']);
    await context.setOffline(true); await page.reload(); await page.waitForSelector('body:not(.boot)');
    await page.locator('#go').click(); await expect(page.locator('body')).toHaveClass(/playing/); await page.locator('.to-sounds').click();
    await expect.poll(() => page.evaluate(() => document.body.dataset.files ?? '')).toMatch(/rain.*waves|waves.*rain/);
    expect(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('300 36px "hikite/DM Sans"')))).toBe(true);
    expect(errors).toEqual([]);
    await context.close(); site.close();
  });

  test('the settings are kept under a name of their own, and those of esc are not touched', async ({ browser }) => {
    const saved = { start: 'sound', haptics: 'light', end: 20, colour: 'reef', scene: 'ink', motion: 'normal', autohide: false, bg: 20 }, t = await open(browser, DESK, { saved });
    await t.page.locator('#menu').click();
    await expect(t.page.locator('.set output')).toHaveText(['Reef', 'Ink', 'Tap', 'Light', '20 min', 'Sound', 'Normal', 'Off']);
    await setting(t.page, '#sScene', 'Whirl'); await setting(t.page, '#sColour', 'hikite');
    expect(await t.stored('hikite.escape')).toEqual({ ...saved, scene: 'whirl', colour: 'hikite' });
    expect(await t.stored('esc')).toEqual({ bg: 33 });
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
    await pressed(page.locator('#pan .field').first());
    await page.locator('#menu').click(); await setting(page, '#sPad', 'Slide'); await page.locator('#done').click();
    await pressed(page.locator('#slide .band').nth(2));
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

  // Each scene has 1.1 s to come, so eleven of them are too long for one test. The parts run one after the other in one worker, and the last one knows the pictures of all: one part alone (--grep) is red, for it does not know those before.
  test.describe.serial('the eleven scenes', () => {
    const PARTS = [['tide', 'rings', 'light', 'wind'], ['ink', 'drift', 'wave', 'aurora'], ['mountain', 'river', 'whirl']], seen = new Set();
    const print = page => page.evaluate(() => { const c = document.querySelector('#scene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 404) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0; return h; });
    for (const [n, part] of PARTS.entries()) test(`${part.join(', ')}: each is another picture${n === 2 ? ' than all before, and less motion stands still' : ''}`, async ({ browser }) => {
      const t = await open(browser, PHONE, { reducedMotion: 'no-preference' }), { page } = t, before = PARTS.slice(0, n).flat().length;
      await page.locator('#go').click(); await page.locator('#menu').click(); await page.locator('.set:has(#sScene) > button').click();
      for (const id of part) { await page.locator(`#sScene [data-v="${id}"]`).click(); await page.waitForTimeout(1100); seen.add(await print(page)); }
      expect(seen.size).toBe(before + part.length);
      if (n === 2) { expect(seen.size).toBe(11); await setting(page, '#sMotion', 'Low'); await page.waitForTimeout(300); const one = await print(page); await page.waitForTimeout(500); expect(await print(page)).toBe(one); }
      await t.end();
    });
  });

  test('phone: a double tap on done or on the pull does not reach what lies under it', async ({ browser }) => {
    const t = await open(browser), { page, body } = t;
    await mode(page, 'breathe'); await page.locator('.need').nth(2).click(); await page.locator('.to-sounds').click();
    // The guard of the app counts 350 ms. A slow machine needs longer for two taps, so the clock of the page stands still for them and says 150 ms.
    const two = async (x, y) => { const clock = ms => page.evaluate(n => { const own = globalThis.ownNow ??= performance.now.bind(performance); if (n === null) { performance.now = own; return; } if (n === 0) globalThis.held = own(); performance.now = () => globalThis.held + n; }, ms);
      await clock(0); await page.touchscreen.tap(x, y); await clock(150); await page.touchscreen.tap(x, y); await clock(null); };
    const done = await page.locator('[data-slot=sounds] .done').boundingBox();
    await two(done.x + done.width / 2, done.y + done.height - 14); await page.waitForTimeout(100);
    await expect(body).not.toHaveAttribute('data-side', ''); await expect(body).toHaveAttribute('data-mode', 'breathe'); await expect(body).toHaveAttribute('data-need', 'run');
    await mode(page, 'play'); await page.locator('#eye').click(); await expect(page.locator('.shut')).toBeVisible(); 
    await page.evaluate(() => { globalThis.heard = 0; document.querySelector('#pan').addEventListener('pointerdown', () => { globalThis.heard++; }, true); });
    const pull = await page.locator('.shut').boundingBox(); await two(pull.x + 40, pull.y + 16); // the area to press is 44 px, and the pan begins at 24
    await expect(page.locator('#pan')).toBeVisible(); expect(await page.evaluate(() => globalThis.heard)).toBe(0);
    await t.end();
  });

  test('Sleep turns a light page dark, and no press is lost on the way', async ({ browser }) => {
    const t = await open(browser, PHONE, { reducedMotion: 'no-preference', colorScheme: 'light' }), { page } = t;
    await page.evaluate(() => { globalThis.heard = 0; document.querySelector('#pan').addEventListener('pointerdown', () => { globalThis.heard++; }, true); });
    const pan = await page.locator('#ding').boundingBox();
    for (const [n, mood] of [[1, 'sleep'], [2, 'calm']]) { await page.locator(`[data-mood=${mood}]`).click(); await page.waitForTimeout(150); await page.touchscreen.tap(pan.x + 20, pan.y + 20); expect(await page.evaluate(() => globalThis.heard), mood).toBe(n); await page.waitForTimeout(800); }
    await t.end();
  });

  test('one name for one thing: the field in the middle, See, and one Escape for one door', async ({ browser }) => {
    const t = await open(browser), { page, body } = t;
    await expect(page.getByRole('button', { name: 'D', exact: true })).toHaveCount(1);
    await page.locator('#go').click(); await page.locator('.to-sounds').click(); await page.locator('#menu').click(); await page.keyboard.press('Escape');
    await expect(page.locator('#sheet')).toBeHidden(); await expect(body).toHaveAttribute('data-side', ''); await page.keyboard.press('Escape'); await expect(body).not.toHaveAttribute('data-side', '');
    await page.locator('#eye').click(); await expect(page.getByRole('button', { name: 'Back to the handpan' })).toHaveCount(1); await expect(page.getByRole('button', { name: 'See', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await t.end();
  });

  test('high contrast: the pictures of the sounds are still pictures', async ({ browser }) => {
    const t = await open(browser, DESK, { forcedColors: 'active' });
    await expect.poll(() => t.page.evaluate(() => { const c = document.querySelector('[data-amb=rain] canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, all = new Set(); for (let i = 0; i < d.length; i += 4) all.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return all.size; })).toBeGreaterThan(2);
    await t.end();
  });

  test('a phone with a notch and a home bar: nothing to press lies under them', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    for (const [w, h, st, sr, sb, sl] of [[390, 844, 47, 0, 34, 0], [844, 390, 0, 47, 21, 47], [932, 430, 0, 59, 21, 59]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(v => { for (const [k, n] of Object.entries(v)) document.documentElement.style.setProperty(`--${k}`, `${n}px`); }, { st, sr, sb, sl });
      const out = s => page.evaluate(([s, w, h, st, sr, sb, sl]) => [...document.querySelectorAll(s)].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < sl - 1 || r.right > w - sr + 1 || r.top < st - 1 || r.bottom > h - sb + 1); }).map(b => b.id || b.className), [s, w, h, st, sr, sb, sl]);
      expect(await out('.back, .to-sounds, #menu, #eye, #go, #mode button, #ding, #pan .field'), `${w}x${h}`).toEqual([]);
      await page.locator('#menu').click(); expect(await out('#sheet, #done'), `${w}x${h} settings`).toEqual([]); await page.locator('#done').click();
    }
    await t.end();
  });

  test('it fits the window from 320 to 1920 px: nothing is cut, and what one presses is 44 px', async ({ browser }) => {
    const t = await open(browser), { page } = t, low = [];
    for (const [width, height] of [[320, 640], [360, 560], [390, 664], [390, 844], [320, 480], [844, 390], [915, 412], [932, 370], [932, 430], [1024, 540], [1024, 768], [1440, 900], [1920, 1080]]) {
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
          const pan = document.querySelector('#pan'); for (const sub of document.querySelectorAll('#title, #sub')) if (name === 'listen' && getComputedStyle(sub).display !== 'none') { const range = document.createRange(); range.selectNodeContents(sub); const a = range.getBoundingClientRect(), p = pan.getBoundingClientRect(), dx = Math.max(0, p.left + p.width / 2 - a.right), dy = p.top + p.height / 2 - a.bottom; if (Math.hypot(dx, dy) < p.width / 2) bad.push(`${at}: ${sub.id} lies on the handpan`); }
          if (document.documentElement.scrollWidth > w) bad.push(`${at}: the page is wider than the window`);
          return bad; }, [width, height, name]));
      }
    }
    expect(low).toEqual([]);
    await t.end();
  });
});
