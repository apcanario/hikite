// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { near, many, openTool, same, sample } from '../../kit/pages.page.mjs';
import { PDFDocument } from '../../kit/pdf-lib/pdf-lib.esm.min.js';
import { unzip } from '../../kit/zip.ts';

const MIME = { JPEG: 'image/jpeg', PNG: 'image/png', WebP: 'image/webp' }, END = { JPEG: 'jpg', PNG: 'png', WebP: 'webp' };
const HEAD = { JPEG: /^\xff\xd8\xff/, PNG: /^\x89PNG/, WebP: /^RIFF....WEBP/s };
export default ({ test, expect, serve, room, longer }) => test.describe('converter/pdf-to-pictures', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'pdf-to-pictures', expect, ...more });
  const files = bytes => [...unzip(new Uint8Array(bytes))].map(([name, data]) => ({ name, bytes: Buffer.from(data) }));
  /** The size of a picture and the colour of some dots, x and y from 0 to 1. */
  const look = (t, bytes, type, dots) => t.page.evaluate(async ({ b, type, dots }) => {
    const p = await createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type })), c = new OffscreenCanvas(p.width, p.height).getContext('2d');
    c.drawImage(p, 0, 0);
    return { size: [p.width, p.height], dots: dots.map(([x, y]) => [...c.getImageData(Math.floor(x * (p.width - 1)), Math.floor(y * (p.height - 1)), 1, 1).data].slice(0, 3)) };
  }, { b: bytes.toString('base64'), type, dots });

  for (const to of Object.keys(MIME)) test(`PDF to ${to}: each page, of its own size and upright, in the order of the pages, and nothing leaves the device`, async ({ browser }) => {
    const t = await open(browser), n = t.asked.length;
    await t.give('pages.pdf'); await t.at('ready'); await t.goal(to);
    await expect(t.note).toContainText('All 3 pages become 3 pictures, in one ZIP.');
    await expect(t.note).toContainText('Lost: The words as text: they are a part of the picture. Links and fields.');
    await t.work();
    const { name, bytes } = await t.save(), all = files(bytes);
    expect(name).toBe(`pages-${END[to]}.zip`);
    expect(all.map(f => f.name)).toEqual([1, 2, 3].map(i => `pages-${i}.${END[to]}`));
    for (const [i, [size, dot, colour]] of [[[1654, 2339], [.2, .5], [235, 98, 85]], [[833, 556], [.2, .5], [42, 157, 143]], [[2339, 1654], [.5, .2], [69, 123, 157]]].entries()) {
      expect(all[i].bytes.subarray(0, 16).toString('latin1')).toMatch(HEAD[to]);
      const is = await look(t, all[i].bytes, MIME[to], [dot]);
      for (const k of [0, 1]) expect(Math.abs(is.size[k] - size[k])).toBeLessThanOrEqual(1);
      near(expect, is.dots[0], colour);
    }
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect(t.asked.some(u => /webp_enc/.test(u)), 'no engine that is not needed').toBe(false);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('ticked pages alone: one of them is a picture and no ZIP; a page that is turned here is turned there', async ({ browser }) => {
    const t = await open(browser);
    await t.give('pages.pdf'); await t.at('ready'); await t.goal('PNG');
    await t.tick(2).check(); await t.tool('right').click();
    await expect(t.main).toHaveText('Convert 1 page to PNG');
    await t.work();
    await expect(t.page.locator('.result .data')).toHaveText(/^PNG, 556 by 833, /);
    const { name, bytes } = await t.save();
    expect(name).toBe('pages-2.png');
    near(expect, (await look(t, bytes, MIME.PNG, [[.5, .1]])).dots[0], [42, 157, 143]);
    await t.close();
  });

  test('a browser that cannot write WebP gets libwebp with the first use', async ({ browser }) => {
    const t = await open(browser);
    await t.page.evaluate(() => { const own = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (ok, type, q) { own.call(this, ok, type === 'image/webp' ? 'image/png' : type, q); }; });
    await t.give('pages.pdf'); await t.at('ready'); await t.goal('WebP');
    expect(t.asked.some(u => /webp_enc/.test(u))).toBe(false);
    await t.work();
    const all = files((await t.save()).bytes);
    expect(all).toHaveLength(3);
    for (const f of all) expect(f.bytes.subarray(0, 16).toString('latin1')).toMatch(HEAD.WebP);
    expect(t.asked.some(u => /webp_enc.*wasm/.test(u))).toBe(true);
    await t.close();
  });

  test('a PDF with a guard can be read; one with a password, a broken one and another kind cannot, and it says so', async ({ browser }) => {
    const t = await open(browser), leaf = t.page.locator('#leaf');
    await t.give('locked.pdf'); await expect(leaf).toContainText('locked with a password'); await t.at('unread');
    await t.give({ name: 'cut.pdf', buffer: Buffer.from('%PDF-1.7\n1 0 obj') }); await expect(leaf).toContainText('This PDF is broken');
    await t.give({ name: 'photo.pdf', buffer: Buffer.from('\xff\xd8\xff\xe0', 'latin1') }); await expect(leaf).toContainText('Inside, this file is JPEG');
    await t.give('guarded.pdf'); await t.at('ready'); await expect(t.tiles).toHaveCount(2); await t.work();
    expect(files((await t.save()).bytes)).toHaveLength(2);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a hundred pages become a hundred pictures, and a very large page still fits', async ({ browser }) => {
    test.setTimeout(120_000);
    const t = await open(browser);
    await t.give({ name: 'long.pdf', buffer: await many(100, () => [200, 280]) }); await t.at('ready'); await t.work();
    const all = files((await t.save()).bytes);
    expect([all.length, all[0].name, all[99].name]).toEqual([100, 'long-001.jpg', 'long-100.jpg']);
    await t.give({ name: 'plan.pdf', buffer: await many(1, () => [3370, 4768]) }); await t.at('ready'); await t.work();
    const { size } = await look(t, (await t.save()).bytes, MIME.JPEG, []);
    expect(size[0] * size[1]).toBeLessThan(16_777_216); expect(size[0] * size[1]).toBeGreaterThan(16_000_000);
    await t.close();
  });

  const drop = (t, ...names) => t.page.evaluate(all => { const data = new DataTransfer(); for (const [name, b] of all) data.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], name)); document.querySelector('#sheets').parentElement.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data })); }, names.map(f => [f, sample('pdf-to-pictures', f).toString('base64')]));
  test('one PDF at a time: a second one is named, and a bad file does not throw away the pages that are there', async ({ browser }) => {
    const t = await open(browser);
    // the window gives one file; a drop can bring two
    await drop(t, 'pages.pdf', 'guarded.pdf');
    await t.at('ready');
    await expect(t.note).toContainText('Not opened: guarded.pdf. This tool takes one PDF at a time.');
    await t.tick(1).check(); await t.tool('delete').click();
    await t.give({ name: 'letter.txt', buffer: Buffer.from('Dear') });
    await expect(t.note).toContainText('Not opened: letter.txt. This is no PDF.');
    await t.at('ready'); await expect(t.tiles).toHaveCount(2);
    await drop(t, 'locked.pdf', 'pages.pdf'); await expect(t.note, 'the reason of the one that was read comes first').toContainText('Not opened: locked.pdf. This PDF is locked');
    await t.give('guarded.pdf'); await expect(t.note).toContainText('guarded.pdf'); await expect(t.note).not.toContainText('Not opened');
    await t.close();
  });

  test('a picture that is broken in the PDF is named: the new one has a hole there', async ({ browser }) => {
    const doc = await PDFDocument.create(), { context } = doc, node = [doc.addPage([200, 200]), doc.addPage([200, 200])][1].node, name = w => node.entries()[0][0].constructor.of(w);
    node.set(name('Resources'), context.obj({ XObject: { P: context.register(context.stream('no picture', { Type: 'XObject', Subtype: 'Image', Width: 50, Height: 50, ColorSpace: 'DeviceRGB', BitsPerComponent: 8, Filter: 'JPXDecode' })) } }));
    node.set(name('Contents'), context.register(context.stream('q 100 0 0 100 50 50 cm /P Do Q')));
    const t = await open(browser);
    await t.give({ name: 'scan.pdf', buffer: Buffer.from(await doc.save()) }); await t.at('ready'); await t.work();
    await expect(t.page.locator('.result .lost')).toContainText('A picture on page 2: it is broken in the PDF');
    await t.close();
  });

  test('an empty picture is found and not kept', async ({ browser }) => {
    const t = await open(browser);
    await t.page.evaluate(() => { const own = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (ok, type, q) { const c = Object.assign(document.createElement('canvas'), { width: this.width, height: this.height }), p = c.getContext('2d'); p.fillStyle = '#fff'; p.fillRect(0, 0, c.width, c.height); own.call(c, ok, type, q); }; });
    await t.give('pages.pdf'); await t.at('ready'); await t.main.click();
    await expect(t.page.getByText('A new picture was not right when it was opened again, so nothing is kept.')).toBeVisible();
    await expect(t.page.getByRole('button', { name: /^Save/ })).toHaveCount(0);
    await t.close();
  });

  test('the converter home turns PDF on and gives it the file', async ({ browser }) => {
    const t = await open(browser, { viewport: { width: 1440, height: 900 } });
    await t.page.evaluate(() => localStorage.setItem('hikite.closed', '{"free":true}'));
    await t.page.goto(`${site.origin}/converter.html`, { waitUntil: 'networkidle' });
    const [window] = await Promise.all([t.page.waitForEvent('filechooser'), t.page.getByRole('button', { name: /^PDF: choose a file. It can become JPEG, PNG, WebP/ }).click()]);
    await window.setFiles({ name: 'boat.pdf', mimeType: 'application/pdf', buffer: sample('pdf-to-pictures', 'pages.pdf') });
    await expect(t.page).toHaveURL(/\/pdf-to-pictures\//);
    await t.at('ready'); await expect(t.note).toContainText('boat.pdf');
    expect(await t.page.evaluate(() => JSON.parse(localStorage.getItem('hikite.last')).map(l => `${l.tool} ${l.name}`))).toEqual(['pdf-to-pictures boat.pdf']);
    await t.close();
  });

  same({ test, expect, room, longer }, 'pdf-to-pictures', () => site, { files: ['pages.pdf'], goal: 'WebP' });
});
