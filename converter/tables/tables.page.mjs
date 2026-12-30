// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { readFileSync } from 'node:fs';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));

export default ({ test, expect, serve }) => test.describe('converter/tables', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  async function open(browser, more = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), errors = [], away = [];
    page.on('pageerror', e => errors.push(e.message));
    context.on('request', r => { if (!r.url().startsWith(site.origin) && !/^(blob|data):/.test(r.url())) away.push(r.url()); });
    await page.goto(`${site.origin}/tables/`);
    await expect(page.locator('#main')).toBeVisible();
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 25_000 });
    return {
      context, page, errors, away, at, leaf: page.locator('#leaf'),
      give: (name, buffer) => page.locator('#pick').setInputFiles({ name, buffer, mimeType: '' }),
      async turn(to) { await at('ready'); await page.getByRole('radio', { name: to }).click(); await page.getByRole('button', { name: `Convert to ${to}` }).click(); await at('result'); },
      async save() { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /^Save/ }).click()]); return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) }; },
    };
  }

  test('a CSV to XLSX and an XLSX to a ZIP of CSV: the codes keep their zeros, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser);
    await t.give('codes.csv', sample('codes.csv'));
    await t.at('ready');
    await expect(t.page.locator('#peek td').filter({ hasText: '<script>alert(1)</script>' })).toBeVisible();
    await t.turn('XLSX');
    const xlsx = await t.save();
    expect(xlsx.name).toBe('codes.xlsx');
    expect(xlsx.bytes.toString('latin1')).toContain('>00123</t>');
    await t.give('orders.xlsx', sample('orders.xlsx'));
    await t.at('ready');
    await expect(t.leaf).toContainText('3 sheets');
    await expect(t.leaf).toContainText('that a table program could run');
    await t.turn('CSV');
    const zip = await t.save();
    expect(zip.name).toBe('orders.zip');
    expect(zip.bytes.toString('utf8')).toContain('00123,Ana Sá,');
    expect([t.errors, t.away]).toEqual([[], []]);
    await t.context.close();
  });

  test('a locked, a broken and an empty file: it says why, and the next file works', async ({ browser }) => {
    const t = await open(browser), good = sample('orders.xlsx');
    for (const [name, bytes, says] of [['locked.xlsx', sample('locked.xlsx'), 'locked with a password'], ['cut.xlsx', good.subarray(0, good.length >> 1), 'broken'], ['none.csv', Buffer.alloc(0), 'This file is empty']]) {
      await t.give(name, bytes);
      await expect(t.leaf, name).toContainText(says);
      await t.at('unread');
    }
    await t.give('codes.csv', sample('codes.csv'));
    await t.turn('Markdown');
    await t.context.close();
  });

  test('with no network from the second time on', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('orders.xlsx', sample('orders.xlsx'));
    await t.turn('HTML');
    await t.context.close();
  });
});
