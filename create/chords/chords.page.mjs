// The built page of chords (.apps/chords/, npm run apps): the app of rdr with the theme of hikite. What the app itself does is tested in rdr; here is what the theme changes, and that nothing of rdr is lost on the way.
import { readFileSync, readdirSync } from 'node:fs';

export default ({ test, expect, serve }) => test.describe('create/chords', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1280, height: 800 }, KEY = 'hikite.chords.mine', MOVES = { reducedMotion: 'no-preference' };
  /** What the app plays: its own module, by the address that the page asked for. */
  const state = page => page.evaluate(async () => { const { C } = await import(performance.getEntriesByType('resource').map(e => e.name).find(n => /(?<!engines)\/clock\.js/.test(n))); return { view: C.view, playing: C.playing, seed: C.P.seed, rings: C.P.rings, bars: C.P.bars.join(''), prog: C.P.bProg, mine: C.mine.length, sel: C.sel && { ...C.sel } }; });
  const rest = page => page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running'));
  /** The page on a device: what went wrong, and each address that is not its own. */
  async function open(browser, viewport = PHONE, { saved, ...how } = {}) {
    const site = await serve('.apps/chords'), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); context.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    if (saved) await page.addInitScript(s => { for (const [k, v] of Object.entries(s)) if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, saved);
    await page.goto(`${site.origin}/index.html`); await page.locator('.places').waitFor(); await page.evaluate(() => document.fonts.ready); await rest(page);
    return { page, context, site, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  const key = (page, name) => page.locator(`.places [data-key="${name}"]`), tab = (page, name) => page.locator(`.places [data-tab="${name}"]`), pick = (page, id) => page.locator(`[data-pick="${id}"]`);

  test('it is on the site, open to search machines, the homes lead to it, and it has the page about privacy of hikite', () => {
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'chords').address).toBe('chords/');
    const page = readFileSync('dist/chords/index.html', 'utf8');
    expect(page).toContain('<link rel="canonical" href="https://hikite.org/chords/">'); expect(page).not.toContain('noindex'); expect(page.match(/rel="icon"/g)).toHaveLength(1); expect(page).toContain('href="../privacy.html"');
    expect(readdirSync('dist/chords')).not.toContain('privacy.html');
  });

  test('phone: the rows of the drawing, Start and Stop, Dice, Reset, the three views and the menu', async ({ browser }) => {
    const t = await open(browser, PHONE, MOVES), { page } = t;
    const tops = await page.evaluate(() => ['bar', 'work', 'own', 'line', 'tiles', 'groups', 'foot'].map(s => Math.round(document.querySelector(`[data-slot="${s}"]`).getBoundingClientRect().top)));
    expect(tops).toEqual([...tops].sort((a, b) => a - b)); expect(new Set(tops).size).toBe(7);
    const main = page.locator('[data-slot="main"]'), full = () => page.locator('.full').evaluate(e => new DOMMatrix(getComputedStyle(e).transform).m41 > 0);
    await page.getByRole('button', { name: 'Start' }).click(); await expect(main).toHaveAccessibleName('Stop'); await rest(page); expect(await full()).toBe(true); expect((await state(page)).playing).toBe(true);
    await main.click(); await expect(main).toHaveAccessibleName('Start'); await rest(page); expect(await full()).toBe(false);
    const { seed } = await state(page); await page.getByRole('button', { name: 'Dice' }).click(); expect((await state(page)).seed).not.toBe(seed);
    await page.locator('[data-item="rings"] input').fill('9'); expect((await state(page)).rings).toBe(9); await key(page, 'reset').click(); expect((await state(page)).rings).toBe(5);
    for (const view of ['pad', 'bloom', 'radar']) { await key(page, view).click(); expect((await state(page)).view).toBe(view); await rest(page); await expect(page.locator('.front')).toBeVisible({ visible: view !== 'bloom' }); }
    await key(page, 'menu').click(); await expect(page.getByRole('dialog')).toBeVisible(); await expect(page.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '../privacy.html');
    await page.getByRole('button', { name: 'done' }).click(); await expect(page.getByRole('dialog')).toBeHidden(); await expect(page.getByRole('link', { name: 'Back to create' })).toHaveAttribute('href', '../create.html');
    await t.end();
  });

  test('a progression of a person is there after a new start, and what rdr saved is not touched', async ({ browser }) => {
    const own = [{ name: 'Slow water', key: 'A minor', start: 57, stages: [[45, 52, 57, 60, 64, 67, 71, 76], [41, 48, 53, 57, 60, 64, 67, 72]], open: 1 }], theirs = JSON.stringify([{ ...own[0], name: 'Of rdr' }]);
    const t = await open(browser, PHONE, { saved: { [KEY]: JSON.stringify(own), 'rdr.mine': theirs } }), { page } = t; expect(await state(page)).toMatchObject({ mine: 1, prog: 6 });
    await key(page, 'bloom').click(); await tab(page, 'harmony').click(); await pick(page, 'bprog').click(); await expect(page.locator('[data-item="bprog"] [aria-pressed="true"]')).toHaveText('Mine · Slow water · A minor');
    await page.locator('[data-item="bprog"] button').first().click(); const box = await page.locator('.behind').boundingBox(); await page.mouse.click(box.x + box.width * .9, box.y + box.height - 12); await page.locator('#bup').click(); expect((await state(page)).mine).toBe(2);
    await page.reload(); await page.locator('.places').waitFor(); expect(await state(page)).toMatchObject({ mine: 2, prog: 7 }); await key(page, 'menu').click(); await expect(page.locator('.fact b')).toHaveText('2 on this device');
    expect(await page.evaluate(() => [localStorage.getItem('rdr.mine'), Object.keys(localStorage).filter(k => !k.startsWith('hikite.chords') && k !== 'rdr.mine')])).toEqual([theirs, []]);
    await t.end();
  });

  test('a row that scrolls says so with an arrow, and the chosen one is in sight', async ({ browser }) => {
    const t = await open(browser), { page } = t, lane = page.locator('[data-slot="tiles"] .lane:visible');
    await expect(lane).toHaveAttribute('data-right', ''); await expect(lane.locator('.more[data-to="left"]')).toBeHidden(); await lane.locator('.more[data-to="right"]').click(); await expect(lane.locator('.more[data-to="left"]')).toBeVisible();
    await tab(page, 'harmony').click(); await expect(page.locator('[data-item="root"] [aria-pressed="true"]')).toHaveText('A');
    await expect.poll(() => page.evaluate(() => { const on = document.querySelector('[data-item="root"] [aria-pressed="true"]').getBoundingClientRect(); return on.left >= 46 && on.right <= innerWidth - 46; })).toBe(true);
    await t.end();
  });

  for (const [width, height] of [[360, 740], [390, 844], [1280, 800]]) test(`${width} px: a drag over each slider goes one way, from end to end, and its line stands still`, async ({ browser }) => {
    const t = await open(browser, { width, height }), { page } = t, bad = [];
    for (const g of ['melody', 'harmony', 'sound', 'fx', 'drum']) { await tab(page, g).click();
      if (g === 'drum') for (const [id, v] of [['dSync', 0], ['dOwn', 1]]) { if (width < 900) await pick(page, id).click(); await page.locator(`[data-item="${id}"] [value="${v}"]`).click(); }
      const ids = await page.evaluate(() => [...document.querySelectorAll('[data-pane]:not([hidden]) .item')].filter(e => e.querySelector('input') && !document.querySelector(`[data-pick="${e.dataset.item}"]`).hidden).map(e => e.dataset.item)); if (ids.length < 3) bad.push(`${g} has ${ids}`);
      for (const id of ids) { const input = page.locator(`[data-item="${id}"] input`); // the presses of the names are tested above: here they cost no time
        const r = await page.evaluate(id => { const b = document.querySelector(`[data-pick="${id}"]`), e = document.querySelector(`[data-item="${id}"] input`); if (b.checkVisibility()) b.click(); e.scrollIntoView({ block: 'nearest' }); const { x, y, width, height } = e.getBoundingClientRect(); return { x, y, width, height }; }, id), y = r.y + r.height / 2;
        await input.evaluate(e => { const all = globalThis.got = [], look = () => { const b = e.getBoundingClientRect(), o = e.parentElement.querySelector('output'); all.push([+e.value, b.x, b.width, o.scrollWidth > o.clientWidth + 1]); }; e.addEventListener('input', look); });
        await page.mouse.move(r.x + 1, y); await page.mouse.down(); await page.mouse.move(r.x + r.width - 1, y, { steps: 8 }); await page.mouse.up();
        const { got, max } = await input.evaluate(e => ({ got: globalThis.got, max: +e.max }));
        if (got.some((o, i) => i && o[0] < got[i - 1][0]) || got.at(-1)?.[0] !== max) bad.push(`${id} goes ${got.map(o => o[0])}`); if (got.some(o => o[1] !== r.x || o[2] !== r.width)) bad.push(`${id}: its line moves`); if (got.some(o => o[3])) bad.push(`${id}: a word is cut`); } }
    expect(bad).toEqual([]); await t.end();
  });

  test('phone, with movement: a double tap on the menu, on "done" and on the pull does one thing', async ({ browser }) => {
    const t = await open(browser, PHONE, MOVES), { page } = t, cdp = await t.context.newCDPSession(page); let clock = Date.now() / 1000;
    // the taps carry their own time, 150 ms apart: a slow machine changes nothing
    const two = async name => { const b = await key(page, name).boundingBox(), x = b.x + b.width / 2, y = name === 'done' ? b.y + b.height - 30 : b.y + b.height / 2; clock += 5; for (const at of [0, .15]) for (const [type, more] of [['touchStart', 0], ['touchEnd', .03]]) await cdp.send('Input.dispatchTouchEvent', { type, timestamp: clock + at + more, touchPoints: type === 'touchStart' ? [{ x, y }] : [] }); await rest(page); };
    const door = page.locator('[data-slot="door"]'), group = () => page.locator('.places').getAttribute('data-group');
    await two('menu'); await expect(door).toBeVisible(); await two('done'); await expect(door).toBeHidden(); expect(await group(), 'what lies under "done" hears nothing').toBe('melody');
    await key(page, 'bloom').click(); await rest(page); const { bars } = await state(page); await two('pull'); expect(await state(page)).toMatchObject({ view: 'radar', bars });
    await t.end();
  });

  test('light and dark, high contrast: the bar of the browser, and what is on', async ({ browser }) => {
    for (const [colorScheme, ground] of [['light', 'rgb(230, 229, 225)'], ['dark', 'rgb(25, 25, 26)']]) { const t = await open(browser, PHONE, { colorScheme }); expect(await t.page.locator('meta[name=theme-color]').getAttribute('content')).toBe(ground); await t.end(); }
    const t = await open(browser, PHONE, { forcedColors: 'active' }), line = s => t.page.locator(s).evaluate(e => getComputedStyle(e, '::after').translate);
    expect(await line('.places [data-tab="melody"]')).not.toBe(await line('.places [data-tab="fx"]')); expect(await t.page.locator('[data-slot="main"]').evaluate(e => getComputedStyle(e).borderTopStyle)).toBe('solid');
    await t.end();
  });

  test('the keyboard shows where it is on Start and on what is chosen, also in high contrast, and a pressed Stop stays quiet', async ({ browser }) => {
    for (const forcedColors of ['none', 'active']) { const t = await open(browser, DESK, { forcedColors }), { page } = t;
      for (const s of ['[data-slot="main"]', '[data-key="radar"]', '[data-tab="melody"]']) { const b = page.locator(`.places ${s}`), clip = await b.boundingBox(), look = () => page.screenshot({ clip }), before = await look();
        await page.keyboard.press('Shift'); await b.focus(); expect(before.equals(await look()), `${s} ${forcedColors}`).toBe(false); await b.evaluate(e => e.blur()); expect(before.equals(await look()), `${s} ${forcedColors}, and it goes again`).toBe(true); }
      await t.end(); }
    const t = await open(browser, DESK), { page } = t, main = page.locator('[data-slot="main"]'), ground = l => l.evaluate(e => getComputedStyle(e).backgroundColor), seam = await page.evaluate(() => { const p = document.createElement('i'); p.style.color = 'var(--seam)'; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; });
    await main.click(); await main.hover(); await page.mouse.down(); expect(await ground(main)).toBe(seam); await page.mouse.up();
    await tab(page, 'harmony').click(); const choice = page.locator('[data-item="root"] button').first(); await choice.hover(); await page.mouse.down(); expect(await ground(choice)).toBe(seam); await page.mouse.up();
    await t.end();
  });

  test('with no network, after the first visit, it opens and starts', async ({ browser }) => {
    const site = await serve('dist'), context = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' }), page = await context.newPage();
    await page.goto(`${site.origin}/chords/`); await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(`${site.origin}/chords/sw.js`);
    await context.setOffline(true); await page.reload(); await page.getByRole('button', { name: 'Start' }).click(); await expect(page.locator('[data-slot="main"]')).toHaveAccessibleName('Stop'); expect((await state(page)).playing).toBe(true);
    await context.close(); site.close();
  });

  test('it fits the window from 320 to 1920 px, also with a notch: nothing is cut, and what one presses is 44 px', async ({ browser }) => {
    const t = await open(browser), { page } = t, bad = [];
    for (const [w, h, st = 0, sr = 0, sb = 0, sl = 0] of [[320, 256], [320, 480], [320, 640], [360, 560], [390, 844, 47, 0, 34, 0], [768, 1024], [568, 320], [844, 390, 0, 47, 21, 47], [932, 430, 0, 59, 21, 59], [800, 520], [932, 482], [1024, 540], [1024, 768], [DESK.width, DESK.height], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h }); await page.evaluate(v => { for (const [k, n] of Object.entries(v)) document.documentElement.style.setProperty(`--${k}`, `${n}px`); }, { st, sr, sb, sl });
      for (const [view, group] of [['radar', 'melody'], ['bloom', 'harmony'], ['menu']]) {
        await key(page, view).click(); if (group) await tab(page, group).click(); await rest(page);
        bad.push(...await page.evaluate(([w, h, st, sr, sb, sl, view]) => { const out = [], say = m => out.push(`${w}x${h} ${view}: ${m}`), door = document.querySelector('[data-door] > [data-slot="door"]'), box = e => e.getBoundingClientRect();
          const low = h < 340 && !door, inside = (e, name) => { if (low) return; /* the page scrolls there */ const r = box(e); if (r.left < sl - 1 || r.right > w - sr + 1 || r.top < st - 1 || r.bottom > h - sb + 1) say(`${name} leaves the window`); };
          for (const s of door ? ['door'] : ['bar', 'work', 'own', 'tiles', 'groups', 'main', 'second']) inside(document.querySelector(`[data-slot="${s}"]`), s);
          for (const b of (door ?? document.querySelector('.places')).querySelectorAll('button, a[href], input')) { if (b.closest('[data-slot="work"]') || b.matches('.go') || !b.checkVisibility({ visibilityProperty: true })) continue; const r = box(b), name = b.getAttribute('aria-label') || b.textContent || b.id;
            if (r.width < 43.5 || r.height < 43.5) say(`${name} is ${Math.round(r.width)} by ${Math.round(r.height)}`); if (!b.closest('.lane, [data-slot="tiles"]')) inside(b, name); const words = b.querySelector('.full') ?? b; if (b.localName === 'button' && (words.children.length ? [...words.children].some(c => c.offsetWidth && (box(c).left < r.left || box(c).right > r.right)) : b.scrollWidth > b.clientWidth + 1)) say(`${name} is cut`); }
          const work = box(document.querySelector('[data-slot="work"]')); if (!low && work.height < 150) say(`the picture is ${Math.round(work.height)} high`);
          return out; }, [w, h, st, sr, sb, sl, view]));
      }
      await key(page, 'done').click();
    }
    expect(bad).toEqual([]);
    await t.end();
  });
});
