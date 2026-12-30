// The titles in the built pages, in Chromium: a title of a page, a door or a sheet takes the size at which its longest word fits (kit/title.ts), so no word breaks and none is cut.
// tests/page.spec.mjs gives it what all pages share.
import { pairs } from '../kit/shown.ts';
import { find } from '../kit/tools.mjs';

const WIDTHS = [[320, 640], [360, 740], [390, 844], [768, 1024], [1440, 900]];
const HOMES = ['index', 'converter', 'editor', 'create'];

/** What is wrong with the titles that a person sees now: a word on two lines, a word that goes out of its box, of a box that cuts, or of the window; letters under 12 px, or under 16 in a title that was made smaller. And how many were read.
    Not looked at: the titles that come with a file (the result page, the list of a ZIP). They hold the name of a file, which can be of any length and may break. */
const faults = page => page.evaluate(() => {
  const bad = []; let read = 0;
  for (const title of document.querySelectorAll('h1, h2, h3, [role="heading"], .bar > .here, [data-part="top-bar"] > [data-el="name"], .apps .word, .logo .name')) {
    if (title.closest('.unseen, [inert]') || !title.checkVisibility({ visibilityProperty: true })) continue;
    // behind an open sheet nobody reads
    if (document.querySelector('dialog:modal') && !title.closest('dialog:modal')) continue;
    const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const text = walk.currentNode, by = text.parentElement;
      if (by.closest('small')) continue;
      for (const { 0: word, index } of text.data.matchAll(/\S+/g)) {
        const range = document.createRange(); range.setStart(text, index); range.setEnd(text, index + word.length);
        const lines = [...range.getClientRects()].filter(r => r.width && r.height), r = range.getBoundingClientRect(), size = parseFloat(getComputedStyle(by).fontSize), up = getComputedStyle(by).writingMode !== 'horizontal-tb';
        read++;
        if (lines.length !== 1) bad.push(`"${word}" stands on ${lines.length} lines, ${size} px`);
        if (size < (by.closest('[style*="font-size"]') ? 16 : 12)) bad.push(`"${word}" has ${size} px`);
        // out at a side of the block that holds it, of a box above it that cuts, or of the window. In a strip a word goes up, and its sides are the top and the foot
        const [from, to] = up ? ['top', 'bottom'] : ['left', 'right'];
        const out = b => r[from] < b[from] - 1 || r[to] > b[to] + 1;
        for (let box = by; box !== document.documentElement; box = box.parentElement) {
          const s = getComputedStyle(box), b = box.getBoundingClientRect();
          if ((box === title || s.overflowX !== 'visible') && s.display !== 'inline' && s.display !== 'contents' && out(b)) { bad.push(`"${word}" is cut by ${box.className || box.dataset.el || box.localName}: ${Math.round(r[to] - r[from])} px in ${Math.round(b[to] - b[from])}`); break; }
        }
        if (r.left < -1 || r.right > innerWidth + 1) bad.push(`"${word}" goes out of the window`);
      }
    }
  }
  return { bad, read };
});

/** Letters alone two times as large, as the setting of a phone or a browser does it: each size in the sheets, before the page reads them, and the page is as wide as it was. */
const twice = css => css.replace(/font-size:([^;}]+)/g, (all, size) => /inherit|em|%/.test(size) ? all : `font-size:calc(2*(${size.replace('!important', '')}))${size.includes('!important') ? '!important' : ''}`)
  .replace(/([;{\s]font:[^;}]*?)([\d.]+px|var\(--a-size[\w-]*\))(?=\/)/g, '$1calc(2*$2)');
const large = page => page.route('**/*.css', async route => { const got = await route.fetch(); await route.fulfill({ response: got, body: twice(await got.text()) }); });

export default ({ test, expect, serve, known, visit, longer }) => test.describe('titles', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site.close());
  const calm = { reducedMotion: 'reduce', serviceWorkers: 'block' };
  /** Two frames: what watches a size answers in the next one. */
  const drawn = page => page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
  const look = async (page, at) => { await drawn(page); const { bad, read } = await faults(page); expect.soft(bad, at).toEqual([]); expect(read, `${at}: titles were read`).toBeGreaterThan(0); };
  /** As it is, with longer words, with large letters, and with both. */
  const STATES = { 'as it is': {}, 'longer words': { long: true }, 'large letters': { big: true }, 'large letters, longer words': { long: true, big: true } };

  for (const home of HOMES) test(`${home}: no word of a title breaks or is cut, in each door and at each width`, async ({ browser }) => {
    const context = await known(await browser.newContext(calm));
    await Promise.all(Object.entries(STATES).map(async ([state, { long, big }]) => {
      const page = await context.newPage();
      if (big) await large(page);
      for (const [width, height] of WIDTHS) {
        await page.setViewportSize({ width, height });
        await visit(page, `${site.origin}/${home}.html`);
        if (long) await longer(page);
        const names = page.locator('.doors [data-el="name"]'), count = await names.count();
        await look(page, `${home}, ${width} px, ${state}`);
        for (let i = 0; i < count; i++) { await names.nth(i).evaluate(n => n.click()); await look(page, `${home}, ${width} px, ${state}, door ${i + 1} pressed`); }
        await page.locator('#menu-open').click();
        await look(page, `${home}, ${width} px, ${state}, the menu`);
      }
      await page.close();
    }));
    await context.close();
  });

  test('the note of the first visit: no word of its title breaks or is cut, at each width', async ({ browser }) => {
    const context = await browser.newContext(calm);
    await Promise.all(Object.entries(STATES).map(async ([state, { long, big }]) => {
      const page = await context.newPage();
      if (big) await large(page);
      await visit(page, site.origin);
      if (long) await longer(page);
      await expect(page.locator('#note > h2')).toBeVisible();
      for (const [width, height] of WIDTHS) { await page.setViewportSize({ width, height }); await look(page, `the note, ${width} px, ${state}`); }
    }));
    await context.close();
  });

  // a page of one pair of formats is its tool with another title: here the title changes in place, for all pairs
  const tools = find('.'), all = pairs(tools);
  const PAGES = [...tools.filter(t => t.part !== 'create').map(t => ({ path: `${t.id}/`, titles: all.filter(p => p.tool.id === t.id).map(p => p.name) })), { path: 'info.html', titles: [] }, { path: 'privacy.html', titles: [] }];
  const GROUPS = Array.from({ length: Math.ceil(PAGES.length / 2) }, (_, i) => PAGES.slice(2 * i, 2 * i + 2));
  for (const group of GROUPS) test(`${group.map(p => p.path).join(', ')}: no word of a title breaks or is cut, at each width`, async ({ browser }) => {
    const context = await known(await browser.newContext(calm));
    await Promise.all(group.map(async ({ path, titles }) => { for (const [state, { long, big }] of Object.entries(STATES)) {
      const page = await context.newPage();
      if (big) await large(page);
      await visit(page, `${site.origin}/${path}`);
      if (long) await longer(page);
      for (const [width, height] of WIDTHS) {
        await page.setViewportSize({ width, height });
        await look(page, `${path}, ${width} px, ${state}`);
        for (const title of long ? [] : titles) { await page.locator('#have-title').evaluate((h, t) => { h.textContent = t; }, title); await look(page, `${path}, ${width} px, ${state}, ${title}`); }
      }
      await page.close();
    } }));
    await context.close();
  });

  test('a title is as large as its look says when it fits, and gets its size back with the room', async ({ browser }) => {
    const context = await known(await browser.newContext(calm)), page = await context.newPage(), size = () => page.locator('.doors [aria-expanded="true"] .word').evaluate(w => [parseFloat(getComputedStyle(w).fontSize), parseFloat(getComputedStyle(w.parentElement).fontSize)]);
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, `${site.origin}/converter.html`);
    let [now, look] = await size();
    expect(now, 'pictures fits').toBe(look);
    await page.locator('.doors [data-value="documents"] [data-el="name"]').click(); await drawn(page);
    [now, look] = await size();
    expect(now, 'documents is a little smaller').toBeLessThan(look);
    expect(now).toBeGreaterThan(look * .9);
    await page.setViewportSize({ width: 430, height: 844 }); await drawn(page);
    [now, look] = await size();
    expect(now, 'with more room').toBe(look);
    await context.close();
  });

  test('the last line of each door of hikiteOS is bold, and no other line', async ({ browser }) => {
    const context = await known(await browser.newContext(calm)), page = await context.newPage();
    for (const [width, height] of [[390, 844], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await visit(page, site.origin);
      const doors = await page.locator('.doors .rows').evaluateAll(all => all.map(list => [...list.querySelectorAll('.word')].map(w => [w.textContent, getComputedStyle(w).fontWeight])));
      expect(doors.map(d => d.at(-1)), `${width} px`).toEqual([['All formats', '700'], ['All editors', '700'], ['All of create', '700']]);
      expect(doors.flatMap(d => d.slice(0, -1)).filter(([, weight]) => weight !== '400'), `${width} px`).toEqual([]);
    }
    await context.close();
  });
});
