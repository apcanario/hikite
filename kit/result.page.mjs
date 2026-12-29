// The result page in the built site, in Chromium: with the first converter, and with a second tool that is planted here. tests/page.spec.mjs gives it what all pages share.
import { readFileSync } from 'node:fs';

const photo = () => readFileSync('converter/pictures/samples/photo.jpg');
/** A second tool, whole: it makes a text, and nothing in kit/ knows of it. */
const SECOND = {
  part: 'converter', id: 'loud', name: 'loud', takes: ['text/plain'], gives: ['text/markdown'],
  html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>loud</title><link rel="stylesheet" href="./look.css"><style>body { margin: 0; } main { height: 100dvh; } #tool { height: 100%; }</style></head><body data-section="convert"><main><div id="tool"><button id="go">Make it loud</button><p id="asked"></p></div></main><script type="module" src="./main.ts"></script></body></html>`,
  main: `import { mount } from '../../lib/core.js';\nimport { resultPage } from '../../kit/result.ts';
const box = document.getElementById('tool')!, asked = document.getElementById('asked')!;
const page = resultPage(box, { id: 'loud', another: f => { page.hide(); asked.textContent = f ? f.name : 'choose'; } });
mount(document);
let n = 0;
document.getElementById('go')!.addEventListener('click', () => void page.show({ file: new File(['HELLO'], 'hello.md', { type: 'text/markdown' }), was: new Blob(['hello'], { type: 'text/plain' }), lost: ['The small letters'], seen: n++ > 0 }));\n`,
};
const PAGES = { part: 'converter', id: 'pages', name: 'pages', takes: ['image/*', 'text/markdown'], gives: ['application/pdf'] };

export default ({ test, expect, serve, planted, room, longer }) => test.describe('kit/result', () => {
  /** The first converter with a result on the screen. `tools`: what tools.json says beside it. */
  async function done(browser, origin, { to = 'PNG', tools, name = 'photo.jpg', ...more } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('filechooser', () => {});
    if (tools) await context.route('**/tools.json', r => r.fulfill({ json: tools }));
    await page.goto(`${origin}/pictures/`, { waitUntil: 'networkidle' });
    const again = async () => {
      await page.locator('#pick').setInputFiles({ name, mimeType: 'image/jpeg', buffer: photo() });
      await expect(page.locator('main')).toHaveAttribute('data-now', 'ready');
      await page.getByRole('radio', { name: to }).click();
      await page.locator('#main').click();
      await expect(page.locator('main')).toHaveAttribute('data-now', 'result');
    };
    await again();
    return { page, context, errors, again, result: page.getByRole('region', { name: 'The result' }), save: page.getByRole('button', { name: /^Save/ }) };
  }
  const tool = (id, more) => ({ part: 'converter', id, name: id, address: `${id}/`, takes: ['image/*'], gives: ['application/pdf'], ...more });
  const MANY = [tool('a'), tool('b', { gives: ['image/svg+xml'] }), tool('c', { part: 'editor', next: 'Put it on a poster' }), tool('d', { gives: ['image/bmp'] }), { part: 'create', id: 'poster', name: 'poster', address: '../rstr/' }];

  for (const colorScheme of ['light', 'dark']) test(`${colorScheme}: Save, what was lost, and at most three next steps from tools.json`, async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin, { to: 'WebP', tools: MANY, colorScheme });
    await expect(t.save).toHaveText('Save WebP');
    await expect(t.result.getByRole('heading')).toHaveText('photo.webp');
    await expect(t.result.locator('.data')).toHaveText(/^WebP, 360 by 480, \d+ (kB|byte)/);
    await expect(t.result.locator('.lost')).toHaveText('Lost: A little detail. The date, place and camera in the file. The mark that turns it: the picture stays as you see it here.');
    await expect(t.result.locator('.steps button')).toHaveText(['Turn it into a PDF', 'Turn it into an SVG', 'Put it on a poster']);
    await expect(t.page.getByRole('status').filter({ hasText: 'The WebP is ready: photo.webp. Lost: A little detail.' })).toHaveCount(1);
    await expect(t.save, 'the focus was on what is gone').toBeFocused();
    const filled = await t.result.getByRole('button').evaluateAll(all => { const one = getComputedStyle(all.find(b => b.value === 'save')).backgroundColor; return all.filter(b => b.checkVisibility() && getComputedStyle(b).backgroundColor === one).length; });
    expect(filled, 'one filled field').toBe(1);
    expect(t.errors).toEqual([]);
    await t.context.close(); site.close();
  });

  test('with the tools of today no step is shown that is not built, or that opens an app without the file', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin), own = JSON.parse(readFileSync('dist/tools.json', 'utf8')).filter(x => x.id !== 'pictures' && x.takes?.some(p => ['image/png', 'image/*'].includes(p)));
    await expect(t.result.locator('.steps button')).toHaveCount(Math.min(3, own.length));
    await t.context.close(); site.close();
  });

  test('nothing is lost: that is said', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin);
    await t.page.locator('#pick').setInputFiles({ name: 'see.png', mimeType: 'image/png', buffer: readFileSync('converter/pictures/samples/picture.webp') });
    await expect(t.page.locator('main')).toHaveAttribute('data-now', 'ready');
    await t.page.getByRole('radio', { name: 'PNG' }).click();
    await t.page.locator('#main').click();
    await expect(t.result.locator('.lost')).toHaveText('Nothing is lost.');
    await t.context.close(); site.close();
  });

  test('the door: it comes back a piece, a drag, a key and a press on a name move it, and a person who takes it has it at once', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin, { reducedMotion: 'no-preference' }), line = t.page.getByRole('slider'), names = t.result.locator('[data-el="names"] button');
    await expect(line).toHaveValue('78');
    await expect(line).toHaveAccessibleName('The door between the new PNG and the original JPEG');
    await expect(names).toHaveText(['PNG', 'JPEG']);
    const box = await t.result.locator('[data-el="stage"]').boundingBox(), y = box.y + box.height / 2;
    await t.page.mouse.move(box.x + box.width * .78, y); await t.page.mouse.down(); await t.page.mouse.move(box.x + box.width * .4, y, { steps: 5 }); await t.page.mouse.move(box.x + box.width * .25, y); await t.page.mouse.up();
    expect(Math.abs(+await line.inputValue() - 25)).toBeLessThan(3);
    await names.last().click();
    await expect(line).toHaveValue('0');
    await expect(names.last()).toHaveAttribute('aria-pressed', 'true');
    await line.focus(); await t.page.keyboard.press('End');
    await expect(line).toHaveValue('100');
    // both pictures lie on each other, at one size
    expect(await t.result.locator('[data-el="stage"] img').evaluateAll(all => all.map(i => [i.naturalWidth, i.naturalHeight, getComputedStyle(i).objectFit].join()))).toEqual(['360,480,cover', '360,480,cover']);
    await t.again();
    await t.result.locator('[data-el="stage"]').dispatchEvent('pointerdown', { button: 0, pointerId: 9 });
    const held = await line.inputValue();
    await t.page.waitForTimeout(250);
    expect(await line.inputValue()).toBe(held);
    await t.context.close(); site.close();
  });

  test('what was made larger in one result is at its own size in the next one', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin), wide = () => t.result.locator('[data-el="stage"] img').evaluateAll(all => all.map(i => i.getBoundingClientRect().width));
    await t.page.getByRole('slider').focus(); await t.page.keyboard.press('+');
    expect(Math.min(...await wide())).toBeGreaterThan(400);
    await t.again();
    expect(await wide()).toEqual([390, 390]);
    await expect(t.page.getByRole('slider')).toHaveValue('78');
    await t.context.close(); site.close();
  });

  test('in a short window what is lost is in sight, also with three steps and a long name; after Save its words come into sight, and keys reach what scrolls', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin, { to: 'WebP', tools: MANY, name: `${'a_long_name_of_a_holiday_'.repeat(4)}.jpg` });
    for (const [width, height] of [[320, 568], [320, 640], [360, 560], [390, 844], [1024, 540], [1440, 900]]) {
      const name = `${width} by ${height}`, facts = t.result.locator('.facts');
      await t.page.setViewportSize({ width, height });
      await t.again();
      await expect(t.result.locator('.lost'), name).toBeInViewport({ ratio: .99 });
      await expect.poll(() => facts.evaluate(e => e.scrollHeight <= e.clientHeight || e.tabIndex === 0), name).toBe(true);
      const [d] = await Promise.all([t.page.waitForEvent('download'), t.save.click()]);
      expect(d.suggestedFilename(), 'the whole name').toBe(`${'a_long_name_of_a_holiday_'.repeat(4)}.webp`);
      await expect(t.result.locator('.said'), name).toBeInViewport({ ratio: .9 });
    }
    await t.context.close(); site.close();
  });

  test('Save works a second time and says so, and the file stays', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin), said = t.result.locator('.said');
    await expect(said).toHaveText('Opened and checked. The original is not changed. Slide the door to see the JPEG.');
    const files = [];
    for (const words of [/^Saved\. Look for photo\.png in your downloads\. It stays here too/, /^Saved again\./]) {
      const [d] = await Promise.all([t.page.waitForEvent('download'), t.save.click()]);
      expect(d.suggestedFilename()).toBe('photo.png');
      files.push(readFileSync(await d.path()));
      await expect(said).toHaveText(words);
    }
    expect(files[0].equals(files[1])).toBe(true);
    expect(files[0].subarray(1, 4).toString()).toBe('PNG');
    await t.context.close(); site.close();
  });

  test('another file is one press away, and a file that is dropped or pasted on the result comes in too', async ({ browser }) => {
    const site = await serve('dist'), t = await done(browser, site.origin), main = t.page.locator('main');
    const [window] = await Promise.all([t.page.waitForEvent('filechooser'), t.page.getByRole('button', { name: 'Another file' }).click()]);
    expect(await window.element().getAttribute('id')).toBe('pick');
    await expect(t.result, 'nothing is gone before the next file is there').toBeVisible();
    for (const type of ['drop', 'paste']) {
      if (type === 'paste') await t.again();
      const taken = await t.page.evaluate(({ b, type }) => {
        const data = new DataTransfer(); data.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], `${type}.jpg`));
        const e = type === 'drop' ? new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }) : new ClipboardEvent(type, { bubbles: true, cancelable: true, clipboardData: data });
        document.querySelector('.result .foot').dispatchEvent(e);
        return e.defaultPrevented;
      }, { b: photo().toString('base64'), type });
      expect(taken, 'the browser does not open it').toBe(true);
      await expect(main).toHaveAttribute('data-now', 'ready');
      await expect(t.page.locator('#name')).toHaveText(`${type}.jpg`);
      await expect(t.result).toBeHidden();
    }
    expect(t.errors).toEqual([]);
    await t.context.close(); site.close();
  });

  test('a step opens the next tool with the new file; with no room to pass it, it stays and says the way', async ({ browser }) => {
    test.setTimeout(60_000);
    const site = await planted([PAGES]), t = await done(browser, site.origin, { name: 'boat.jpg' }), step = t.page.getByRole('button', { name: 'Turn it into a PDF' });
    await t.page.evaluate(() => { const own = FileSystemDirectoryHandle.prototype.getDirectoryHandle; window.back = () => { FileSystemDirectoryHandle.prototype.getDirectoryHandle = own; }; FileSystemDirectoryHandle.prototype.getDirectoryHandle = () => Promise.reject(new DOMException('full', 'QuotaExceededError')); });
    await step.click();
    await expect(t.result.locator('.said')).toHaveText('This browser has no room to pass the file on. Save it, then open it in pages.');
    await expect(t.page).toHaveURL(/\/pictures\/$/);
    await t.page.evaluate(() => window.back());
    await step.click();
    await expect(t.page).toHaveURL(/\/pages\/$/);
    await expect(t.page.locator('#got')).toContainText('boat.png image/png');
    await t.context.close(); site.end();
  });

  test('a second tool uses it with no change in kit/: a result that is no picture, with its loss, its step and another file', async ({ browser }) => {
    test.setTimeout(60_000);
    const site = await planted([SECOND, PAGES]), context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${site.origin}/loud/`, { waitUntil: 'networkidle' });
    await page.locator('#go').click();
    const result = page.getByRole('region', { name: 'The result' });
    await expect(result.getByRole('heading')).toHaveText('hello.md');
    await expect(result.locator('.kind')).toHaveText('MD');
    await expect(page.getByRole('slider')).toHaveCount(0);
    await expect(result.locator('.lost')).toHaveText('Lost: The small letters.');
    await expect(result.locator('.said')).toHaveText('Opened and checked. The original is not changed.');
    const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save MD' }).click()]);
    expect(readFileSync(await d.path(), 'utf8')).toBe('HELLO');
    await page.getByRole('button', { name: 'Another file' }).click();
    await expect(page.locator('#asked')).toHaveText('choose');
    await expect(result).toBeHidden();
    // the second time it says that these are pictures: what a browser cannot draw is there all the same, in letters
    await page.locator('#go').click();
    await expect(result.locator('.kind')).toHaveText('MD');
    await expect(page.locator('img')).toHaveCount(0);
    await page.getByRole('button', { name: 'Turn it into a PDF' }).click();
    await expect(page.locator('#got')).toContainText('hello.md text/markdown HELLO');
    expect(errors).toEqual([]);
    await context.close(); site.end();
  });

  for (const colorScheme of ['light', 'dark']) test(`${colorScheme}: with three steps and a long name it fits each window, and nothing is cut with words 40 percent longer`, async ({ browser }) => {
    test.setTimeout(60_000);
    const site = await serve('dist'), t = await done(browser, site.origin, { to: 'WebP', tools: MANY, colorScheme, name: `${'a_long_name_of_a_holiday_'.repeat(4)}.jpg` });
    for (const long of [false, true]) {
      if (long) await longer(t.page);
      for (const [width, height] of [[320, 640], [360, 560], [390, 844], [768, 1024], [1024, 540], [1440, 900]]) {
        const name = `${width} by ${height}${long ? ', longer words' : ''}`;
        await t.page.setViewportSize({ width, height });
        // the bar at the top measures itself again one frame after the window (lib/top-bar.js)
        await t.page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
        expect(await room(t.page), name).toEqual([]);
        for (const b of await t.result.getByRole('button').all()) await expect(b, name).toBeInViewport({ ratio: .99 });
        // what stands in the picture is not looked at by `room`
        for (const b of await t.result.locator('[data-el="names"] button').all()) { const r = await b.boundingBox(); expect(Math.min(r.width, r.height), name).toBeGreaterThanOrEqual(43.5); }
        const [photo, facts] = await Promise.all(['.view', '.facts'].map(s => t.result.locator(s).evaluate(e => e.clientHeight)));
        expect(photo, `${name}: the picture`).toBeGreaterThanOrEqual(height < 700 ? 87 : 119);
        expect(facts, `${name}: what it is`).toBeGreaterThanOrEqual(height < 700 && width < 900 ? 119 : 43);
      }
    }
    await t.context.close(); site.close();
  });
});
