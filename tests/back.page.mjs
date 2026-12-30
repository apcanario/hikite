// The way back of a tool: the arrow in its bar leads always to hikiteOS with the door of its area open, from wherever a person came (kit/bar.mjs, kit/app/signs.ts). And the line under the bar of each app of create. tests/page.spec.mjs gives this file what all pages share.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { search } from '../kit/shown.ts';

const TOOLS = JSON.parse(readFileSync('dist/tools.json', 'utf8')), ALL = TOOLS.filter(t => !t.address.includes('://')); // groove stands at an address of its own
const SCREENS = { phone: { width: 390, height: 844 }, desk: { width: 1280, height: 800 } };

export default ({ test, expect, serve, known, visit, inGroups }) => {
  const key = page => page.getByRole('link', { name: 'Back to hikiteOS', exact: true });
  /** The open door of hikiteOS, or the one that has the most room on a desktop. */
  const door = page => page.evaluate(() => { const all = [...document.querySelectorAll('.door')], open = all.filter(d => d.querySelector(':scope [aria-expanded="true"], :scope [aria-pressed="true"]')), wide = all.toSorted((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0]; return [...open, wide].map(d => d?.dataset.value).join(' '); });
  /** Goes to a tool as a person does: by its line in what is open, or by the search when there is none. */
  const go = async (page, tool) => {
    const line = page.locator(`main :is(.apps, [data-el="body"]:not([inert])) a[href="${tool.address}"]`).first();
    if (await line.count()) await line.click();
    else { await page.getByRole('combobox', { name: 'What do you need?' }).fill([tool.name, ...tool.words].find(w => search(TOOLS, w).some(f => f.address === tool.address))); await page.locator(`#found [data-value="${tool.address}"]`).click(); }
    await page.waitForURL(`**/${tool.address}`);
  };
  const back = async (page, home, part) => {
    await key(page).click(); await page.waitForURL(`${home}#${part}`); await expect(page.locator('main .row').first()).toBeAttached();
    expect(await door(page), 'the open door').toBe(`${part} ${part}`);
  };
  const person = async (browser, viewport, more = {}) => { const context = await known(await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block', ...more })), page = await context.newPage(); page.setDefaultTimeout(15_000); return { context, page }; };

  for (const [screen, viewport] of Object.entries(SCREENS)) for (const group of inGroups(ALL).flatMap(g => [g.slice(0, 2), g.slice(2)]).filter(g => g.length)) /* two at a time: four took 16.8 s on GitHub */ test(`the way back, ${screen}, ${group.map(t => t.id).join(', ')}: to hikiteOS with the door of the area open, from the home, from the page of the group and by the address`, async ({ browser }) => {
    const site = await serve('dist'), home = `${site.origin}/`;
    // each tool on a device of its own, all of the group at the same time
    await Promise.all(group.map(async tool => {
      const { context, page } = await person(browser, viewport);
      try {
        for (const from of [home, `${home}${tool.part}.html`]) { await visit(page, from); if (from === home) await page.locator(`.door[data-value="${tool.part}"] [data-el="name"]`).click(); /* hikiteOS starts with its doors closed (HK-70) */ await go(page, tool); await back(page, home, tool.part); }
        await page.goto(home + tool.address); await back(page, home, tool.part);
      } catch (e) { e.message = `${tool.id}: ${e.message}`; throw e; }
      await context.close();
    }));
    site.close();
  });

  test('the way back from the page of a pair, from a home, and after another site; and the home stands with no slide', async ({ browser }) => {
    const site = await serve('dist'), home = `${site.origin}/`;
    // another site: what it puts behind the address is never where the arrow leads
    const other = createServer((_, r) => r.setHeader('content-type', 'text/html').end(`<a href="${home}escape/?back=https://example.org/#back=https://example.org/">hikite</a>`)); await new Promise(ok => other.listen(0, '127.0.0.1', ok));
    try {
      await Promise.all(Object.entries(SCREENS).map(async ([screen, viewport]) => {
        const { context, page } = await person(browser, viewport, { reducedMotion: 'no-preference' });
        // each slide of a door that shows: one that is ended before the first picture is none
        await context.addInitScript(() => { window.slides = []; const look = () => { for (const a of document.getAnimations()) if (a instanceof CSSTransition && a.effect.target.closest('#doors')) window.slides.push(a.transitionProperty); requestAnimationFrame(look); }; requestAnimationFrame(look); });
        await page.goto(`http://127.0.0.1:${other.address().port}/`); await page.getByRole('link').click(); await page.waitForURL('**/escape/**');
        for (const [from, part] of [['', 'create'], ['pictures/heic-to-jpg/', 'converter'], ['fill-pdf/', 'editor'], ['create.html', 'create'], ['converter.html', 'converter'], ['editor.html', 'editor']]) {
          if (from) await page.goto(home + from);
          await back(page, home, part);
          await page.evaluate(() => document.fonts.ready.then(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))))));
          expect(await page.evaluate(() => window.slides), `${screen}, ${from}`).toEqual([]);
        }
        await context.close();
      }));
    } finally { other.close(); site.close(); }
  });

  test('the way back with no network, after the note of the first visit was closed', async ({ browser }) => {
    const site = await serve('dist'), home = `${site.origin}/`, context = await browser.newContext({ viewport: SCREENS.phone, reducedMotion: 'reduce' }), page = await context.newPage();
    const kept = async () => { await page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.state)).toBe('activated'); };
    await page.goto(home); await page.getByRole('button', { name: 'Close this note' }).click(); await kept();
    const tools = ALL.filter(t => ['escape', 'pictures', 'fill-pdf'].includes(t.id));
    for (const t of tools) { await page.goto(home + t.address); await expect(key(page)).toBeVisible(); await kept(); }
    site.close(); await context.setOffline(true);
    for (const t of tools) { await page.goto(home + t.address); await back(page, home, t.part); await expect(page.locator('dialog[open]')).toHaveCount(0); }
    await context.close();
  });

  // The line under the bar of each app of create
  // [where the bar is, what carries its line]
  const APPS = { escape: ['header', 'header > .wm'], poster: ['header', 'header'], video: ['[data-slot="bar"]', '[data-slot="bar"]'], chords: ['[data-slot="bar"]', '[data-slot="bar"]'], fonts: ['[data-slot="bar"]', '[data-slot="bar"]'] };
  /** How many colours the lowest row of pixels of the bar has, and whether the one is that of the line, and not that of the bar. */
  const line = async (page, eye, [bar, own]) => {
    const { y, width, colour, ground } = await page.evaluate(([bar, own]) => { const r = document.querySelector(bar).getBoundingClientRect(), s = getComputedStyle(document.querySelector(own)); return { y: r.bottom - 1, width: r.width, colour: s.borderBottomColor, ground: s.backgroundColor }; }, [bar, own]);
    const shot = await page.screenshot({ clip: { x: 0, y, width, height: 1 }, animations: 'allow' });
    return eye.evaluate(async ([data, colour, ground]) => {
      const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: 1 }).getContext('2d', { willReadFrequently: true }), read = () => [...c.getImageData(0, 0, c.canvas.width, 1).data];
      c.drawImage(img, 0, 0); const row = read(); c.fillStyle = colour; c.fillRect(0, 0, 1, 1); const [r, g, b] = read(); c.fillStyle = ground; c.fillRect(0, 0, 1, 1); const under = read();
      let off = 0; for (let i = 0; i < row.length; i += 4) if (Math.max(Math.abs(row[i] - r), Math.abs(row[i + 1] - g), Math.abs(row[i + 2] - b)) > 2) off++;
      return { off, seen: Math.max(Math.abs(under[0] - r), Math.abs(under[1] - g), Math.abs(under[2] - b)) > 8 };
    }, [shot.toString('base64'), colour, ground]);
  };
  const whole = { off: 0, seen: true };
  for (const [viewport, more] of [[SCREENS.phone, { colorScheme: 'light' }], [SCREENS.phone, { colorScheme: 'dark' }], [SCREENS.desk, { colorScheme: 'light' }], [SCREENS.desk, { colorScheme: 'dark', forcedColors: 'active' }]]) {
    const says = `${viewport.width} px, ${Object.values(more).join(' ')}`;
    /** `eye` reads the pictures. */
    const look = async (browser, run) => { const site = await serve('dist'), { context, page } = await person(browser, viewport, { ...more, reducedMotion: 'no-preference' }); await run(site, page, await context.newPage()); await context.close(); site.close(); };
    for (const apps of [['escape', 'poster'], ['video', 'chords', 'fonts']]) test(`a line stands at the foot of the bar in ${apps.join(', ')}, over the picture: ${says}`, async ({ browser }) => look(browser, async (site, page, eye) => {
      for (const app of apps) { const where = APPS[app]; await page.goto(`${site.origin}/${app}/`); await expect(key(page)).toBeVisible(); await expect.poll(() => line(page, eye, where), `${app}, ${says}`).toEqual(whole); }
    }));
    test(`the line under the bar of escape stays while a door slides, and over the open one: ${says}`, async ({ browser }) => look(browser, async (site, page, eye) => {
      // each door of escape, stopped in the middle of its slide
      await page.goto(`${site.origin}/escape/`); await expect(key(page)).toBeVisible();
      for (const button of viewport.width < 900 ? ['.to-sounds', '#menu'] : ['#menu']) {
        await page.locator(button).evaluate(b => b.click());
        expect(await page.evaluate(() => { const all = document.getAnimations().filter(a => a instanceof CSSTransition && a.transitionProperty === 'transform'); for (const a of all) { a.pause(); a.currentTime = a.effect.getComputedTiming().endTime / 3; } return all.length; }), `${button} slides`).toBeGreaterThan(0);
        expect(await line(page, eye, APPS.escape), `${button}, ${says}`).toEqual(whole);
        await page.evaluate(() => { for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish(); });
        expect(await line(page, eye, APPS.escape), `${button} open, ${says}`).toEqual(whole);
        await page.goto(`${site.origin}/escape/`); await expect(key(page)).toBeVisible();
      }
    }));
  }
};
