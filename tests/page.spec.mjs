// The built page in Chromium. Yours: write a test here for each thing that a person can do.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { serve, verifySite } from 'toolkit/verify';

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
