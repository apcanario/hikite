// The built page of groove (.apps/groove/, npm run apps): the app groovebox with the theme of hikite. What the app itself does is tested in groovebox; here is what the theme changes, and that nothing of the app is lost on the way.
import { readFileSync, readdirSync } from 'node:fs';

export default ({ test, expect, serve }) => test.describe('create/groove', () => {
  const PHONE = { width: 390, height: 844 }, DESK = { width: 1440, height: 900 }, MOVES = { reducedMotion: 'no-preference' }, VIEWS = ['play', 'harmony', 'chords', 'drums', 'bass', 'synth', 'layer1', 'layer2', 'mix'];
  /** The page on a device, with one jam that is the same each time: what went wrong, and each address that is not its own. */
  async function open(browser, viewport = PHONE, { mode = 'simple', from = '.apps/groove', saved = {}, ...how } = {}) {
    const site = await serve(from), context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, reducedMotion: 'reduce', serviceWorkers: 'block', ...how }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message)); context.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(data|blob):/.test(r.url())) away.push(r.url()); });
    await page.addInitScript(s => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, { 'hikite.groove.mode': mode, 'hikite.groove.fixedSong': '1', 'hikite.groove.vibeBag': JSON.stringify({ seed: 7, bag: ['deepHouse', 'garage'], last: null, lastLaunch: null }), ...saved });
    await page.goto(`${site.origin}/index.html`); await page.waitForFunction(() => globalThis.__groovebox && document.querySelector('.shell')); await page.evaluate(() => document.fonts.ready);
    return { page, context, site, end: async () => { expect([errors, away]).toEqual([[], []]); await context.close(); site.close(); } };
  }
  const engine = (page, f, a) => page.evaluate(([f, a]) => new Function('e', 'a', `return ${f}`)(globalThis.__groovebox, a), [f, a]);
  const view = (page, name) => page.evaluate(n => document.querySelector(`.tabs [data-tab="${n}"], .deskrow[data-row="${n}"], .rail [data-tab="${n}"]`)?.click(), name);
  const box = (page, s) => page.locator(s).first().evaluate(e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), end: Math.round(r.bottom) }; });
  const songs = page => page.evaluate(() => new Promise(done => { const o = indexedDB.open('hikite.groove'); o.onsuccess = () => { const q = o.result.transaction('songs').objectStore('songs').getAll(); q.onsuccess = () => { o.result.close(); done(q.result); }; }; }));

  test('it is on the site, open to search machines, and it has the page about privacy of hikite', () => {
    expect(JSON.parse(readFileSync('dist/tools.json', 'utf8')).find(t => t.id === 'groove').address).toBe('groove/');
    const page = readFileSync('dist/groove/index.html', 'utf8');
    expect(page).toContain('<link rel="canonical" href="https://hikite.org/groove/">'); expect(page).not.toContain('noindex'); expect(page.match(/rel="icon"/g)).toHaveLength(1); expect(page).toContain('href="../privacy.html"');
    expect(readdirSync('dist/groove')).not.toContain('privacy.html');
  });

  test('phone, with movement: the rows of the drawing, and each key does its work', async ({ browser }) => {
    const t = await open(browser, PHONE, MOVES), { page } = t, rows = [];
    for (const s of ['.hdr', '.vibectl', '.nowlist', '.secs', '.top', '.tabs', '.droprow']) rows.push(await box(page, s));
    for (const [i, r] of rows.entries()) { expect([r.x, r.w]).toEqual([0, 390]); if (i) expect(Math.abs(r.y - rows[i - 1].end), `row ${i} meets the one over it`).toBeLessThanOrEqual(1); } expect(rows.at(-1).end).toBe(844); expect((await box(page, '.hdr a')).end, 'the way back ends at the line of the bar').toBeGreaterThanOrEqual(rows[0].end - 1);
    await expect(page.locator('#play')).toHaveAccessibleName('Play'); await page.locator('#play').click(); await expect.poll(() => engine(page, 'e.running')).toBe(true); await expect.poll(() => engine(page, 'e.position().playing')).toBe(true);
    await expect(page.locator('.sec.playing'), 'the name of the section that plays stays').toHaveAttribute('data-says', 'Groove');
    // one line through all lanes: at the same place in each
    const lines = await page.evaluate(() => [...document.querySelectorAll('.nowlist .ph i')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.x); })); expect(lines).toHaveLength(5); expect(new Set(lines).size).toBe(1);
    await page.locator('#morph').click(); expect(await engine(page, 'e.morphPlan().on')).toBe(true);
    await page.locator('#drop').click(); await expect.poll(() => engine(page, 'e.dropShown().intent !== "none" || e.dropShown().phase !== "off"')).toBe(true);
    await expect(page.locator('#play')).toHaveAccessibleName('Stop'); await page.locator('#play').click(); await expect.poll(() => engine(page, 'e.running')).toBe(false);
    const was = await page.locator('#vibe-open b').textContent(); await page.locator('#vibe-next').click(); await expect(page.locator('#vibe-open b')).not.toHaveText(was);
    await expect(page.getByRole('link', { name: 'Back to hikiteOS' })).toHaveAttribute('href', '../#create');
    await page.getByRole('button', { name: 'advanced' }).click(); await expect(page.locator('.colheads')).toBeVisible(); await view(page, 'mix'); await page.locator('.seg button', { hasText: 'Audio' }).click(); await expect(page.locator('a[href="../privacy.html"]')).toBeVisible();
    await t.end();
  });

  test('a song that was changed is there after a new start, under names of hikite alone', async ({ browser }) => {
    const t = await open(browser, PHONE, { saved: { 'groovebox.mode': 'advanced' } }), { page } = t;
    await engine(page, 'void (e.bpm = 101)'); await expect.poll(async () => (await songs(page)).map(s => s.song.bpm)).toEqual([101]); const [{ name }] = await songs(page);
    await page.reload(); await page.waitForFunction(() => globalThis.__groovebox); await page.locator('#songs-open').click(); await page.locator('.song', { hasText: name }).first().click();
    await expect.poll(() => engine(page, 'e.getSong().bpm')).toBe(101);
    expect(await page.evaluate(async () => [localStorage['groovebox.mode'], Object.keys(localStorage).filter(k => !k.startsWith('hikite.groove.') && k !== 'groovebox.mode'), (await indexedDB.databases()).map(d => d.name)])).toEqual(['advanced', [], ['hikite.groove']]);
    await t.end();
  });

  test('a take is recorded and saved as an MP3 that a browser can play', async ({ browser }) => {
    const t = await open(browser, PHONE, { acceptDownloads: true }), { page } = t;
    await page.locator('#play').click(); await expect.poll(() => engine(page, 'e.position().playing')).toBe(true);
    await page.locator('#rec').click(); await expect.poll(() => engine(page, 'e.recordInfo().seconds'), { timeout: 15000 }).toBeGreaterThan(1.5); await page.locator('#rec').click(); await expect(page.locator('#take-save')).toBeVisible({ timeout: 15000 });
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#take-save').click()]); expect(file.suggestedFilename()).toMatch(/^Deep House.* \d{4}-\d\d-\d\d \d\d-\d\d\.mp3$/i);
    const heard = await page.evaluate(async data => { const b = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer); return { s: b.duration, peak: b.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0) }; }, readFileSync(await file.path()).toString('base64'));
    expect(heard.s).toBeGreaterThan(1); expect(heard.peak).toBeGreaterThan(.02); await t.end();
  });

  test('desktop: the lines of the drawing, each name opens its panel, and the rail has the other three', async ({ browser }) => {
    const t = await open(browser, DESK), { page } = t, at = {};
    for (const s of ['.vibectl', '.deskgrid', '.secs', '.inst', '.punchpads', '.droprow', '[data-cell="0:drums"]', '[data-strip="0"]', '#vibe-open', '[data-row="synth"]', '[data-punch="stutter"]']) at[s] = await box(page, s);
    expect(at['.punchpads'].w).toBe(112); expect(at['.inst'].w).toBe(340); expect(at['.droprow'].end).toBe(900); expect(at['.deskgrid'].y).toBe(at['.vibectl'].end);
    for (const s of ['[data-cell="0:drums"]', '[data-strip="0"]', '#vibe-open']) expect(at[s].x, `${s} begins on the line of the sections`).toBe(232);
    expect(Math.abs(at['[data-row="synth"]'].y - at['[data-punch="stutter"]'].y), 'an effect stands in line with its lane').toBeLessThanOrEqual(1);
    for (const id of VIEWS.slice(3, 8)) { await page.locator(`.deskrow[data-row="${id}"]`).click(); await expect(page.locator('.inst')).toHaveAttribute('data-panel', id); }
    await expect(page.locator('.rail .tab:visible')).toHaveText(['Harmony', 'Chords', 'Mix']); for (const id of ['chords', 'mix', 'harmony']) { await page.locator(`.rail [data-tab="${id}"]`).click(); await expect(page.locator('.inst')).toHaveAttribute('data-panel', id); }
    expect(await page.evaluate(() => [...document.querySelectorAll('.cell.on')].every(c => c.querySelector('.padnotes .n')) && ![...document.querySelectorAll('.cell.off')].some(c => c.querySelector('.padnotes .n'))), 'each section that is on shows its notes').toBe(true);
    await page.locator('[data-cell="0:bass"]').click(); await expect(page.locator('[data-cell="0:bass"]')).toHaveAttribute('aria-pressed', 'true'); await t.end();
  });

  // the smallest phone, a phone, a phone on its side, a low and a small desktop: no control leaves the window or its row with no sign, and none is too low for a finger
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [932, 430], [768, 1024], [1024, 540], [1024, 768], [1440, 900]]) test(`${w} by ${h}: each view and each door fits, in Simple and in Advanced`, async ({ browser }) => {
    const bad = [];
    for (const mode of ['simple', 'advanced']) {
      const t = await open(browser, { width: w, height: h }, { mode }), { page } = t;
      const look = async name => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); for (const f of await page.evaluate(() => {
        const out = [], W = innerWidth, H = innerHeight;
        for (const e of document.querySelectorAll('button, .dialline, .pill, h2, .hdr a')) {
          const r = e.getBoundingClientRect(); if (!r.width || e.closest('.edge') || !e.checkVisibility({ visibilityProperty: true })) continue;
          const name = e.id || e.dataset.tab || `${e.className} ${e.textContent.slice(0, 12)}`, run = e.closest('.tabs, .chips, .seg'), scrolls = e.closest('.body, .sheet');
          if (r.right > W + 1 || r.left < -1) { if (!run || run.scrollWidth <= run.clientWidth) out.push(`${name} leaves the side`); } if ((r.bottom > H + 1 || r.top < -1) && !scrolls) out.push(`${name} leaves the foot`);
          if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && !e.closest('.vmain')) out.push(`${name} is cut`); if (e.tagName === 'BUTTON' && r.height < 43.5) out.push(`${name} is ${r.height.toFixed()} high`);
        }
        for (const run of document.querySelectorAll('.shell > .tabs, .body .chips, .body .seg')) if (run.clientWidth && run.scrollWidth > run.clientWidth + 2 && ![...document.querySelectorAll('.edge[data-right], .edge[data-left]')].some(b => Math.abs(b.getBoundingClientRect().y - run.getBoundingClientRect().y) < 3)) out.push(`${run.className} scrolls with no arrow`);
        // a word lies over another word, a row has no name, a mark leaves its field or is squeezed
        const parts = [...document.querySelectorAll('.body .note, .body .dialline, .body .send, .body .seg, .body .chips, .body .xy, .body .fxrow, .body .morphthings')].filter(e => e.checkVisibility()).map(e => [e, e.getBoundingClientRect()]);
        for (const [i, [a, p]] of parts.entries()) for (const [b, q] of parts.slice(i + 1)) if (!a.contains(b) && !b.contains(a) && Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.push(`${a.className} lies over ${b.className}`);
        for (const e of document.querySelectorAll('.rowhead, .now-tile')) if (e.checkVisibility() && !e.innerText.trim()) out.push(`${e.dataset.row ?? e.dataset.now} has no name`);
        for (const e of document.querySelectorAll('.xy .dot')) { const r = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); if (r.width && (r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 1 || r.top < b.top - 1)) out.push('the mark leaves the pad'); }
        const ring = document.querySelector('.rec i').getBoundingClientRect(); if (Math.abs(ring.width - 14) > 1) out.push(`the ring of record is ${ring.width} wide`);
        return [...new Set(out)];
      })) bad.push(`${mode} ${name}: ${f}`); };
      for (const v of VIEWS) { await view(page, v); await look(v); const pages = page.locator('.body .seg button'); for (let i = 1; i < await pages.count(); i++) { await pages.nth(i).evaluate(b => b.click()); await look(`${v} ${i}`); } }
      for (const door of ['#new-jam', '#songs-open']) { await page.locator(door).click(); await expect(page.locator('.sheet')).toBeVisible(); await look(door); await page.keyboard.press('Escape'); await expect(page.locator('.shade:not(.gone)')).toHaveCount(0); }
      await t.end();
    }
    expect(bad).toEqual([]);
  });

  test('320 px and 1024 px: the name of each of the vibes, and what its instruments play, has its room', async ({ browser }) => {
    for (const [width, height] of [[320, 568], [1024, 768]]) { const t = await open(browser, { width, height }), { page } = t;
      const bad = await page.evaluate(async () => { const out = [], room = (e, box) => { const r = document.createRange(); r.selectNodeContents(e); const a = r.getBoundingClientRect(), b = box.getBoundingClientRect(); return a.right <= b.right && a.left >= b.left; };
        for (const v of globalThis.__vibes) { globalThis.__groovebox.loadSong(globalThis.__vibeSong(v.id), v.start); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const b = document.querySelector('#vibe-open > b'); if (!room(b, b.parentElement)) out.push(v.name); for (const s of document.querySelectorAll(':is(.now-tile, .deskrow) > span')) if (!room(s, s.parentElement)) out.push(`${v.name}: ${s.textContent}`); }
        return [globalThis.__vibes.length, out]; });
      expect(bad).toEqual([25, []]); await t.end(); }
  });

  test('phone, with movement: a door comes from the right, "done" shuts it, and a double tap does one thing', async ({ browser }) => {
    const t = await open(browser, PHONE, MOVES), { page } = t, cdp = await t.context.newCDPSession(page); let clock = Date.now() / 1000;
    const twice = async (x, y) => { for (const wait of [0, .15]) { clock += wait; for (const type of ['touchStart', 'touchEnd']) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [{ x, y }] : [], timestamp: clock += .02 }); } clock += 2; }; // the taps carry their own time: a slow machine changes nothing
    const a = await box(page, '#new-jam'), before = await engine(page, 'e.getSong().style'); await twice(a.x + a.w / 2, a.y + a.h / 2); await expect(page.locator('.sheet')).toBeVisible(); await page.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running' || x.effect.target?.closest?.('.lane')));
    const d = await box(page, '.sheet'); expect([d.x, d.y, d.right, d.end]).toEqual([49, 56, 390, 844]);
    await twice(20, 300); await expect(page.locator('.shade:not(.gone)')).toHaveCount(0); expect(await engine(page, 'e.getSong().style'), 'the second tap changed no lane and no vibe').toBe(before); await expect(page.locator('.shade'), 'and the copy that slid away is gone').toHaveCount(0);
    expect(await page.evaluate(() => [...document.querySelectorAll('.now-tile')].every(b => b.ariaPressed === 'true'))).toBe(true); await t.end();
  });

  test('a drop on its way: in light and in dark each word on the field can be read in each bar', async ({ browser }) => {
    for (const colorScheme of ['light', 'dark']) { const t = await open(browser, { width: 320, height: 568 }, { colorScheme }), { page } = t;
      await expect(page.locator('#drop')).toBeVisible();
      const bad = await page.evaluate(() => { const d = document.querySelector('#drop'), out = [], sun = getComputedStyle(d).backgroundColor, b = d.querySelector('b'), n = document.createElement('em'); n.className = 'dleft'; n.textContent = '4'; b.after(n); d.className = 'drop build';
        for (const [i, of] of [[0, 4], [1, 4], [2, 4], [3, 4], [0, 1]]) { d.style.setProperty('--di', i); d.style.setProperty('--dl', of); const s = getComputedStyle(d), box = d.getBoundingClientRect(), e = document.createElement('i'); e.style.cssText = `position:absolute;height:0;width:${s.backgroundSize.split(', ')[0].replace(/ \S+$/, '')}`; d.append(e); const fill = box.left + e.getBoundingClientRect().width; e.remove();
          for (const x of [b, n]) { const r = x.getBoundingClientRect(), dark = getComputedStyle(x).color === 'rgb(22, 22, 20)'; if (dark && r.right > fill) out.push(`${x.textContent} in bar ${i + 1} of ${of}: dark, and the field ends at ${fill}`); } if (getComputedStyle(d.querySelector('.ic')).visibility !== 'hidden') out.push('the arrow'); }
        return [sun !== 'rgba(0, 0, 0, 0)', out]; });
      expect(bad).toEqual([true, []]); await t.end(); }
  });

  test('high contrast: what is on, the values and the main action can be seen', async ({ browser }) => {
    const t = await open(browser, PHONE, { forcedColors: 'active' }), { page } = t;
    expect(await page.evaluate(() => { const c = (s, p) => getComputedStyle(document.querySelector(s), p); return [c('.tab.on', '::after').height, c('#drop').borderTopWidth, c('.lane .n').forcedColorAdjust]; })).toEqual(['3px', '2px', 'none']);
    await view(page, 'synth'); expect(await page.locator('.dialline .thumb').first().evaluate(e => getComputedStyle(e).borderTopWidth)).toBe('6px'); await t.end();
  });

  test('after the first visit it opens and plays with no network', async ({ browser }) => {
    const t = await open(browser, PHONE, { from: 'dist/groove', serviceWorkers: 'allow' }), { page } = t;
    await page.evaluate(() => navigator.serviceWorker.ready); t.site.close(); await t.context.setOffline(true); await page.reload(); await page.waitForFunction(() => globalThis.__groovebox); await page.locator('#play').click(); await expect.poll(() => engine(page, 'e.position().playing')).toBe(true);
    await page.locator('#rec').click(); await expect.poll(() => engine(page, 'e.recordInfo().seconds'), { timeout: 15000 }).toBeGreaterThan(1); await page.locator('#rec').click(); await expect(page.locator('#take-save'), 'the writer of the MP3 is there too').toBeVisible({ timeout: 15000 });
    await t.context.close();
  });
});
