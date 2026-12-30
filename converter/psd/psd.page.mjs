// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { readFileSync } from 'node:fs';
import { unzip } from '../../kit/zip.ts';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));
export default ({ test, expect, serve, room }) => test.describe('converter/psd', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  async function open(browser, viewport = { width: 390, height: 844 }) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' }), page = await context.newPage(), errors = [], asked = [];
    await context.addInitScript(() => localStorage.setItem('hikite.closed', '{"free":true}'));
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => errors.push(`a dialog: ${d.message()}`));
    context.on('request', r => asked.push(r.url()));
    await page.goto(`${site.origin}/psd/`, { waitUntil: 'networkidle' });
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now);
    const give = async (name, buffer = sample(name)) => {
      const [window] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#main:not([value="convert"]), #more:not([data-off])').last().click()]);
      await window.setFiles({ name, mimeType: '', buffer });
    };
    const save = async () => {
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /^Save/ }).click()]);
      return { name: download.suggestedFilename(), bytes: readFileSync(await download.path()) };
    };
    return { context, page, errors, asked, at, give, save, main: page.locator('#main'), leaf: page.locator('#leaf'), close: () => context.close() };
  }

  test('the picture at full size, then each layer as PNG; names are words only; all with no network after the first use', async ({ browser }) => {
    const t = await open(browser);
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    expect(t.asked.some(u => /\/psd-[\w-]+\.js$/.test(u)), 'the engine does not come with the page').toBe(false);
    await t.give('layers.psd'); await t.at('ready');
    await expect(t.leaf).toContainText('The layers: they become one picture');
    await t.main.click(); await t.at('result');
    const picture = await t.save();
    expect(picture.name).toBe('layers.png');
    expect([picture.bytes.readUInt32BE(16), picture.bytes.readUInt32BE(20)]).toEqual([64, 48]);

    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('layers.psd'); await t.at('ready');
    await t.page.getByRole('radio', { name: 'Layers' }).click();
    await expect(t.leaf).toContainText('A ZIP with 6 PNGs');
    await expect(t.leaf.locator('.layers li')).toContainText(['not seen', 'signs - ../..\\up/and out', 'signs - <script>alert(1)</script>']);
    await expect(t.leaf.locator('script')).toHaveCount(0);
    await t.main.click(); await t.at('result');
    const zip = await t.save(), files = [...unzip(new Uint8Array(zip.bytes))];
    expect(zip.name).toBe('layers-layers.zip');
    expect(files.map(f => f[0])).toEqual(['01 not seen (hidden).png', '02 signs - . . up and out.png', '03 signs - script alert(1) script.png', '04 twin #1.png', '05 twin.png', '06 ground.png']);
    for (const [, data] of files) expect(Buffer.from(data).toString('latin1', 1, 4)).toBe('PNG');
    for (const url of t.asked) expect(url).toMatch(new RegExp(`^(blob:|data:)?(${site.origin}/|image/)`));
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('CMYK and 16 bits say what changes; a broken file, an empty one and a huge one say why', async ({ browser }) => {
    const t = await open(browser);
    await t.give('cmyk.psd'); await t.at('ready'); await expect(t.leaf).toContainText('The colours of print');
    await t.give('deep.psd'); await expect(t.leaf).toContainText('16 bits become 8'); await t.main.click(); await t.at('result');
    await t.page.getByRole('button', { name: 'Another file' }).click();
    const huge = Buffer.from(sample('layers.psd')); huge.writeUInt32BE(30000, 14); huge.writeUInt32BE(30000, 18);
    for (const [name, buffer, words] of [['cut.psd', sample('layers.psd').subarray(0, 300), 'This PSD is broken'], ['empty.psd', Buffer.alloc(0), 'This file is empty'], ['huge.psd', huge, 'too large for a browser: 30,000 by 30,000']]) {
      await t.page.locator('#pick').setInputFiles({ name, mimeType: '', buffer });
      await expect(t.leaf).toContainText(words);
      await t.at('unread');
    }
    expect(await room(t.page)).toEqual([]);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('the converter home turns PSD on and gives it the file', async ({ browser }) => {
    const t = await open(browser, { width: 1440, height: 900 });
    await t.page.goto(`${site.origin}/converter.html`, { waitUntil: 'networkidle' });
    const [window] = await Promise.all([t.page.waitForEvent('filechooser'), t.page.getByRole('button', { name: /^PSD: choose a file/ }).click()]);
    await window.setFiles({ name: 'boat.psd', mimeType: '', buffer: sample('layers.psd') });
    await expect(t.page).toHaveURL(/\/psd\//);
    await t.at('ready');
    await expect(t.page.locator('#name')).toHaveText('boat.psd');
    await t.close();
  });
});
