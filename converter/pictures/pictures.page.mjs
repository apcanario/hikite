// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));
const MIME = { JPEG: 'image/jpeg', PNG: 'image/png', WebP: 'image/webp' }, END = { JPEG: 'jpg', PNG: 'png', WebP: 'webp' };
/** A browser that gives a PNG when one asks for a WebP. */
const NO_WEBP = `{ const own = OffscreenCanvas.prototype.convertToBlob; OffscreenCanvas.prototype.convertToBlob = function (o) { return own.call(this, o.type === 'image/webp' ? { type: 'image/png' } : o); }; }\n`;
/** A real PNG of one bit for each dot, black at the left and white at the right: small as a file, however large the picture is. */
function wide(width, height, white = .5) {
  const piece = (name, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length); b.write(name, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const head = Buffer.alloc(13); head.writeUInt32BE(width); head.writeUInt32BE(height, 4); head[8] = 1;
  const row = Buffer.alloc(1 + Math.ceil(width / 8)); row.fill(255, Math.max(1, Math.floor(row.length * white)));
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), piece('IHDR', head), piece('IDAT', deflateSync(Buffer.concat(Array(height).fill(row)), { level: 1 })), piece('IEND', Buffer.alloc(0))]);
}

export default ({ test, expect, serve, room, longer }) => test.describe('converter/pictures', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  /** A page with the tool. `worker`: code that runs in the worker before its own, to play another browser. */
  async function open(browser, { worker = '', ...more } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), asked = [], errors = [];
    page.on('filechooser', () => {}); // the browser tells of a window from now on: a listener that comes with the press can come too late
    page.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message));
    if (worker) await context.route('**/work-*.js', async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: worker + await r.text() }); });
    await page.goto(`${site.origin}/pictures/`, { waitUntil: 'networkidle' });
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
      }, { b: bytes.toString('base64'), type, dots }),
      close: () => context.close(),
    };
  }
  const near = (a, b, by = 12) => { for (const [i, v] of b.entries()) expect(Math.abs(a[i] - v), `${a} is near ${b}`).toBeLessThanOrEqual(by); };

  for (const [file, from, size, dots] of [['photo.jpg', 'JPEG', [360, 480], [[.5, 0], [.5, 1]]], ['see-through.png', 'PNG', [320, 240], [[0, 0], [.3, .48]]], ['picture.webp', 'WebP', [320, 240], [[.5, 0], [.3, .48]]]])
    for (const to of Object.keys(MIME).filter(k => k !== from)) test(`${from} to ${to}: saved, of the right type and size, the same picture, and nothing leaves the device`, async ({ browser }) => {
      const t = await open(browser), before = sample(file), n = t.asked.length;
      await t.give(file, before, MIME[from]);
      await t.turn(to);
      await expect(t.page.locator('.result .said')).toBeVisible();
      await expect(t.page.locator('.result .said')).toContainText('Opened and checked. The original is not changed.');
      const { name, bytes } = await t.save(), was = await t.look(before, MIME[from], dots), is = await t.look(bytes, MIME[to], dots);
      expect(name).toBe(file.replace(/\w+$/, END[to]));
      expect(bytes.subarray(0, 16).toString('latin1')).toMatch({ JPEG: /^\xff\xd8\xff/, PNG: /^\x89PNG/, WebP: /^RIFF....WEBP/s }[to]);
      expect(was.size, 'the browser turns it upright').toEqual(size);
      expect(is.size).toEqual(size);
      for (const [i, dot] of was.dots.entries()) if (dot[3]) near(is.dots[i], dot);
      expect(bytes.toString('latin1'), 'the place is not in the new file').not.toMatch(/Exif|GPS|hikite/);
      for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
      expect(t.asked.some(u => u.endsWith('.wasm')), 'no engine that is not needed').toBe(false);
      expect(t.errors).toEqual([]);
      await t.close();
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
    await expect(t.page.getByRole('radio')).toHaveText(['JPEG', 'WebP']);
    await t.turn('JPEG');
    expect((await t.save()).name).toBe('holiday-new.jpg');
    await t.close();
  });

  test('a file that does not go: what it is, a way on, and the next file works', async ({ browser }) => {
    const t = await open(browser), cut = sample('photo.jpg'), png = sample('see-through.png');
    for (const [name, bytes, says] of [
      ['cut.jpg', cut.subarray(0, cut.length >> 1), /This JPEG is broken, or a part of it is missing/], ['head.png', png.subarray(0, 20), /This PNG is broken/], ['bad.png', Buffer.concat([png.subarray(0, 60), Buffer.alloc(3000, 7)]), /This PNG is broken/],
      ['letter.png', Buffer.from('Dear Mr Almeida'), /no picture that hikite knows/], ['nothing.webp', Buffer.alloc(0), /This file is empty/], ['photo.jpg', Buffer.from('\0\0\0\x18ftypheic\0\0\0\0mif1', 'latin1'), /Inside, this file is HEIC/],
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

  test('a very large picture: 108 million dots go, 900 million are refused before they are opened, and WebP says its limit', async ({ browser }) => {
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

  test('a format opens the window with its kind alone, the large button with all three, and a drop goes anywhere on the stage', async ({ browser }) => {
    const t = await open(browser);
    const accepts = async button => { const [c] = await Promise.all([t.page.waitForEvent('filechooser'), button.click()]); return c.element().getAttribute('accept'); };
    expect(await accepts(t.page.getByRole('button', { name: /^PNG/ }))).toBe('image/png');
    expect(await accepts(t.main)).toBe('image/jpeg,image/png,image/webp');
    await t.page.evaluate(b => { const data = new DataTransfer(); data.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], 'dropped.webp')); const on = document.querySelector('.formats button'); for (const type of ['dragenter', 'dragover', 'drop']) on.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data })); }, sample('picture.webp').toString('base64'));
    await t.at('ready');
    await expect(t.page.locator('#name')).toHaveText('dropped.webp');
    const again = t.page.waitForEvent('filechooser');
    await t.page.mouse.click(60, 300); // the picture itself is a place for the next file
    expect(await (await again).element().getAttribute('id')).toBe('pick');
    await t.close();
  });

  test('while a new file is read nothing can be done with the old one, and Stop does not bring it back', async ({ browser }) => {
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
    await expect(t.page.getByRole('radio')).toHaveText(['JPEG', 'WebP']);
    await t.give('photo.jpg', sample('photo.jpg'));
    await expect(t.page.locator('#name')).toHaveText('photo.jpg');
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

  test('the licences of libwebp go out with it', async () => {
    const out = readdirSync('dist/pictures', { recursive: true }).map(f => `dist/pictures/${f}`).filter(f => /LICENSE.*\.txt$/.test(f)).map(f => readFileSync(f, 'utf8')).join();
    expect(out).toMatch(/Apache License/);
    expect(out).toMatch(/Redistributions in binary form/);
  });

  test('the home turns it on, gives it the file, and shows what was opened last', async ({ browser }) => {
    const t = await open(browser, { viewport: { width: 1440, height: 900 } }), { page } = t, last = () => page.evaluate(() => JSON.parse(localStorage.getItem('hikite.last') ?? '[]').map(l => `${l.tool} ${l.name}`));
    await page.goto(`${site.origin}/converter.html`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Close this note' }).click();
    for (const name of ['JPEG', 'PNG', 'WebP']) await expect(page.getByRole('button', { name: new RegExp(`^${name}`) })).toBeEnabled();
    const [window] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /^PNG/ }).click()]);
    await window.setFiles({ name: 'boat.png', mimeType: 'image/png', buffer: sample('see-through.png') });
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
    await page.getByRole('link', { name: 'converter' }).click();
    await expect(page).toHaveURL(/converter\.html$/);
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

  test('the panels slide for 0.68 s, and stand still for a person who asks for less', async ({ browser }) => {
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
    const t = await open(browser, { colorScheme });
    for (const [width, height] of [[320, 640], [360, 560], [390, 844], [768, 1024], [1024, 540], [1440, 900]]) {
      await t.page.setViewportSize({ width, height });
      const screens = {
        start: async () => {}, ready: async () => { await t.give('photo.jpg', sample('photo.jpg')); await t.at('ready'); await t.page.getByRole('radio', { name: 'WebP' }).click(); },
        result: async () => { await t.main.click(); await t.at('result'); }, unread: async () => { await t.give('a.pdf', Buffer.from('%PDF-1.7')); await t.at('unread'); },
      };
      for (const long of [false, true]) for (const last of Object.keys(screens)) {
        if (!long && last !== 'start') { await screens[last](); } else { await t.page.reload({ waitUntil: 'networkidle' }); for (const s of Object.keys(screens)) { await screens[s](); if (s === last) break; } }
        if (long) await longer(t.page);
        const name = `${last}, ${width} by ${height}${long ? ', longer words' : ''}`;
        expect(await room(t.page), name).toEqual([]);
        await expect(last === 'result' ? t.page.getByRole('button', { name: /^Save/ }) : t.main, name).toBeInViewport({ ratio: .99 });
        await expect(t.page.locator('header button:visible')).toHaveCount(width < 700 ? 1 : 0);
      }
    }
    expect(t.errors).toEqual([]);
    await t.close();
  });
});
