// The built page in Chromium. Yours: write a test here for each thing that a person can do.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { serve, verifySite } from 'toolkit/verify';
import { build } from 'vite';
import { PARTS, find } from '../kit/tools.mjs';

// The rule pack, five widths in both themes. A rule that finds nothing to read is red, unless `allowEmpty` names it: put it in
// when the page has no such thing, take it out when it has. verify-report.json says which rule was red, and where.
verifySite({ base: 'dist', allowEmpty: ['images', 'diagram', 'shots', 'cover', 'measure'] });

const SCREENS = { phone: { width: 360, height: 740 }, desk: { width: 1280, height: 800 } };

for (const [screen, viewport] of Object.entries(SCREENS)) for (const colorScheme of ['light', 'dark']) {
  test(`${screen}, ${colorScheme}: each file is in the build, and a reload with no network gives the same page`, async ({ browser }) => {
    const site = await serve('dist'), context = await browser.newContext({ viewport, colorScheme }), page = await context.newPage(), bad = [];
    const name = url => url.replace(site.origin, '');
    page.on('response', r => { if (r.status() >= 400) bad.push(`${name(r.url())}: ${r.status()}, not in the build. Import it, or put it in public/`); });
    page.on('requestfailed', r => bad.push(`${name(r.url())}: does not load`));
    page.on('pageerror', e => bad.push(`error in the page: ${e.message}`));
    try {
      await page.goto(site.origin, { waitUntil: 'networkidle' });
      await page.evaluate(() => navigator.serviceWorker.ready);
      const words = await page.locator('body').innerText();
      expect(bad).toEqual([]);
      site.close();
      await context.setOffline(true);
      await page.reload({ waitUntil: 'networkidle' });
      expect(await page.locator('body').innerText()).toBe(words);
      expect(bad, 'with no network').toEqual([]);
    } finally { await context.close(); site.close(); }
  });
}

test('each page has the mark that keeps its words from the training of AI, and a link to the page about privacy', () => {
  const files = readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.html'));
  expect(files).toContain('privacy.html');
  for (const file of files) {
    const text = readFileSync(`dist/${file}`, 'utf8').replace(/<!--[^]*?-->/g, ''), [head, body] = text.split('</head>');
    expect(head, `${file}: the mark in the head`).toContain('<meta name="tdm-reservation" content="1">');
    if (file !== 'privacy.html') expect(body, `${file}: a link to privacy.html`).toMatch(/<a [^>]*href="(\.\.?\/)*privacy\.html"[^>]*>\s*\w/);
  }
});

test('the home shows each tool of tools.json, and the search finds one', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage(), tools = JSON.parse(readFileSync('dist/tools.json', 'utf8'));
  await page.goto(site.origin);
  await expect(page.locator('#list a')).toHaveCount(tools.length);
  expect(await page.locator('#list a').evaluateAll(a => a.map(x => x.getAttribute('href')))).toEqual(tools.map(t => t.address));
  await page.getByLabel('What do you need?').fill('typeface');
  await expect(page.locator('#list a')).toHaveCount(1);
  await page.getByLabel('What do you need?').fill('nothing like this');
  await expect(page.locator('#none')).toBeVisible();
  await page.close();
  site.close();
});

/** What is wrong with the room: a page that goes out at the side, words that are cut at a side or at the foot, and a target under 44 px.
    Not looked at: what only a screen reader hears; a closed door, which is cut on purpose; the pictures of `stage`; and the words of `call`, which are hidden while a file fills the place. */
const room = page => page.evaluate(() => {
  const bad = [], name = e => `${e.dataset.el ?? e.localName} "${e.textContent.trim().slice(0, 30)}"`;
  if (document.documentElement.scrollWidth > innerWidth) bad.push(`the page goes ${document.documentElement.scrollWidth - innerWidth} px out at the side`);
  for (const e of document.querySelectorAll('body *')) {
    if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('.unseen, [data-el="skip"], [data-el="of"], [data-el="door"] [inert], svg, [data-el="stage"], [data-el="area"] > [data-el="call"]')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2) continue;
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) {
      const range = document.createRange(); range.selectNodeContents(e); const w = range.getBoundingClientRect();
      if (e.scrollHeight > e.clientHeight + 4 && /hidden|clip/.test(getComputedStyle(e).overflowY)) bad.push(`${name(e)} is cut at the foot`);
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || w.right > innerWidth + 1 || w.left < -1) bad.push(`${name(e)} is cut`);
    }
    if (e.matches('button, a[href], select, input:not([type="file"])') && Math.min(r.width, r.height) < 43.5) bad.push(`${name(e)}: ${Math.round(r.width)} by ${Math.round(r.height)} px`);
  }
  return bad;
});
/** Each word is 40 percent longer. */
const longer = page => page.evaluate(() => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), all = [];
  while (walk.nextNode()) if (walk.currentNode.data.trim() && !walk.currentNode.parentElement.closest('script, style')) all.push(walk.currentNode);
  for (const n of all) n.data = n.data.replace(/\p{L}{2,}/gu, w => w + w.slice(0, Math.ceil(w.length * .4)));
  return new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 50))));
});

test('the bar: one button for the pages on a phone, the pages themselves on a desk, and nothing is cut with words 40 percent longer', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(site.origin);
    const menu = page.getByRole('button', { name: 'Menu' }), pages = page.getByRole('navigation', { name: 'Pages' });
    await expect(page.locator('header button:visible')).toHaveCount(1);
    await expect(pages).toBeHidden();
    await menu.click();
    await expect(pages.getByRole('link')).toHaveText([...PARTS.filter(part => find('.').some(t => t.part === part)), 'Privacy']);
    const bar = await page.locator('header').boundingBox(), box = await pages.boundingBox();
    expect(Math.abs(box.y - bar.y - bar.height), 'it hangs on the bar').toBeLessThan(8);
    await pages.getByRole('link', { name: 'create' }).click();
    await expect(pages).toBeHidden();
    await expect(page.locator('#create')).toBeInViewport();
    await page.getByLabel('What do you need?').fill('nothing like this');
    await menu.click();
    await pages.getByRole('link', { name: 'create' }).click();
    await expect(page.locator('#create'), 'the search gives the section back').toBeInViewport();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(site.origin);
      await expect(page.locator('header button:visible')).toHaveCount(width < 700 ? 1 : 0);
      expect(await room(page), `${width} px`).toEqual([]);
      await longer(page);
      expect(await room(page), `${width} px, longer words`).toEqual([]);
    }
  } finally { await page.close(); site.close(); }
});

test.describe('front/example/: the parts of the first converter', () => {
  let out, site;
  test.beforeAll(async () => { out = mkdtempSync(join(tmpdir(), 'hikite-parts-')); await build({ root: 'front/example', configFile: false, base: './', logLevel: 'warn', build: { outDir: out, emptyOutDir: true } }); site = await serve(out); });
  test.afterAll(() => { site?.close(); rmSync(out, { recursive: true, force: true }); });

  for (const colorScheme of ['light', 'dark']) test(`${colorScheme}: nothing is cut, also with words 40 percent longer`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const width of [360, 390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(site.origin, { waitUntil: 'networkidle' });
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(colorScheme === 'light' ? 'rgb(230, 229, 225)' : 'rgb(25, 25, 26)');
      expect(await room(page), `${width} px`).toEqual([]);
      await longer(page);
      expect(await room(page), `${width} px, longer words`).toEqual([]);
    }
    expect(errors).toEqual([]);
    await page.close();
  });

  test('a door slides as DESIGN.md says: 0.68 s, what gives room goes a moment later, and nothing moves for a person who asks for less', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(site.origin, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'documents' }).click();
    const slides = () => page.evaluate(() => [...document.querySelectorAll('[data-el="door"]')].flatMap(d => d.getAnimations().filter(a => a.transitionProperty === 'flex-grow').map(a => { const t = a.effect.getComputedTiming(); return { open: !!d.querySelector('[aria-expanded="true"]'), time: t.duration, wait: t.delay, curve: t.easing.startsWith('linear(0') }; })));
    expect(await slides()).toEqual([{ open: false, time: 680, wait: 60, curve: true }, { open: true, time: 680, wait: 0, curve: true }]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'archives' }).click();
    expect(await slides()).toEqual([]);
    await page.close();
  });

  test('the work is the edge of a door over the photo', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(site.origin, { waitUntil: 'networkidle' });
    await page.locator('#photo').setInputFiles('design/directions/shared/photo.jpg');
    await page.getByRole('button', { name: 'Convert to JPEG' }).click();
    const veil = () => page.evaluate(() => { const way = document.getElementById('way'), s = getComputedStyle(way, '::before'), wide = document.querySelector('[data-el="area"]').offsetWidth; return [way.dataset.is, 1 - parseFloat(s.width) / wide - parseFloat(getComputedStyle(way).getPropertyValue('--at'))]; });
    await expect.poll(async () => (await veil())[0]).toBe('work');
    const [is, off] = await veil();
    expect(is).toBe('work');
    expect(Math.abs(off), 'the edge stands where the work is').toBeLessThan(.02);
    const go = page.getByRole('button', { name: 'Convert to JPEG' }), stop = page.getByRole('button', { name: 'Stop' });
    await expect(go, 'while it works nothing is filled').toBeHidden();
    await stop.click();
    await expect(page.getByText('Stopped. The file is not changed')).toBeVisible();
    await expect(stop).toBeDisabled();
    await go.click();
    await expect(page.getByText('The JPEG is ready')).toBeVisible();
    await expect(go).toBeVisible();
    await page.close();
  });
});

// Each tool brings its own tests of the built page, in <its folder>/<id>.page.mjs: a new tool changes nothing here.
for (const { part, id } of find('.')) if (existsSync(`${part}/${id}/${id}.page.mjs`)) (await import(`../${part}/${id}/${id}.page.mjs`)).default({ test, expect, serve, room, longer });
