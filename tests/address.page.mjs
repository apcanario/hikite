// The built site as it is given out: at the root of its own address (https://hikite.org/) and in the folder /hikite/ of another one. The apps of create stand at an address of their own. tests/page.spec.mjs gives this file what all pages share.
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pairs } from '../kit/shown.ts';
import { find } from '../kit/tools.mjs';

const pagesIn = dir => readdirSync(dir, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.html')).sort();
const NOINDEX = '<meta name="robots" content="noindex">';
/** The pages of the pairs (item 21): each a folder in the folder of its tool, with the code and the offline shell of the tool. */
const PAIRS = pairs(find('.')).map(p => `${p.path}index.html`);
// escape stands in hikite itself since Pedro's yes of 30 December 2026
const APPS = ['fnt', 'groovebox', 'rdr', 'rstr', 'vdo'], APPS_AT = 'https://apcanario.github.io/';

export default ({ test, expect, serve, planted, inGroups }) => { for (const folder of ['/', '/hikite/']) test.describe(`the address ${folder}`, () => {
  let box, site, home;
  test.beforeAll(async () => {
    box = mkdtempSync(join(tmpdir(), 'hikite-address-'));
    cpSync('dist', join(box, folder), { recursive: true });
  });
  test.beforeEach(async () => { site = await serve(box); home = site.origin + folder; });
  test.afterEach(() => site.close());
  test.afterAll(() => rmSync(box, { recursive: true, force: true }));

  /** A person on this device, after the pop-up of the first opening. `asked`: each address that a page asks for. `bad`: what did not load, and errors. */
  async function person(browser, more = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', ...more }), page = await context.newPage(), asked = [], bad = [];
    await context.addInitScript(() => localStorage.setItem('hikite.closed', '{"free":true}'));
    context.on('request', r => asked.push([r.method(), r.url(), r.postDataBuffer()?.length ?? 0]));
    page.on('response', r => { if (r.status() >= 400) bad.push(`${r.url()}: ${r.status()}`); });
    page.on('pageerror', e => bad.push(e.message));
    return { context, page, asked, bad, offline: async () => { site.close(); await context.setOffline(true); } };
  }
  /** What a page asks for lies in the folder of the site, and nothing goes out with it. */
  const onlyHere = asked => { for (const [method, url, sent] of asked) { expect(url).toMatch(new RegExp(`^(blob:${site.origin}/|data:|${home})`)); expect([method, sent], url).toEqual(['GET', 0]); } };

  // All pages of the site, the tools in groups of a fixed size: a new tool makes no test longer than a full group takes.
  const ALL = pagesIn('dist').filter(p => !PAIRS.includes(p)), HOME = ALL.filter(p => !p.includes('/'));
  const FOLDERS = [...new Set(ALL.filter(p => p.includes('/')).map(p => p.slice(0, p.indexOf('/') + 1)))];
  const bare = p => p.replace(/(^|\/)index\.html$/, '$1');

  test('each page of the site is in one of the tests that follow, but for the pages of the pairs', () => {
    expect(FOLDERS.length, 'a tool is in the site').toBeGreaterThan(0);
    expect(pagesIn('dist').length - ALL.length, 'only the pages of the pairs are left out').toBe(PAIRS.length);
  });

  // The tool after a group is visited after it: a tool that takes away what another one has kept is found, also over the edge of a group. The pages of the home are read with each group: a tool that breaks them is found.
  for (const [i, group] of inGroups(FOLDERS).entries()) test(`all pages of the home and of ${group.join(' ')} open, all that they ask for is in the folder, and after the first visit they open with no network`, async ({ browser }) => {
    const pages = [...HOME, ...ALL.filter(p => group.some(f => p.startsWith(f)))], words = {};
    const visits = [...new Set(['', ...group, FOLDERS[(4 * i + group.length) % FOLDERS.length]])];
    // a new device, and one visit of each. That is enough for the pages
    const first = await person(browser);
    await Promise.all([
      (async () => { for (const p of visits) { await first.page.goto(home + p, { waitUntil: 'networkidle' }); await first.page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => first.page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(`${home}${p}sw.js`); } })(),
      // meanwhile other devices read the words of each page with the network
      ...[HOME, ...group.map(f => ALL.filter(p => p.startsWith(f)))].map(async some => {
        const t = await person(browser);
        for (const p of some) { await t.page.goto(home + bare(p), { waitUntil: 'networkidle' }); words[p] = await t.page.locator('body').innerText(); expect(words[p].trim().length, p).toBeGreaterThan(20); }
        onlyHere(t.asked);
        expect(t.bad).toEqual([]);
        await t.context.close();
      }),
    ]);
    await first.offline();
    for (const p of pages) { await first.page.goto(home + bare(p)); await expect.poll(() => first.page.locator('body').innerText(), `${p} with no network`).toBe(words[p]); }
    expect(first.bad).toEqual([]);
    await first.context.close();
  });

  test('the first converter from the home to Save: the copy goes when the tool takes it, only the name stays, no file is sent; and again with no network', async ({ browser }) => {
    const t = await person(browser), photo = readFileSync('converter/pictures/samples/photo.jpg');
    const eye = await t.context.newPage(); // a second page of this device: the first one answers nothing while it goes to the tool
    await eye.goto(`${home}privacy.html`);
    const kept = () => eye.evaluate(async () => { const all = []; const walk = async (dir, at) => { for await (const [name, one] of dir.entries()) if (one.kind === 'directory') await walk(one, `${at}${name}/`); else all.push(at + name); }; await walk(await navigator.storage.getDirectory(), ''); return all; });
    const now = is => expect(t.page.locator('main')).toHaveAttribute('data-now', is, { timeout: 25_000 });
    const convert = async () => {
      await now('ready');
      await t.page.getByRole('radio', { name: 'PNG' }).click();
      await t.page.getByRole('button', { name: 'Convert to PNG' }).click();
      await now('result');
      const [d] = await Promise.all([t.page.waitForEvent('download'), t.page.getByRole('button', { name: /^Save/ }).click()]);
      expect(d.suggestedFilename()).toBe('photo.png');
      expect(readFileSync(await d.path()).subarray(0, 4).toString('latin1')).toBe('\x89PNG');
    };
    await t.page.goto(home, { waitUntil: 'networkidle' });
    // the tool comes late, so that the copy that waits for it can be seen
    let go; const wait = new Promise(ok => { go = ok; });
    await t.context.route(`${home}pictures/`, async r => { await wait; await r.continue(); });
    const [chooser] = await Promise.all([t.page.waitForEvent('filechooser'), t.page.getByRole('button', { name: 'Open a file', exact: true }).click()]);
    await chooser.setFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: photo });
    // any file can be packed too, so the home asks what this one becomes
    await t.page.getByRole('dialog').getByRole('button', { name: 'Turn it into PNG, WebP or another' }).click();
    await expect.poll(async () => (await kept()).map(f => f.replace(/[^/]+\/([^/]+)$/, '<id>/$1')).sort(), 'the browser keeps a copy').toEqual(['hikite/pass/<id>/file', 'hikite/pass/<id>/note.json']);
    go();
    await t.page.waitForURL(`${home}pictures/**`);
    await now('ready');
    expect(await kept(), 'the tool took it').toEqual([]);
    expect(await t.page.evaluate(() => Object.fromEntries(Object.entries(localStorage).map(([k, v]) => [k, JSON.parse(v)])))).toEqual({ 'hikite.closed': { free: true }, 'hikite.last': [{ tool: 'pictures', name: 'photo.jpg', at: expect.any(Number) }] });
    await convert();
    await t.page.getByRole('link', { name: 'Back to converter' }).click();
    await expect(t.page).toHaveURL(`${home}converter.html`);
    onlyHere(t.asked);
    expect(t.bad).toEqual([]);

    await t.page.goto(`${home}pictures/`, { waitUntil: 'networkidle' });
    await expect.poll(() => t.page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(`${home}pictures/sw.js`);
    await t.context.unroute(`${home}pictures/`);
    await t.offline();
    await t.page.reload();
    await t.page.locator('#pick').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: photo });
    await convert();
    expect(t.bad).toEqual([]);
    await t.context.close();
  });

  test('from the home to the page of a pair, to the tool and back; the tool is ready for the pair, and it opens with no network', async ({ browser }) => {
    const t = await person(browser), { page } = t, ask = page.getByRole('combobox', { name: 'What do you need?' });
    await page.goto(home, { waitUntil: 'networkidle' });
    await ask.fill('heic to jpg');
    await page.getByRole('option').first().click();
    await page.waitForURL(`${home}pictures/heic-to-jpg/`);
    await expect(page.getByRole('heading', { name: 'HEIC to JPG' }).last()).toBeVisible();
    await expect(page.locator('#have .formats button')).toHaveText([/^HEIC ?to JPEG$/]);
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Choose a HEIC' }).click()]);
    expect(await chooser.element().getAttribute('accept')).toBe('image/heic,image/heif,.heic,.heif');
    await chooser.setFiles('converter/pictures/samples/strong.heic');
    await expect(page.locator('main')).toHaveAttribute('data-now', 'ready', { timeout: 25_000 });
    await expect(page.getByRole('radio', { name: 'JPEG' })).toBeChecked();
    await page.goto(`${home}pictures/heic-to-jpg/`, { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'All of pictures' }).click();
    await expect(page).toHaveURL(`${home}pictures/`);
    await expect(page.locator('#have .formats button')).toHaveCount(6);
    await page.goBack();
    await page.getByRole('link', { name: 'Back to converter' }).click();
    await expect(page).toHaveURL(`${home}converter.html`);
    // a tool of pages: the other format is chosen there too
    await page.goto(`${home}pdf-to-pictures/pdf-to-png/`, { waitUntil: 'networkidle' });
    await page.locator('#pick').setInputFiles('converter/pdf-to-pictures/samples/pages.pdf');
    await expect(page.getByRole('radio', { name: 'PNG' })).toBeChecked();
    onlyHere(t.asked);
    expect(t.bad).toEqual([]);
    await page.goto(`${home}pictures/heic-to-jpg/`, { waitUntil: 'networkidle' });
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(`${home}pictures/sw.js`);
    await t.offline();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Choose a HEIC' })).toBeVisible();
    expect(t.bad).toEqual([]);
    await t.context.close();
  });

  test('escape opens in hikite, from the homes, the search and the menu, and leads back to create', async ({ browser }) => {
    const t = await person(browser), { page } = t, there = async from => { await page.waitForURL(`${home}escape/`); await expect(page.getByRole('button', { name: 'Start' }), from).toBeVisible(); await expect(page).toHaveTitle('escape'); };
    for (const p of ['', 'create.html']) { await page.goto(home + p, { waitUntil: 'networkidle' }); if (!p) await page.getByRole('button', { name: 'create' }).click(); await page.locator('main a.row').filter({ hasText: /^\s*escape/ }).click(); await there(p); }
    await page.getByRole('link', { name: 'Back to create' }).click(); await page.waitForURL(`${home}create.html`);
    for (const p of ['', 'pictures/']) {
      await page.goto(home + p, { waitUntil: 'networkidle' }); await page.getByRole('combobox', { name: 'What do you need?' }).fill('handpan'); await page.getByRole('option').first().click(); await there(`the search of ${p}`);
      await page.goto(home + p, { waitUntil: 'networkidle' }); await page.evaluate(() => localStorage.setItem('hikite.last', JSON.stringify([{ tool: 'escape', name: 'a pause', at: 1 }])));
      await page.locator('#menu-open').click(); await page.locator('#last a').click(); await there(`the menu of ${p}`);
    }
    await page.locator('#menu').click(); expect(await page.locator('#privacy').evaluate(a => a.href)).toBe(`${home}privacy.html`);
    expect([t.bad, t.asked.filter(([, url]) => !url.startsWith(site.origin))]).toEqual([[], []]);
    await t.context.close();
  });

  test('the five apps of create that stand elsewhere open at their own address, from the homes, the search and the menu', async ({ browser }) => {
    const t = await person(browser), { page } = t, tools = find('.').filter(x => x.part === 'create' && x.address.includes('://')), body = page.locator('p');
    // no test asks the real network: the apps are played here, and no other page of that address is there
    await t.context.route(`${APPS_AT}**`, r => { const app = APPS.find(a => r.request().url() === `${APPS_AT}${a}/`); return r.fulfill(app ? { contentType: 'text/html', body: `<!doctype html><title>${app}</title><link rel="icon" href="data:,"><p>the app ${app}</p>` } : { status: 404 }); });
    for (const p of ['', 'create.html']) {
      await page.goto(home + p, { waitUntil: 'networkidle' });
      const names = tools.map(x => x.name), links = [];
      for (const name of names) links.push(await page.locator('main a.row').filter({ hasText: new RegExp(`^\\s*${name}`) }).evaluate(a => a.href));
      expect([...links].sort()).toEqual(APPS.map(app => `${APPS_AT}${app}/`));
      for (const link of links) { expect((await page.goto(link)).status(), link).toBe(200); await expect(body).toHaveText(`the app ${link.split('/').at(-2)}`); }
    }
    // a home and a tool one folder down: the way to the homes is another one there
    for (const p of ['', 'pictures/']) {
      await page.goto(home + p, { waitUntil: 'networkidle' });
      await page.getByRole('combobox', { name: 'What do you need?' }).fill('typeface');
      await page.getByRole('option').first().click();
      await page.waitForURL(`${APPS_AT}fnt/`);
      await expect(body).toHaveText('the app fnt');
      await page.goto(home + p, { waitUntil: 'networkidle' });
      await page.evaluate(() => localStorage.setItem('hikite.last', JSON.stringify([{ tool: 'groove', name: 'slow one', at: 1 }])));
      await page.locator('#menu-open').click();
      await page.locator('#last a').click();
      await page.waitForURL(`${APPS_AT}groovebox/`);
      await expect(body).toHaveText('the app groovebox');
    }
    expect(t.bad).toEqual([]);
    await t.context.close();
  });
  });

  test('each page says noindex to search machines, also a page that a later tool brings, and no robots.txt stops them from reading it', async ({ browser }) => {
    for (const p of pagesIn('dist')) { const [head] = readFileSync(`dist/${p}`, 'utf8').replace(/<!--[^]*?-->/g, '').split('</head>'); expect(head.split(NOINDEX).length - 1, `${p}: one time in its head`).toBe(1); }
    expect(existsSync('dist/robots.txt')).toBe(false);
    const later = await planted([{ part: 'editor', id: 'later-tool', name: 'later', takes: ['text/plain'], gives: ['text/markdown'] }]), page = await browser.newPage();
    await page.goto(`${later.origin}/later-tool/`);
    await expect(page.locator('head > meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await page.close(); later.end();
  });
};
