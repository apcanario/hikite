// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));
const MIME = { JPEG: 'image/jpeg', PNG: 'image/png', WebP: 'image/webp', TIFF: 'image/tiff', BMP: 'image/bmp', PDF: 'application/pdf' }, END = { JPEG: 'jpg', PNG: 'png', WebP: 'webp', TIFF: 'tiff', BMP: 'bmp', PDF: 'pdf' };
const STARTS = { JPEG: /^\xff\xd8\xff/, PNG: /^\x89PNG/, WebP: /^RIFF....WEBP/s, TIFF: /^II\*\0/, BMP: /^BM/, PDF: /^%PDF-1\.4/ };
/** A TIFF or a PDF as a picture that a browser opens, read by the test itself and not by the code of the tool. */
function shown(bytes, type) {
  if (type === MIME.PDF) {
    const words = bytes.toString('latin1'), table = +/startxref\n(\d+)\n%%EOF\n$/.exec(words)[1], from = +words.slice(table).split('\n')[7].slice(0, 10), head = /^5 0 obj[^]*?\/Length (\d+) >>\nstream\n/.exec(words.slice(from));
    if (!/\/Kids \[3 0 R\] \/Count 1/.test(words)) throw new Error('one page');
    return { bytes: bytes.subarray(from + head[0].length, from + head[0].length + +head[1]), type: MIME.JPEG };
  }
  if (type !== MIME.TIFF) return { bytes, type };
  const at = bytes.readUInt32LE(4), tag = id => { for (let e = at + 2; ; e += 12) if (bytes.readUInt16LE(e) === id) { const n = bytes.readUInt32LE(e + 4), long = bytes.readUInt16LE(e + 2) === 4, from = n * (long ? 4 : 2) > 4 ? bytes.readUInt32LE(e + 8) : e + 8; return Array.from({ length: n }, (_, i) => long ? bytes.readUInt32LE(from + i * 4) : bytes.readUInt16LE(from + i * 2)); } };
  const [width] = tag(256), [height] = tag(257), [n] = tag(277), sizes = tag(279), dots = Buffer.concat(tag(273).map((from, i) => inflateSync(bytes.subarray(from, from + sizes[i]))));
  for (let y = 0; y < height; y++) for (let i = n; i < width * n; i++) dots[y * width * n + i] += dots[y * width * n + i - n];
  const rows = Buffer.concat(Array.from({ length: height }, (_, y) => Buffer.concat([Buffer.alloc(1), dots.subarray(y * width * n, (y + 1) * width * n)])));
  return { bytes: png(width, height, 8, n === 4 ? 6 : 2, rows), type: MIME.PNG };
}
const piece = (name, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length); b.write(name, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
function png(width, height, bits, colour, rows) {
  const head = Buffer.alloc(13); head.writeUInt32BE(width); head.writeUInt32BE(height, 4); head[8] = bits; head[9] = colour;
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), piece('IHDR', head), piece('IDAT', deflateSync(rows, { level: 1 })), piece('IEND', Buffer.alloc(0))]);
}
/** A browser that gives a PNG when one asks for a WebP. */
const NO_WEBP = `{ const own = OffscreenCanvas.prototype.convertToBlob; OffscreenCanvas.prototype.convertToBlob = function (o) { return own.call(this, o.type === 'image/webp' ? { type: 'image/png' } : o); }; }\n`;
/** A real PNG of one bit for each dot, black at the left and white at the right: small as a file, however large the picture is. */
function wide(width, height, white = .5) {
  const row = Buffer.alloc(1 + Math.ceil(width / 8)); row.fill(255, Math.max(1, Math.floor(row.length * white)));
  return png(width, height, 1, 0, Buffer.concat(Array(height).fill(row)));
}

export default ({ test, expect, serve, room, longer, shorter, visit }) => test.describe('converter/pictures', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  /** A page with the tool. `worker`: code that runs in the worker before its own, to play another browser. */
  async function open(browser, { worker = '', ...more } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), asked = [], errors = [];
    page.on('filechooser', () => {}); // the browser tells of a window from now on: a listener that comes with the press can come too late
    page.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message));
    if (worker) await context.route('**/work-*.js', async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: worker + await r.text() }); });
    await page.goto(`${site.origin}/pictures/`);
    await expect(page.locator('#main')).toBeVisible();
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 25_000 });
    return {
      page, asked, errors, at, main: page.locator('#main'), leaf: page.locator('#leaf'),
      give: (name, buffer, mimeType = '') => page.locator('#pick').setInputFiles({ name, buffer, mimeType }),
      async turn(to) { await at('ready'); await page.getByRole('radio', { name: to }).click(); await page.getByRole('button', { name: `Convert to ${to}` }).click(); await at('result'); },
      async save() { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /^Save/ }).click()]); return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) }; },
      /** Opens the bytes in the page: how large, and the colour of some dots (0 to 1 from the left and the top). */
      look: (bytes, type, dots = []) => page.evaluate(async ({ b, type, dots }) => {
        const p = await createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type })), c = new OffscreenCanvas(p.width, p.height).getContext('2d');
        c.drawImage(p, 0, 0);
        return { size: [p.width, p.height], dots: dots.map(([x, y]) => [...c.getImageData(Math.floor(x * (p.width - 1)), Math.floor(y * (p.height - 1)), 1, 1).data]) };
      }, { b: shown(bytes, type).bytes.toString('base64'), type: shown(bytes, type).type, dots }),
      close: () => context.close(),
    };
  }
  const near = (a, b, by = 12) => { for (const [i, v] of b.entries()) expect(Math.abs(a[i] - v), `${a} is near ${b}`).toBeLessThanOrEqual(by); };

  // the colours of the sun, the hill and the sea, for what this browser does not open itself
  const SUN = [235, 98, 85, 255], HILL = [24, 40, 51, 255], TURNED = [[[.3, .48], SUN], [[.69, .6], HILL]];
  for (const [file, from, size, dots] of [['photo.jpg', 'JPEG', [360, 480], [[[.5, 0]], [[.5, 1]]]], ['see-through.png', 'PNG', [320, 240], [[[0, 0]], [[.3, .48]]]], ['picture.webp', 'WebP', [320, 240], [[[.5, 0]], [[.3, .48]]]],
    ['tiles.heic', 'HEIC', [900, 1200], TURNED], ['lzw.tif', 'TIFF', [160, 120], TURNED], ['picture.bmp', 'BMP', [160, 120], TURNED]])
    for (const to of Object.keys(MIME).filter(k => k !== from)) test(`${from} to ${to}: saved, of the right type and size, the same picture, and nothing leaves the device`, async ({ browser }) => {
      const t = await open(browser), before = sample(file), n = t.asked.length, places = dots.map(d => d[0]), known = dots.some(d => d[1]);
      await t.give(file, before, known ? '' : MIME[from]);
      await t.turn(to);
      await expect(t.page.locator('.result .said')).toBeVisible();
      await expect(t.page.locator('.result .said')).toContainText('Opened and checked. The original is not changed.');
      await expect(t.page.getByRole('slider'), 'the door lies over both, also for a type that no browser draws').toBeVisible();
      const { name, bytes } = await t.save(), was = known ? { size, dots: dots.map(d => d[1]) } : await t.look(before, MIME[from], places), is = await t.look(bytes, MIME[to], places);
      expect(name).toBe(file.replace(/\w+$/, END[to]));
      expect(bytes.subarray(0, 16).toString('latin1')).toMatch(STARTS[to]);
      expect(was.size, 'the browser turns it upright').toEqual(size);
      expect(is.size).toEqual(size);
      for (const [i, dot] of was.dots.entries()) if (dot[3]) near(is.dots[i], dot);
      expect(bytes.toString('latin1'), 'the place is not in the new file').not.toMatch(/Exif|GPS|hikite/);
      for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
      expect(t.asked.some(u => /\.wasm$|webp_enc/.test(u)), 'no engine that is not needed').toBe(false);
      expect(t.asked.some(u => /libheif-[^/]*\.js$/.test(u)), 'libheif for a HEIC alone').toBe(from === 'HEIC');
      expect(t.errors).toEqual([]);
      await t.close();
    });

  test('a HEIC and a TIFF with see-through parts: white in a JPEG, a BMP and a PDF, kept in a PNG and a TIFF', async ({ browser }) => {
    const t = await open(browser);
    for (const file of ['see-through.heic', 'deep.tif']) for (const to of ['JPEG', 'BMP', 'PDF', 'PNG', 'TIFF']) {
      if (file.endsWith('tif') && to === 'TIFF') continue;
      await t.give(file, sample(file));
      await t.at('ready');
      await t.page.getByRole('radio', { name: to }).click();
      await expect(t.leaf.getByText('See-through parts: they turn white')).toHaveCount(['PNG', 'TIFF'].includes(to) ? 0 : 1);
      await t.turn(to);
      const { dots } = await t.look((await t.save()).bytes, MIME[to], [[0, 0], [.3, .48]]);
      if (['PNG', 'TIFF'].includes(to)) expect(dots[0][3], `${file} ${to}`).toBe(0); else near(dots[0], [255, 255, 255, 255], 3);
      near(dots[1], SUN);
    }
    await t.close();
  });

  test('a TIFF with a JPEG inside, one of many pages, and one that is packed as a fax', async ({ browser }) => {
    const t = await open(browser);
    await t.give('jpeg.tif', sample('jpeg.tif'));
    await t.turn('PNG');
    near((await t.look((await t.save()).bytes, MIME.PNG, [[.3, .48]])).dots[0], SUN);
    await t.give('pages.tif', sample('pages.tif'));
    await t.at('ready');
    await expect(t.leaf.getByText('The other 2 pictures in the file: only the first one stays')).toBeVisible();
    await t.give('fax.tif', sample('fax.tif'));
    await t.at('unread');
    await expect(t.leaf).toContainText('This is a TIFF that is packed as a fax, and hikite does not read that yet.');
    await t.close();
  });

  test('the strong colours of a phone are turned into those of the web, and not made weaker', async ({ browser }) => {
    const t = await open(browser);
    await t.give('strong.heic', sample('strong.heic'));
    await t.at('ready');
    await expect(t.leaf.getByText('The strongest colours: they get a little weaker')).toBeVisible();
    await t.turn('PNG');
    // 235, 98, 85 of Display P3 is 254, 87, 76 of sRGB
    near((await t.look((await t.save()).bytes, MIME.PNG, [[.5, .5]])).dots[0], [254, 87, 76, 255], 6);
    await t.close();
  });

  test('a HEIC that is broken, very large, or comes when libheif does not load: it says so and does not hang', async ({ browser }) => {
    const t = await open(browser), good = sample('tiles.heic'), large = Buffer.from(good), size = large.indexOf(Buffer.from([0, 0, 4, 176, 0, 0, 3, 132]));
    expect(size, 'the size of the picture: 1,200 by 900').toBeGreaterThan(0);
    large.writeUInt32BE(30_000, size); large.writeUInt32BE(30_000, size + 4);
    for (const [name, bytes, says] of [['cut.heic', good.subarray(0, good.length >> 1), /This HEIC is broken, or a part of it is missing/], ['head.heic', good.subarray(0, 300), /This HEIC is broken/], ['large.heic', large, /too large for a browser: 30,000 by 30,000 dots/]]) {
      await t.give(name, bytes);
      await expect(t.leaf, name).toContainText(says);
      await t.at('unread');
    }
    await t.close();
    const no = await open(browser);
    await no.page.context().route('**/libheif-*.js', r => r.abort());
    await no.give('tiles.heic', good);
    await no.at('unread');
    await expect(no.leaf).toContainText('The part that opens a HEIC did not load. Go online one time and try again');
    await no.page.context().unroute('**/libheif-*.js');
    await no.give('tiles.heic', good);
    await no.turn('JPEG');
    await no.close();
  });

  test('a file that takes long to read does not stop the page: the next one comes in at once', async ({ browser }) => {
    // the first file keeps the worker busy with no end, as a crafted one could
    const t = await open(browser, { worker: `{ const own = Blob.prototype.arrayBuffer; Blob.prototype.arrayBuffer = function () { if (this.size === 777) for (;;); return own.call(this); }; }\n` });
    await t.give('long.heic', Buffer.concat([Buffer.from('\0\0\0\x18ftypheic\0\0\0\0mif1', 'latin1'), Buffer.alloc(757)]));
    await t.at('reading');
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    await expect(t.page.locator('#name')).toHaveText('photo.jpg');
    await t.close();
  });

  test('a good file is not called broken when the browser cannot read it, or when a part of hikite does not load', async ({ browser }) => {
    const t = await open(browser, { worker: "Blob.prototype.arrayBuffer = () => Promise.reject(new DOMException('gone', 'NotReadableError'));\n" });
    await t.give('photo.jpg', sample('photo.jpg'));
    await expect(t.leaf).toContainText('The browser could not read this file. Try it again');
    await t.close();
    const no = await open(browser);
    await no.page.context().route('**/work-*.js', r => r.abort());
    await no.give('photo.jpg', sample('photo.jpg'));
    await expect(no.leaf).toContainText('A part of hikite did not load.');
    await no.page.context().unroute('**/work-*.js');
    await no.give('photo.jpg', sample('photo.jpg'));
    await no.turn('PNG');
    await no.close();
  });

  test('when libwebp does not load it says so, and not that there is no room', async ({ browser }) => {
    for (const what of ['**/webp_enc-*.js', '**/webp_enc-*.wasm']) {
      const t = await open(browser, { worker: NO_WEBP });
      await t.page.context().route(what, r => r.abort());
      await t.give('see-through.png', sample('see-through.png'));
      await t.at('ready');
      await t.page.getByRole('radio', { name: 'WebP' }).click();
      await t.main.click();
      await expect(t.page.getByText('The part that writes a WebP did not load. Go online one time and try again')).toBeVisible();
      await t.at('ready');
      await t.close();
    }
  });

  test('a person who came straight to the tool has its search and its recent files with no network; and when the list does not load, that is said', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' }), ask = t.page.getByRole('combobox', { name: 'What do you need?' });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    // a tool that came later: this shell is the same one, and its list is the new one
    await t.page.context().route('**/tools.json', async r => { const all = await (await r.fetch()).json(); await r.fulfill({ json: [...all, { part: 'converter', id: 'later-one', name: 'Something new', does: '', words: ['brandnew'], address: 'later-one/' }] }); });
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.page.context().unroute('**/tools.json');
    await t.page.context().setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await ask.fill('brandnew');
    await expect(t.page.getByRole('option').first()).toHaveText('Something new');
    await ask.fill('heic to jpeg');
    await expect(t.page.getByRole('option').first()).toHaveText('HEIC to JPEG');
    await expect(t.page.getByRole('option').first()).not.toHaveAttribute('aria-disabled', 'true');
    await t.page.keyboard.press('Escape');
    await t.page.getByRole('button', { name: 'Menu' }).click();
    await expect(t.page.locator('#last a')).toHaveText(['photo.jpg']);
    await t.close();
    const no = await browser.newPage({ serviceWorkers: 'block' });
    await no.route('**/tools.json', r => r.abort());
    await no.goto(`${site.origin}/pictures/`, { waitUntil: 'networkidle' });
    await no.getByRole('combobox', { name: 'What do you need?' }).fill('heic');
    await expect(no.getByText('The list of tools did not load. Try it again.')).toBeVisible();
    await expect(no.getByRole('option')).toHaveCount(0);
    await no.close();
  });

  test('a HEIC opens with no network from the second time on', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' }), page = await context.newPage(), asked = [];
    context.on('request', r => asked.push(r.url()));
    await page.goto(`${site.origin}/pictures/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    expect(asked.filter(u => /libheif/.test(u)), 'a first visit').toEqual([]);
    const give = () => page.locator('#pick').setInputFiles({ name: 'a.heic', mimeType: '', buffer: sample('tiles.heic') }), ready = () => expect(page.locator('main')).toHaveAttribute('data-now', 'ready', { timeout: 15_000 });
    await give(); await ready();
    await expect.poll(() => page.evaluate(async () => { const store = await caches.open((await caches.keys())[0]); return (await store.keys()).filter(r => /libheif-[^/]*\.js$/.test(r.url)).length; })).toBe(1);
    await context.setOffline(true);
    await page.reload({ waitUntil: 'networkidle' });
    await give(); await ready();
    await context.close();
  });

  test('see-through parts: said before, white in a JPEG, kept in a WebP', async ({ browser }) => {
    const t = await open(browser), says = t.leaf.getByText('See-through parts: they turn white');
    await t.give('see-through.png', sample('see-through.png'));
    await t.at('ready');
    await t.page.getByRole('radio', { name: 'WebP' }).click();
    await expect(says).toHaveCount(0);
    await t.page.getByRole('radio', { name: 'JPEG' }).click();
    await expect(says).toBeVisible();
    await t.turn('JPEG');
    near((await t.look((await t.save()).bytes, MIME.JPEG, [[0, 0]])).dots[0], [255, 255, 255, 255], 3);
    await t.give('see-through.png', sample('see-through.png'));
    await t.turn('WebP');
    expect((await t.look((await t.save()).bytes, MIME.WebP, [[0, 0]])).dots[0][3]).toBe(0);
    await t.close();
  });

  test('date, place, camera and the mark that turns it: said before', async ({ browser }) => {
    const t = await open(browser);
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    await expect(t.leaf.getByRole('listitem')).toHaveText(['The date, place and camera in the file', 'The mark that turns it: the picture stays as you see it here']);
    await t.close();
  });

  for (const [file, to] of [['moves.png', 'WebP'], ['moves.webp', 'PNG']]) test(`${file}: it says that the movement is lost, and keeps the first picture`, async ({ browser }) => {
    const t = await open(browser);
    await t.give(file, sample(file));
    await t.at('ready');
    await expect(t.leaf.getByText('The movement: only the first picture stays')).toBeVisible();
    await t.turn(to);
    const { bytes } = await t.save(), { size, dots } = await t.look(bytes, MIME[to], [[.3, .48]]);
    expect(size).toEqual([160, 120]);
    near(dots[0], [235, 98, 85], 24); // the sun of the first picture; it moves away in the next ones
    expect(bytes.toString('latin1')).not.toMatch(/acTL|ANIM/);
    await t.close();
  });

  test('a name that lies: the bytes say what it is, and the new file does not take the name of the original', async ({ browser }) => {
    const t = await open(browser);
    await t.give('holiday.jpg', sample('see-through.png'), 'image/jpeg');
    await t.at('ready');
    await expect(t.page.getByRole('radio')).toHaveText(['JPEG', 'WebP', 'TIFF', 'BMP', 'PDF']);
    await t.turn('JPEG');
    expect((await t.save()).name).toBe('holiday-new.jpg');
    await t.close();
  });

  test('a file that does not go: what it is, a way on, and the next file works', async ({ browser }) => {
    const t = await open(browser), cut = sample('photo.jpg'), png = sample('see-through.png');
    for (const [name, bytes, says] of [
      ['cut.jpg', cut.subarray(0, cut.length >> 1), /This JPEG is broken, or a part of it is missing/], ['head.png', png.subarray(0, 20), /This PNG is broken/], ['bad.png', Buffer.concat([png.subarray(0, 60), Buffer.alloc(3000, 7)]), /This PNG is broken/],
      ['letter.png', Buffer.from('Dear Mr Almeida'), /no picture that hikite knows/], ['nothing.webp', Buffer.alloc(0), /This file is empty/], ['photo.jpg', Buffer.from('GIF89a'), /Inside, this file is GIF. This tool reads HEIC, JPEG, PNG, WebP, TIFF and BMP/],
    ]) {
      await t.give(name, bytes);
      await expect(t.leaf, name).toContainText(says);
      await t.at('unread');
      await expect(t.main).toHaveText('Choose another');
    }
    await t.give('picture.webp', sample('picture.webp'));
    await t.turn('PNG');
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a very large picture: 108 million dots go, 900 million are refused before they are opened, and WebP says its limit', { tag: '@alone' }, async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser);
    await t.give('huge.png', wide(30_000, 30_000));
    await expect(t.leaf).toContainText('30,000 by 30,000 dots');
    await t.at('unread');
    await t.give('long.png', wide(20_000, 100));
    await t.at('ready');
    await t.page.getByRole('radio', { name: 'WebP' }).click();
    await expect(t.leaf).toContainText('WebP holds 16,383 dots on a side. This picture has 20,000.');
    await expect(t.main).toBeDisabled();
    await t.give('large.png', wide(12_000, 9_000));
    await expect(t.page.locator('#name')).toHaveText('large.png');
    await expect(t.leaf).not.toContainText('16,383');
    await t.turn('JPEG');
    await expect(t.page.locator('.result .data')).toBeVisible();
    await expect(t.page.locator('.result .data')).toContainText('JPEG, 12,000 by 9,000');
    await t.close();
  });

  test('a browser that cannot write WebP gets the engine with the first use, and the result is a WebP', async ({ browser }) => {
    const t = await open(browser, { worker: NO_WEBP });
    await t.give('see-through.png', sample('see-through.png'));
    await t.at('ready');
    expect(t.asked.some(u => u.endsWith('.wasm'))).toBe(false);
    await t.turn('WebP');
    expect(t.asked.some(u => u.endsWith('.wasm'))).toBe(true);
    const { size, dots } = await t.look((await t.save()).bytes, MIME.WebP, [[0, 0], [.3, .48]]);
    expect(size).toEqual([320, 240]);
    expect(dots[0][3]).toBe(0);
    near(dots[1], [235, 98, 85, 255]);
    await t.close();
  });

  for (const [what, body] of [['empty', `own.call(new OffscreenCanvas(this.width, this.height), o)`], ['too small', `own.call(new OffscreenCanvas(9, 9), o)`], ['of another type', `own.call(this, { type: 'image/png' })`]])
    test(`a result that is ${what} is found and not kept`, async ({ browser }) => {
      const t = await open(browser, { worker: `{ const own = OffscreenCanvas.prototype.convertToBlob; OffscreenCanvas.prototype.convertToBlob = function (o) { this.getContext('2d') ?? 0; const blank = c => (c.getContext('2d'), c); return ${body.replace('new OffscreenCanvas', 'blank(new OffscreenCanvas').replace('), o)', ')), o)')}; }; }\n` });
      await t.give('picture.webp', sample('picture.webp'));
      await t.at('ready');
      await t.page.getByRole('radio', { name: 'JPEG' }).click();
      await t.main.click();
      await expect(t.page.getByText('The new file was not right when it was opened again, so it is not kept.')).toBeVisible();
      await t.at('ready');
      await expect(t.page.getByRole('button', { name: /^Save/ })).toHaveCount(0);
      await t.close();
    });

  test('Stop ends the work and the file is still there; while it works nothing is filled', async ({ browser }) => {
    const t = await open(browser, { worker: 'OffscreenCanvas.prototype.convertToBlob = () => new Promise(() => {});\n' });
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    await t.main.click();
    await t.at('working');
    await expect(t.main).toBeHidden();
    await expect(t.page.getByText('Making PNG. Then it is opened once, to check it. The JPEG stays as it is.')).toBeVisible();
    await expect(t.page.locator('#way [data-el="value"]')).toHaveText('50%');
    await t.page.getByRole('button', { name: 'Stop' }).click();
    await t.at('ready');
    await expect(t.page.getByText('Stopped. The original is not changed.')).toBeVisible();
    await expect(t.main).toHaveText('Convert to PNG');
    await t.close();
  });

  test('a format opens the window with its kind alone, the large button with all six, and a drop goes anywhere on the stage', async ({ browser }) => {
    const t = await open(browser);
    const accepts = async button => { const [c] = await Promise.all([t.page.waitForEvent('filechooser'), button.click()]); return c.element().getAttribute('accept'); };
    expect(await accepts(t.page.getByRole('button', { name: /^PNG/ }))).toBe('image/png');
    expect(await accepts(t.main)).toBe('image/heic,image/heif,.heic,.heif,image/jpeg,image/png,image/webp,image/tiff,.tif,.tiff,image/bmp,.bmp');
    expect(await accepts(t.page.getByRole('button', { name: /^HEIC/ }))).toBe('image/heic,image/heif,.heic,.heif');
    await t.page.evaluate(b => { const data = new DataTransfer(); data.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], 'dropped.webp')); const on = document.querySelector('.formats button'); for (const type of ['dragenter', 'dragover', 'drop']) on.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data })); }, sample('picture.webp').toString('base64'));
    await t.at('ready');
    await expect(t.page.locator('#name')).toHaveText('dropped.webp');
    const again = t.page.waitForEvent('filechooser');
    await t.page.mouse.click(60, 300); // the picture itself is a place for the next file
    expect(await (await again).element().getAttribute('id')).toBe('pick');
    await t.close();
  });

  test('while a new file is read nothing can be done with the old one, and Stop does not bring it back', { tag: '@alone' }, async ({ browser }) => {
    const slow = `{ const own = self.createImageBitmap; let n = 0; self.createImageBitmap = async f => { const d = f.type === 'image/png' ? 900 : 0; await new Promise(ok => setTimeout(ok, d)); return own.call(self, f); }; OffscreenCanvas.prototype.convertToBlob = () => new Promise(() => {}); }\n`;
    const t = await open(browser, { worker: slow });
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    await t.give('moves.png', sample('moves.png'));
    await t.main.click({ force: true, noWaitAfter: true });
    await t.at('reading');
    await expect(t.main).toBeDisabled();
    await t.at('ready');
    await expect(t.leaf.getByText('The movement: only the first picture stays')).toBeVisible();
    await expect(t.page.getByRole('radio')).toHaveText(['JPEG', 'WebP', 'TIFF', 'BMP', 'PDF']);
    await t.give('photo.jpg', sample('photo.jpg'));
    await expect(t.page.locator('#name')).toHaveText('photo.jpg');
    // the name comes before the file is read, and until then the button does nothing: the choice of the new file says that it is read
    await expect(t.page.getByRole('radio')).toHaveText(['PNG', 'WebP', 'TIFF', 'BMP', 'PDF']);
    await t.at('ready');
    await t.main.click();
    await t.at('working');
    await t.give('moves.png', sample('moves.png'));
    await t.at('reading');
    await expect(t.page.getByRole('button', { name: 'Stop' })).toBeHidden();
    await t.at('ready');
    await expect(t.leaf.getByText('The movement: only the first picture stays')).toBeVisible();
    // after a refusal the words about the file before go too, and the focus comes to the choice
    await t.give('a.pdf', Buffer.from('%PDF-1.7'));
    await t.at('unread');
    await t.main.focus();
    await t.give('moves.png', sample('moves.png'));
    await t.at('reading');
    await expect(t.leaf).toBeHidden();
    await expect(t.page.locator('#live')).toHaveText('Opening the file');
    await expect(t.page.locator('#more')).toBeFocused();
    await t.at('ready');
    await expect(t.page.getByRole('radio', { checked: true })).toBeFocused();
    await t.close();
  });

  test('the same file again: after a result it can become the other type, after a refusal it is read again', async ({ browser }) => {
    const t = await open(browser), path = new URL('samples/photo.jpg', import.meta.url).pathname, box = test.info().outputPath('bad.png');
    await t.page.locator('#pick').setInputFiles(path);
    await t.turn('PNG');
    await t.page.locator('#pick').setInputFiles(path);
    await t.at('ready');
    await expect(t.page.locator('#name')).toHaveText('photo.jpg');
    await expect(t.page.locator('[data-el="size"]')).toHaveText('12 kB');
    await t.turn('WebP');
    expect((await t.save()).name).toBe('photo.webp');
    writeFileSync(box, 'no picture');
    for (let i = 0; i < 2; i++) { await t.page.locator('#pick').setInputFiles(box); await t.at('unread'); await expect(t.page.locator('#live')).toContainText('no picture'); await t.page.evaluate(() => { document.getElementById('live').textContent = ''; }); }
    await t.close();
  });

  test('an empty result of a white picture is found too', async ({ browser }) => {
    const t = await open(browser, { worker: `{ const own = OffscreenCanvas.prototype.convertToBlob; OffscreenCanvas.prototype.convertToBlob = function (o) { const c = new OffscreenCanvas(this.width, this.height); c.getContext('2d'); return own.call(c, o); }; }\n` });
    for (const bytes of [wide(8, 8, 0), sample('thin.png')]) {
    await t.give('white.png', bytes);
    await t.at('ready');
    await t.page.getByRole('radio', { name: 'WebP' }).click();
    await t.main.click();
    await expect(t.page.getByText('The new file was not right')).toBeVisible();
    }
    await t.close();
  });

  test('what is lost, and why a file does not go, is heard', async ({ browser }) => {
    const t = await open(browser), live = t.page.locator('#live');
    await t.give('see-through.png', sample('see-through.png'));
    await t.at('ready');
    await t.page.getByRole('radio', { name: 'JPEG' }).click();
    await expect(live).toContainText('JPEG. Small, and opens everywhere. Lost: See-through parts: they turn white. A little detail.');
    await t.give('a.pdf', Buffer.from('%PDF-1.7'));
    await expect(live).toContainText('Inside, this file is PDF.');
    await expect(live).toHaveAttribute('role', 'status');
    await t.close();
  });

  test('the licences of the engines go out with them, and that of libheif names its source', async () => {
    const out = readdirSync('dist/pictures', { recursive: true }).map(f => `dist/pictures/${f}`).filter(f => /LICENSE.*\.txt$/.test(f)).map(f => readFileSync(f, 'utf8')).join();
    expect(out).toMatch(/Apache License/);
    expect(out).toMatch(/Redistributions in binary form/);
    expect(out).toMatch(/GNU LESSER GENERAL PUBLIC LICENSE/);
    expect(out).toMatch(/https:\/\/github\.com\/strukturag\/libheif\/tree\/v1\.23\.7/);
    const file = f => readFileSync(new URL(f, import.meta.url)), built = readdirSync('dist/pictures/assets').find(f => /^libheif-.*\.js$/.test(f));
    expect(readFileSync(`dist/pictures/assets/${built}`).equals(file('libheif/libheif.js')), 'a file of its own, as it came').toBe(true);
  });

  test('the home turns it on, gives it the file, and shows what was opened last', async ({ browser }) => {
    const t = await open(browser, { viewport: { width: 1440, height: 900 } }), { page } = t, last = () => page.evaluate(() => JSON.parse(localStorage.getItem('hikite.last') ?? '[]').map(l => `${l.tool} ${l.name}`));
    await page.goto(`${site.origin}/converter.html`);
    await page.getByRole('button', { name: 'Close this note' }).click();
    for (const name of ['HEIC', 'JPEG', 'PNG', 'WebP', 'TIFF', 'BMP']) await expect(page.getByRole('button', { name: new RegExp(`^${name}`) })).toBeEnabled();
    const [window] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /^PNG/ }).click()]);
    await window.setFiles({ name: 'boat.png', mimeType: 'image/png', buffer: sample('see-through.png') });
    await page.getByRole('dialog').getByRole('button', { name: 'Turn it into JPEG, WebP or another' }).click();
    await t.at('ready');
    await expect(page).toHaveURL(/\/pictures\/$/);
    await expect(page.locator('#name')).toHaveText('boat.png');
    expect(await last()).toEqual(['pictures boat.png']);
    await t.turn('JPEG');
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    expect(await last()).toEqual(['pictures photo.jpg', 'pictures boat.png']);
    await t.give('letter.pdf', Buffer.from('%PDF-1.7'));
    await t.at('unread');
    expect(await last(), 'a file that did not open is not in it').toHaveLength(2);
    await page.getByRole('link', { name: 'Back to hikiteOS' }).click();
    await expect(page).toHaveURL(/#converter$/);
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('link', { name: /photo\.jpg/ })).toBeVisible();
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('once it was open it works with no network', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    await t.page.context().setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.turn('WebP');
    await t.page.getByRole('button', { name: 'Menu' }).click();
    await expect(t.page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Info' })).toBeVisible();
    await t.close();
  });

  test('a first visit fetches no engine, also not for the offline store; from its first use on the engine works with no network, and a new build keeps it', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' }), page = await context.newPage(), asked = [];
    // the requests of the page, of its worker and of the offline shell
    context.on('request', r => asked.push(r.url()));
    await context.route('**/work-*.js', async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: NO_WEBP + await r.text() }); });
    await page.goto(`${site.origin}/pictures/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    const kept = () => page.evaluate(async () => { const names = await caches.keys(); return (await Promise.all(names.map(async n => (await (await caches.open(n)).keys()).map(r => r.url)))).flat(); }), engines = list => list.filter(u => /webp_enc/.test(u)).length;
    expect((await kept()).length, 'the shell is there').toBeGreaterThan(5);
    expect([engines(asked), engines(await kept())]).toEqual([0, 0]);
    const turn = async () => { await page.locator('#pick').setInputFiles({ name: 'a.png', mimeType: '', buffer: sample('see-through.png') }); await page.getByRole('radio', { name: 'WebP' }).click(); await page.locator('#main').click(); await expect(page.locator('main')).toHaveAttribute('data-now', 'result'); };
    await turn();
    await expect.poll(async () => engines(await kept())).toBe(2);
    // an older store of this app, as after a new build: the engine in it is taken over
    await page.evaluate(async () => { const [now] = await caches.keys(), old = await caches.open(now.replace(/\S+$/, 'older')), store = await caches.open(now); for (const r of await store.keys()) if (/webp_enc/.test(r.url)) { await old.put(r, await store.match(r)); await store.delete(r); } await (await navigator.serviceWorker.ready).unregister(); });
    await page.reload({ waitUntil: 'networkidle' });
    await expect.poll(async () => [engines(await kept()), await page.evaluate(async () => (await caches.keys()).length)]).toEqual([2, 1]);
    await context.setOffline(true);
    await page.reload({ waitUntil: 'networkidle' });
    await turn();
    await context.close();
  });

  test('the panels slide for 0.68 s, and stand still for a person who asks for less', { tag: '@alone' }, async ({ browser }) => {
    const t = await open(browser, { reducedMotion: 'no-preference' });
    const slides = () => t.page.evaluate(() => ['have', 'leaf'].map(id => document.getElementById(id).getAnimations().map(a => a.effect.getTiming().duration)));
    await t.give('photo.jpg', sample('photo.jpg'));
    await t.at('ready');
    expect(await slides()).toEqual([[680], [680]]);
    await expect(t.page.locator('#have')).toBeHidden();
    await t.page.emulateMedia({ reducedMotion: 'reduce' });
    await t.main.click();
    await t.at('result');
    expect(await slides()).toEqual([[], []]);
    await t.close();
  });

  for (const colorScheme of ['light', 'dark']) test(`${colorScheme}: each screen fits the window, and nothing is cut with words 40 percent longer`, async ({ browser }) => {
    test.setTimeout(90_000);
    // two pages, each with half of the sizes, at the same time: the gate has 10 minutes for all pages
    await Promise.all([[[320, 640], [768, 1024], [1440, 900]], [[360, 560], [390, 844], [1024, 540]]].map(async sizes => {
    const t = await open(browser, { colorScheme });
    for (const [width, height] of sizes) {
      await t.page.setViewportSize({ width, height });
      const screens = {
        start: async () => {}, ready: async () => { await t.give('photo.jpg', sample('photo.jpg')); await t.at('ready'); await t.page.getByRole('radio', { name: 'WebP' }).click(); },
        result: async () => { await t.main.click(); await t.at('result'); }, unread: async () => { await t.give('a.pdf', Buffer.from('%PDF-1.7')); await t.at('unread'); },
      };
      await visit(t.page);
      // one way through the screens at each size: on each of them the words are looked at, made longer, looked at again and put back
      for (const last of Object.keys(screens)) for (const long of [false, true]) {
        if (long) await longer(t.page); else await screens[last]();
        const name = `${last}, ${width} by ${height}${long ? ', longer words' : ''}`;
        expect(await room(t.page), name).toEqual([]);
        await expect(last === 'result' ? t.page.getByRole('button', { name: /^Save/ }) : t.main, name).toBeInViewport({ ratio: .99 });
        await expect(t.page.locator('header button:visible, nav:visible'), 'one menu and no second navigation').toHaveCount(1);
        if (long) await shorter(t.page);
      }
    }
    expect(t.errors).toEqual([]);
    await t.close();
    }));
  });
});
