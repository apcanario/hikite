// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { readFileSync } from 'node:fs';
import { PDFDocument } from '../../kit/pdf-lib/pdf-lib.esm.min.js';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));
const svg = (inside, root = 'width="100" height="100"') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" ${root}>${inside}</svg>`);
const MIME = { PNG: 'image/png', JPEG: 'image/jpeg', WebP: 'image/webp' };

export default ({ test, expect, serve, room }) => test.describe('converter/svg', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  async function open(browser, more = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), asked = [], errors = [];
    page.on('filechooser', () => {});
    context.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${site.origin}/svg/`);
    await expect(page.locator('#main')).toBeVisible();
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 25_000 });
    return {
      page, asked, errors, at, leaf: page.locator('#leaf'), width: page.getByLabel('Width, in dots'),
      give: (name, buffer) => page.locator('#pick').setInputFiles({ name, buffer, mimeType: 'image/svg+xml' }),
      async turn(to) { await at('ready'); await page.getByRole('radio', { name: to }).click(); await page.getByRole('button', { name: `Convert to ${to}` }).click(); await at('result'); },
      async save() { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /^Save/ }).click()]); return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) }; },
      /** The size of a picture and the colour of some dots, x and y from 0 to 1. */
      look: (bytes, type, dots = []) => page.evaluate(async ({ b, type, dots }) => {
        const p = await createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type })), c = new OffscreenCanvas(p.width, p.height).getContext('2d');
        c.drawImage(p, 0, 0);
        return { size: [p.width, p.height], dots: dots.map(([x, y]) => [...c.getImageData(Math.floor(x * (p.width - 1)), Math.floor(y * (p.height - 1)), 1, 1).data]) };
      }, { b: bytes.toString('base64'), type, dots }),
      close: () => context.close(),
    };
  }
  const near = (a, b) => b.forEach((v, i) => expect(Math.abs(a[i] - v), `${a} is near ${b}`).toBeLessThanOrEqual(14));

  test('PNG, JPEG, WebP and PDF of one drawing, with its mask and filter, in the size that the person gives', async ({ browser }) => {
    const t = await open(browser);
    for (const to of Object.keys(MIME)) {
      await t.give(`${to}.svg`, sample('logo.svg'));
      await t.at('ready');
      await t.page.getByRole('radio', { name: to }).click();
      await t.width.fill('960');
      if (to === 'JPEG') await t.page.getByRole('radio', { name: 'Black' }).click();
      await t.turn(to);
      const { name, bytes } = await t.save(), is = await t.look(bytes, MIME[to], [[0, 0], [.313, .479], [.6, .9], [.81, .12]]);
      expect(name).toBe(`${to}.${to === 'JPEG' ? 'jpg' : to.toLowerCase()}`);
      expect(is.size, 'drawn at the size of the new file').toEqual([960, 720]);
      near(is.dots[1], [235, 98, 85, 255]);
      near(is.dots[2], [24, 40, 51, 255]);
      if (to === 'JPEG') { near(is.dots[0], [0, 0, 0, 255]); near(is.dots[3], [0, 0, 0, 255]); }
      else expect([is.dots[0][3], is.dots[3][3]], 'the ground and the part under the mask stay clear').toEqual([0, 0]);
    }
    await t.give('logo.svg', sample('logo.svg'));
    await t.turn('PDF');
    const { name, bytes } = await t.save(), pdf = await PDFDocument.load(bytes);
    expect(name).toBe('logo.pdf');
    expect(pdf.getPageCount()).toBe(1);
    expect(bytes.toString('latin1')).toMatch(/\/Width 1280\b/);
    expect(t.asked.filter(u => !u.startsWith(site.origin) && !u.startsWith('blob:') && !u.startsWith('data:'))).toEqual([]);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a file that is a program: nothing in it is run, no address in it is asked for, and what is lost is said', async ({ browser }) => {
    const t = await open(browser);
    await t.give('hostile.svg', sample('hostile.svg'));
    await t.at('ready');
    for (const words of ['Scripts and what a press does', 'from other addresses', 'a web page inside', 'the picture stands still', 'Links', 'No Such Font 123', 'No font on this device has these letters']) await expect(t.leaf).toContainText(words);
    await t.turn('PNG');
    const { bytes } = await t.save(), is = await t.look(bytes, 'image/png', [[.25, .75]]);
    near(is.dots[0], [235, 98, 85, 255]);
    expect(t.asked.filter(u => /outside\.invalid|marked-by|other\.svg/.test(u))).toEqual([]);
    expect(await t.page.evaluate(() => window.ran ?? null)).toBeNull();
    expect(await t.page.title()).not.toBe('ran');
    await expect(t.page.locator('#content script, #content foreignObject, #content image'), 'never live markup').toHaveCount(0);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('no size, only a viewBox, millimetres, and a size that no browser draws: each is said and drawn whole', async ({ browser }) => {
    const t = await open(browser);
    for (const [file, wide, high, words] of [['no-size.svg', 200, 100, 'The file says no size.'], ['viewbox.svg', 24, 24, 'Its viewBox says 24 by 24'], ['drawing-mm.svg', 189, 95, 'millimetres'], ['huge.svg', 4096, 2048, 'hikite draws at most']]) {
      await t.give(file, sample(file));
      await t.at('ready');
      await expect(t.leaf).toContainText(words);
      await expect(t.width).toHaveValue(String(wide));
      await t.turn('PNG');
      expect((await t.look((await t.save()).bytes, 'image/png')).size, file).toEqual([wide, high]);
    }
    await t.close();
  });

  test('broken, empty, not an SVG, too large, and a small file that grows: a clear sentence', async ({ browser }) => {
    const t = await open(browser);
    for (const [file, bytes, words] of [['broken.svg', sample('broken.svg'), 'This SVG is broken'], ['empty.svg', Buffer.alloc(0), 'This file is empty'], ['words.svg', Buffer.from('hello'), 'This is not an SVG'],
      ['large.svg', Buffer.alloc(15_000_001, 32), 'larger than 15 MB'], ['many.svg', svg('<g/>'.repeat(50_001)), 'too many parts'], ['nested-use.svg', sample('nested-use.svg'), 'too many parts'],
      ['grows.svg', sample('grows.svg'), 'grow without end'], ['nothing.svg', svg(''), 'Nothing in this file can be seen']]) {
      await t.give(file, bytes);
      await t.at('unread');
      await expect(t.leaf, file).toContainText(words);
    }
    await t.give('good.svg', svg('<rect width="100" height="100"/>'));
    await t.at('ready');
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('copies that a style or a parent gives are counted; WebP, a drawing inside, fonts, movement and limits are said', async ({ browser }) => {
    const t = await open(browser);
    const tenth = (i, what) => Array.from({ length: 10 }, () => what(i)).join('');
    const masks = `<style>${Array.from({ length: 7 }, (_, i) => `.c${i}{mask:url(#m${i})}`).join('')}</style>${Array.from({ length: 7 }, (_, i) => `<mask id="m${i}">${tenth(i, n => `<rect width="100" height="100" fill="#fff"${n ? ` class="c${n - 1}"` : ''}/>`)}</mask>`).join('')}<rect width="100" height="100" class="c6"/>`;
    const patterns = `${Array.from({ length: 9 }, (_, i) => `<pattern id="p${i}" width="10" height="10" patternUnits="userSpaceOnUse">${tenth(i, n => `<g fill="${n ? `url(#p${n - 1})` : 'red'}"><rect width="10" height="10"/></g>`)}</pattern>`).join('')}<rect width="100" height="100" fill="url(#p8)"/>`;
    const markers = `<marker id="a">${'<circle r="1"/>'.repeat(300)}</marker><g marker-mid="url(#a)"><path d="M0 0${' L1 1'.repeat(3000)}"/></g>`;
    for (const [name, inside] of [['masks.svg', masks], ['patterns.svg', patterns], ['markers.svg', markers]]) {
      await t.give(name, svg(inside));
      await t.at('unread');
      await expect(t.leaf, name).toContainText('too many parts');
    }
    await t.give('many-things.svg', svg('<style>@keyframes in { to { opacity: 1 } } rect { opacity: 0; animation: in 9s forwards } text { font: 20px "Nope Sans" }</style><rect width="100" height="100" fill="#f00"/><image href="data:image/svg+xml;base64,PHN2Zy8+" width="9" height="9"/><text y="20">a</text>'));
    await t.at('ready');
    for (const words of ['Movement: the picture stands still', 'A drawing inside the drawing', 'The font Nope Sans']) await expect(t.leaf).toContainText(words);
    await expect(t.leaf).not.toContainText('from other addresses');
    await t.page.getByRole('radio', { name: 'WebP' }).click();
    await expect(t.leaf).toContainText('A little detail');
    await t.width.fill('90000');
    await expect(t.leaf).toContainText('hikite draws at most');
    await t.turn('PNG');
    near((await t.look((await t.save()).bytes, 'image/png', [[.5, .8]])).dots[0], [255, 0, 0, 255]);
    await t.give('list.svg', svg('<text y="20" font-family="monospace, Nope">a</text><g font-family="Nope Two"/><rect width="9" height="9"/>'));
    await t.at('ready');
    await t.give('long.svg', svg('<rect width="30000" height="300"/>', 'width="30000" height="300"'));
    await t.at('ready');
    await t.page.getByRole('radio', { name: 'PDF' }).click();
    await expect(t.leaf).toContainText('14,400 by 144 points');
    await t.close();
  });

  test('with no network after the first use', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), page = await context.newPage();
    await page.goto(`${site.origin}/svg/`);
    const use = async () => {
      await page.locator('#pick').setInputFiles({ name: 'logo.svg', buffer: sample('logo.svg'), mimeType: 'image/svg+xml' });
      await page.getByRole('radio', { name: 'PDF' }).click();
      await page.getByRole('button', { name: 'Convert to PDF' }).click();
      await expect(page.locator('main')).toHaveAttribute('data-now', 'result', { timeout: 25_000 });
    };
    await page.evaluate(() => navigator.serviceWorker.ready);
    await use();
    await page.waitForLoadState('networkidle');
    await context.setOffline(true);
    await page.reload();
    await use();
    await context.close();
  });
});
