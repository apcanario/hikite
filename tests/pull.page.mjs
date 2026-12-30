// The pull of the doors in the built pages, in Chromium: a small square with a line chevron, drawn one time in front/theme.css. tests/page.spec.mjs gives it what all pages share.
import { readFileSync, readdirSync } from 'node:fs';

export default ({ test, expect, serve, known, visit }) => test.describe('the pull', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site.close());
  const phone = { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' };
  const HOMES = ['index', 'converter', 'editor'];

  /** Each strip with its pull, in px of the window: where the square and the chevron are, which way it points, and what else stands in the strip. */
  const strips = page => page.evaluate(() => [...document.querySelectorAll('.doors [aria-expanded="false"]')].map(name => {
    const strip = name.closest('[data-el="door"]').getBoundingClientRect(), head = name.parentElement.getBoundingClientRect(), all = [...document.querySelectorAll('.doors [data-el="door"]')];
    const box = pseudo => { const s = getComputedStyle(name, pseudo); return { drawn: s.content !== 'none', x: head.x + parseFloat(s.left), y: head.y + parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height), turn: s.rotate, line: s.backgroundImage.split('linear-gradient').length - 1 }; };
    const word = document.createRange(); word.selectNodeContents(name.querySelector('.word'));
    const open = all.findIndex(d => d.querySelector('[aria-expanded="true"]')), at = all.indexOf(name.closest('[data-el="door"]'));
    return { name: name.textContent.trim(), before: at < open, strip: strip.toJSON(), press: [name.offsetWidth, name.offsetHeight], square: box('::before'), chevron: box('::after'), others: [name.querySelector('svg'), word].map(o => o.getBoundingClientRect().toJSON()) };
  }));

  for (const home of HOMES) test(`${home}: each strip has a small square beside its line, and it covers nothing`, async ({ browser }) => {
    const context = await known(await browser.newContext(phone)), page = await context.newPage();
    for (const [width, height] of [[390, 844], [360, 740], [360, 560], [320, 640], [768, 1024], [360, 500], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await visit(page, `${site.origin}/${home}.html`);
      const count = await page.locator('.doors [data-el="name"]').count();
      // hikiteOS starts with all doors closed (HK-70): -1 is that state
      for (let i = home === 'index' ? -1 : 0; i < count; i++) {
        if (i >= 0) await page.locator('.doors [data-el="name"]').nth(i).evaluate(n => n.click()); // the open one is off for a press
        const all = await strips(page);
        expect(all).toHaveLength(i < 0 ? count : count - 1);
        for (const s of all) {
          const at = `${width} by ${height}, ${s.name}, with ${i} open`;
          expect(Math.min(...s.press), `${at}: the place to press`).toBeGreaterThanOrEqual(44);
          expect(s.square.drawn, at).toBe(true);
          expect([s.square.w, s.square.h], at).toEqual([32, 32]);
          expect({ ...s.chevron, turn: 0, line: 0 }, `${at}: the chevron lies in the square`).toEqual({ ...s.square, turn: 0, line: 0 });
          expect([s.chevron.turn, s.chevron.line], `${at}: it points the way the door slides next`).toEqual([s.before ? '180deg' : '0deg', 2]);
          // its edge is the line: that at the left of the strip, or that at the left of the next one
          expect(Math.abs(s.before ? s.square.x + 32 - s.strip.right - 1 : s.square.x - s.strip.left), `${at}: beside the line`).toBeLessThan(.6);
          for (const o of s.others) expect(o.right <= s.square.x || o.left >= s.square.x + 32 || o.bottom <= s.square.y || o.top >= s.square.y + 32, `${at}: it covers no sign and no word`).toBe(true);
        }
      }
    }
    await context.close();
  });

  for (const how of ['touch', 'mouse', 'keyboard']) test(`a door opens by its pull with ${how}, and the chevron of the strip on the other side turns`, async ({ browser }) => {
    const context = await known(await browser.newContext({ ...phone, hasTouch: how === 'touch' })), page = await context.newPage();
    await visit(page, `${site.origin}/index.html`);
    const editor = page.getByRole('button', { name: 'editor', exact: true }), [, { square }] = await strips(page); // all three are closed
    await expect(editor, 'the name for a screen reader, and that it is closed').toHaveAttribute('aria-expanded', 'false');
    if (how === 'touch') await page.touchscreen.tap(square.x + 16, square.y + 16);
    else if (how === 'mouse') await page.mouse.click(square.x + 16, square.y + 16);
    else { await page.getByRole('button', { name: 'converter', exact: true }).focus(); await page.keyboard.press('ArrowRight'); await expect(editor).toBeFocused(); await page.keyboard.press('Enter'); }
    await expect(editor).toHaveAttribute('aria-expanded', 'true');
    expect((await strips(page)).map(s => [s.name, s.chevron.turn])).toEqual([['converter', '180deg'], ['create', '0deg']]);
    // the open one has its pull too, and closes by it (HK-70)
    const own = await opened(page); expect(own).toHaveLength(1);
    if (how === 'touch') await page.touchscreen.tap(own[0].square.x + 16, own[0].square.y + 16);
    else if (how === 'mouse') await page.mouse.click(own[0].square.x + 16, own[0].square.y + 16);
    else await page.keyboard.press('Enter');
    await expect(editor).toHaveAttribute('aria-expanded', 'false');
    expect((await strips(page)).map(s => s.chevron.turn), 'all are closed again, and each opens to the left').toEqual(['0deg', '0deg', '0deg']);
    await context.close();
  });

  /** Each open door of hikiteOS with its pull, in px of the window, and what else stands in its head. */
  const opened = page => page.evaluate(() => [...document.querySelectorAll('.doors [aria-expanded="true"]')].map(name => {
    const r = name.getBoundingClientRect(), box = pseudo => { const s = getComputedStyle(name, pseudo); return { drawn: s.content !== 'none', x: r.x + parseFloat(s.left), y: r.y + parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height), turn: s.rotate }; };
    const word = document.createRange(); word.selectNodeContents(name.querySelector('.word'));
    return { name: name.textContent.trim(), right: name.closest('.door').getBoundingClientRect().right, last: !name.closest('.door').nextElementSibling, square: box('::before'), chevron: box('::after'), others: [name.querySelector('svg'), word].map(o => o.getBoundingClientRect().toJSON()) };
  }));
  test('hikiteOS: an open door has its pull at the line that slides when it closes, and it covers no word', async ({ browser }) => {
    const context = await known(await browser.newContext(phone)), page = await context.newPage();
    for (const [width, height] of [[320, 640], [360, 560], [390, 844], [768, 1024], [844, 390], [900, 700], [1024, 540], [1024, 768], [1280, 800], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await visit(page, `${site.origin}/index.html`);
      for (let i = 0; i < 3; i++) {
        await page.locator('.doors [data-el="name"]').nth(i).click();
        const all = await opened(page), desk = width >= 900;
        expect(all).toHaveLength(desk ? i + 1 : 1);
        for (const s of all) {
          const at = `${width} by ${height}, ${s.name}, ${i + 1} pressed`;
          expect([s.square.drawn, s.square.w, s.square.h, s.chevron.turn], at).toEqual([true, 32, 32, '180deg']);
          expect([s.chevron.x, s.chevron.y], `${at}: the chevron lies in the square`).toEqual([s.square.x, s.square.y]);
          expect(Math.abs(s.square.x + 32 - s.right - (s.last ? 0 : 1)), `${at}: beside the line`).toBeLessThan(.6);
          for (const o of s.others) expect(o.right <= s.square.x || o.bottom <= s.square.y || o.top >= s.square.y + 32, `${at}: it covers no sign and no word`).toBe(true);
        }
      }
    }
    await context.close();
  });

  for (const how of ['touch', 'mouse', 'keyboard']) test(`compare: the small square goes both ways, by ${how}`, async ({ browser }) => {
    const context = await known(await browser.newContext({ ...phone, hasTouch: how === 'touch' })), page = await context.newPage();
    page.on('filechooser', () => {});
    await visit(page, `${site.origin}/pictures/`);
    await page.locator('#pick').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: readFileSync('converter/pictures/samples/photo.jpg') });
    await expect(page.locator('main')).toHaveAttribute('data-now', 'ready');
    await page.getByRole('radio', { name: 'PNG' }).click();
    await page.locator('#main').click();
    await expect(page.locator('main')).toHaveAttribute('data-now', 'result');
    const line = page.getByRole('slider', { name: /./ }), stage = page.locator('.result [data-el="stage"]');
    const pull = () => stage.evaluate(el => { const s = getComputedStyle(el, '::after'), r = el.getBoundingClientRect(); return { x: r.x + parseFloat(s.left) + 16, y: r.y + parseFloat(s.top) + 16, size: [s.width, s.height], arms: s.backgroundImage.match(/\d+deg/g) }; });
    await expect(line).toHaveValue('78');
    const at = await pull();
    expect(at.size).toEqual(['32px', '32px']);
    expect(at.arms, 'a chevron to each side').toEqual(['135deg', '45deg', '225deg', '315deg']);
    if (how === 'keyboard') { await line.focus(); await page.keyboard.press('ArrowLeft'); await expect(line).toHaveValue('77'); await page.keyboard.press('ArrowRight'); await expect(line).toHaveValue('78'); } else {
      // 21 px beside the middle of the pull: the place to press is larger than the square
      const from = [at.x - 21, at.y], to = [at.x - 171, at.y];
      if (how === 'mouse') { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(...to, { steps: 6 }); await page.mouse.up(); } else {
        const cdp = await context.newCDPSession(page), send = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: at.y }] });
        await send('touchStart', from[0]); for (let i = 1; i <= 6; i++) await send('touchMove', from[0] - 25 * i); await send('touchEnd');
      }
      await expect.poll(async () => +await line.inputValue()).toBeLessThan(50);
      expect(Math.abs((await pull()).x - to[0]), 'the pull goes with the finger').toBeLessThan(26);
    }
    await expect(line, 'a screen reader hears where it stands').toHaveAttribute('aria-valuetext', /PNG \d+ %, JPEG \d+ %/);
    await context.close();
  });

  test('fill-pdf: what makes a text wider is a plain square with no chevron, beside the line of its box, with 44 px to press', async ({ browser }) => {
    const context = await known(await browser.newContext(phone)), page = await context.newPage();
    page.on('filechooser', () => {});
    await visit(page, `${site.origin}/fill-pdf/`);
    await page.locator('#pick').setInputFiles({ name: 'lines.pdf', mimeType: '', buffer: readFileSync('editor/fill-pdf/samples/lines.pdf') });
    await page.getByRole('button', { name: 'Text', exact: true }).click();
    const over = await page.locator('#over').boundingBox();
    await page.mouse.click(over.x + over.width * .4, over.y + 90);
    await page.keyboard.type('Rua do Carmo 12');
    const grips = await page.locator('[data-el="grip"]').evaluateAll(all => all.filter(g => g.checkVisibility()).map(g => { const s = getComputedStyle(g, '::before'); return { way: g.dataset.way, press: [g.offsetWidth, g.offsetHeight], square: s.width === s.height, image: s.backgroundImage, out: s.translate }; }));
    expect(grips.map(g => [g.way, g.out])).toEqual([['left', '-50%'], ['right', '50%']]);
    for (const g of grips) { expect(Math.min(...g.press)).toBeGreaterThanOrEqual(44); expect([g.square, g.image]).toEqual([true, 'none']); }
    await context.close();
  });

  test('the parts of the look: the knob of a slider is plain, and doors under each other point up and down', async ({ browser }) => {
    const page = await browser.newPage(phone), css = readFileSync('front/example/look.css', 'utf8').replace(/^@import "(?:\.\.\/)+(lib\/[\w-]+\.css)"[^\n]*$/gm, (all, file) => readFileSync(file, 'utf8'));
    const doors = ['one', 'two', 'three'].map((n, i) => `<div data-el="door"><div data-el="head"><button data-el="name" aria-expanded="${i === 1}">${n}</button></div><div data-el="body">${n}</div></div>`).join('');
    await page.setContent(`<!doctype html><style>${css}</style><div data-part="doors" data-under>${doors}</div><div data-cell="slider"><div class="room"><input type="range" class="rail"></div></div>`);
    expect(await page.locator('[aria-expanded="false"]').evaluateAll(all => all.map(n => getComputedStyle(n, '::after').rotate))).toEqual(['270deg', '90deg']);
    expect(await page.locator('.rail').evaluate(r => r.offsetHeight), 'the place to press').toBeGreaterThanOrEqual(44);
    const thumb = css.match(/[^\n]*\.rail::-webkit-slider-thumb \{[^}]*\}/)[0];
    expect(thumb).toMatch(/width: var\(--thumb\); height: var\(--thumb\)/); expect(thumb).not.toMatch(/pull|gradient/);
    await page.close();
  });

  test('no sheet of the build draws the tall slot', () => {
    const sheets = readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.css'));
    expect(sheets.length).toBeGreaterThan(2);
    for (const file of sheets) {
      const css = readFileSync(`dist/${file}`, 'utf8');
      expect(css, `${file}: its two frames, one in the other`).not.toMatch(/calc\(100% - 8px\) calc\(100% - 8px\)|48px 8px|6px 28px/);
      expect(css, `${file}: one drawing of the pull`).not.toMatch(/--pull-one:.*--pull-one:/s);
    }
  });
});
