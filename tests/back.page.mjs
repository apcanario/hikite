// The way back of a tool: the key in its bar and the back of the browser end where the person came from, with the same door open and at the same place (kit/back.ts). tests/page.spec.mjs gives this file what all pages share.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { search } from '../kit/shown.ts';

const TOOLS = JSON.parse(readFileSync('dist/tools.json', 'utf8')), ALL = TOOLS.filter(t => !t.address.includes('://')); // groove stands at an address of its own
const SCREENS = { phone: { width: 390, height: 844 }, desk: { width: 1280, height: 800 } };

export default ({ test, expect, serve, known, visit, inGroups }) => {
  const key = page => page.locator('a[data-back]');
  /** Where a person stands: the page, and in hikiteOS the open door, or the one that has the most room on a desktop. */
  const stands = page => page.evaluate(() => ({ page: location.pathname, door: document.querySelector('.door:has([aria-expanded="true"], [aria-pressed="true"])')?.dataset.value }));
  /** Opens a door of hikiteOS, and says no more when it is open already. */
  const open = async (page, part) => { const name = page.locator(`.door[data-value="${part}"] [data-el="name"]`); if (!await name.evaluate(n => [n.ariaExpanded, n.ariaPressed].includes('true'))) await name.click(); await expect.poll(async () => (await stands(page)).door).toBe(part); };
  /** Goes to a tool as a person does: by its line in what is open, or by the search when there is none. */
  const go = async (page, tool, bySearch = false) => {
    const line = page.locator(`main :is(.apps, [data-el="body"]:not([inert])) a[href="${tool.address}"]`).first();
    if (!bySearch && await line.count()) await line.click();
    else { await page.getByRole('combobox', { name: 'What do you need?' }).fill([tool.name, ...tool.words].find(w => search(TOOLS, w).some(f => f.address === tool.address))); await page.locator(`#found [data-value="${tool.address}"]`).click(); }
    await page.waitForURL(`**/${tool.address}`); await expect(key(page)).toBeVisible();
  };
  const back = async (page, url, press) => { await press(); await page.waitForURL(url); await expect(page.locator('main .row').first()).toBeAttached(); };
  const person = async (browser, viewport, more = {}) => { const context = await known(await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block', ...more })), page = await context.newPage(); page.setDefaultTimeout(15_000); return { context, page }; };

  for (const [screen, viewport] of Object.entries(SCREENS)) for (const group of inGroups(ALL)) test(`the way back, ${screen}, ${group.map(t => t.id).join(', ')}: to hikiteOS with the same door, to the page of its group, and there too when it was opened by its address`, async ({ browser }) => {
    const site = await serve('dist');
    // each tool on a device of its own, all of the group at the same time
    await Promise.all(group.map(async tool => {
      const { context, page } = await person(browser, viewport), home = `${site.origin}/`, own = `${site.origin}/${tool.part}.html`;
      try {
        await visit(page, home); await open(page, tool.part);
        for (const press of [() => key(page).click(), () => page.goBack()]) {
          await go(page, tool);
          await expect(key(page)).toHaveAccessibleName('Back to hikiteOS'); await expect(key(page)).toHaveAttribute('href', `../#${tool.part}`);
          await back(page, home, press);
          await expect.poll(() => stands(page), tool.id).toEqual({ page: '/', door: tool.part });
        }
        await visit(page, own);
        for (const press of [() => key(page).click(), () => page.goBack()]) {
          await go(page, tool);
          await expect(key(page)).toHaveAccessibleName(`Back to ${tool.part}`);
          await back(page, own, press);
        }
        await page.goto(`${site.origin}/${tool.address}`);
        await expect(key(page)).toHaveAccessibleName(`Back to ${tool.part}`);
        await back(page, own, () => key(page).click());
      } catch (e) { e.message = `${tool.id}: ${e.message}`; throw e; }
      await context.close();
    }));
    site.close();
  });

  test('the way back: the same place of the page, over a page between, over the page of a pair, in a new tab, and to no other site', async ({ browser }) => {
    const site = await serve('dist'), home = `${site.origin}/`;
    // another site: what it says of itself, in its address or behind the mark, is never where the key leads
    const other = createServer((_, r) => r.setHeader('content-type', 'text/html').end(`<a href="${home}escape/#back=https://example.org/">hikite</a>`)); await new Promise(ok => other.listen(0, '127.0.0.1', ok));
    const { context, page } = await person(browser, { width: 390, height: 420 });
    try {
      // the list of formats and the list of apps scroll in themselves
      for (const [name, box, id] of [['converter.html', '.door:has([aria-expanded="true"]) > [data-el="body"]', 'join-pdf'], ['create.html', '.apps', 'fonts']]) {
        await visit(page, home + name);
        if (name === 'converter.html') await page.locator('.door [data-el="name"]').nth(2).click();
        const list = page.locator(box), at = () => list.evaluate(e => Math.round(e.scrollTop)), door = (await stands(page)).door;
        const down = await list.evaluate(e => { e.scrollTop = 60; return Math.round(e.scrollTop); }); expect(down, `${name} scrolls`).toBeGreaterThan(20);
        for (const press of [() => key(page).click(), () => page.goBack()]) {
          await go(page, ALL.find(t => t.id === id), true);
          await back(page, home + name, press);
          await expect.poll(at, `${name}: the same place`).toBe(down); expect((await stands(page)).door).toBe(door);
        }
      }
      // hikiteOS, the home of create, escape, and all the way back by the keys
      await visit(page, home); await open(page, 'create');
      await page.getByRole('link', { name: 'All of create' }).click(); await page.waitForURL('**/create.html');
      await go(page, ALL.find(t => t.id === 'escape'));
      await back(page, `${home}create.html`, () => key(page).click());
      await expect(key(page)).toHaveAccessibleName('Back to hikiteOS');
      await back(page, home, () => key(page).click()); await expect.poll(() => stands(page)).toEqual({ page: '/', door: 'create' });
      // the page of a pair stands one folder deeper
      await open(page, 'converter'); await page.getByRole('link', { name: 'HEIC to JPEG' }).click(); await page.waitForURL('**/heic-to-jpg/'); await expect(key(page)).toHaveAccessibleName('Back to hikiteOS');
      await back(page, home, () => key(page).click()); expect((await stands(page)).door).toBe('converter');
      // privacy after the tool, then back and back again; and a tool that was loaded again
      await open(page, 'create'); await go(page, ALL.find(t => t.id === 'poster'));
      await page.evaluate(() => { location.href = '../privacy.html'; }); await page.waitForURL('**/privacy.html'); await page.goBack(); await page.waitForURL('**/poster/'); await page.reload(); await expect(key(page)).toBeVisible();
      await back(page, home, () => key(page).click()); expect((await stands(page)).door).toBe('create');
      // a new tab has no way back in it: the link leads to the same door
      const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('main a[href="escape/"]').click({ modifiers: ['Control'] })]);
      await expect(key(tab)).toHaveAccessibleName('Back to hikiteOS'); await key(tab).click(); await tab.waitForURL(`${home}#create`); await expect.poll(async () => (await stands(tab)).door).toBe('create'); await tab.close();
      // from another site
      await page.goto(`http://127.0.0.1:${other.address().port}/`); await page.getByRole('link').click(); await page.waitForURL('**/escape/**');
      await expect(key(page)).toHaveAccessibleName('Back to create'); await back(page, `${home}create.html`, () => key(page).click());
    } finally { await context.close(); other.close(); site.close(); }
  });

  test('the way back with no network, after the note of the first visit was closed', async ({ browser }) => {
    const site = await serve('dist'), home = `${site.origin}/`, context = await browser.newContext({ viewport: SCREENS.phone, reducedMotion: 'reduce' }), page = await context.newPage();
    await page.goto(home); await page.getByRole('button', { name: 'Close this note' }).click();
    const kept = async () => { await page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.state)).toBe('activated'); };
    await kept();
    const tools = ALL.filter(t => ['escape', 'pictures'].includes(t.id));
    for (const t of tools) { await page.goto(home + t.address); await expect(key(page)).toBeVisible(); await kept(); }
    await visit(page, home);
    site.close(); await context.setOffline(true);
    for (const t of tools) for (const press of [() => key(page).click(), () => page.goBack()]) {
      await open(page, t.part); await go(page, t); await back(page, home, press);
      await expect.poll(() => stands(page), t.id).toEqual({ page: '/', door: t.part }); await expect(page.locator('dialog[open]')).toHaveCount(0);
    }
    await context.close();
  });
};
