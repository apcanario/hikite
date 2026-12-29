// The built page in Chromium. Yours: write a test here for each thing that a person can do.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { serve, verifySite } from 'toolkit/verify';
import { build } from 'vite';
import { find } from '../kit/tools.mjs';
import { buildTools } from '../tools/site.mjs';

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
      for (const home of HOMES.slice(1)) { await page.goto(`${site.origin}/${home}.html`); await expect(page.locator('.row').first(), `${home} with no network`).toBeVisible(); }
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

const HOMES = ['index', 'converter', 'editor', 'create'];
/** A copy of the built home with tools planted beside it: the files of the home stay as they are, and tools.json is made by the real build. */
async function planted(tools) {
  const box = mkdtempSync(join(resolve('node_modules'), '.planted-')), out = join(box, 'out');
  cpSync('create', join(box, 'create'), { recursive: true }); cpSync('kit', join(box, 'kit'), { recursive: true }); cpSync('dist', out, { recursive: true });
  for (const { part, ...tool } of tools) {
    const dir = join(box, part, tool.id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'tool.json'), JSON.stringify({ does: `does ${tool.id}`, words: [tool.id], load: [], ...tool }));
    writeFileSync(join(dir, 'index.html'), '<!doctype html><title>planted</title><p id="got">nothing</p><script type="module" src="./main.ts"></script>');
    writeFileSync(join(dir, 'main.ts'), "import { passed } from '../../kit/pass.ts';\nconst file = await passed();\ndocument.getElementById('got')!.textContent = file ? `${file.name} ${file.type} ${await file.text()} ${location.hash}` : 'no file';\n");
  }
  await buildTools(box, out);
  for (const f of HOMES) expect(readFileSync(join(out, `${f}.html`), 'utf8'), `${f}.html is not changed`).toBe(readFileSync(`dist/${f}.html`, 'utf8'));
  const site = await serve(out);
  return { origin: site.origin, end: () => { site.close(); rmSync(box, { recursive: true, force: true }); } };
}
const OFF = '[aria-disabled="true"]';

test('hikiteOS: the three doors, the six apps of create at their addresses, and the rest is off and says so', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), tools = JSON.parse(readFileSync('dist/tools.json', 'utf8'));
  await page.goto(site.origin);
  const doors = page.locator('.door'), create = doors.nth(2);
  await expect(doors.getByRole('heading', { level: 2 })).toHaveText(['converter', 'editor', 'create']);
  await expect(create.locator('a[href^="../"]')).toHaveText(['groove', 'chords', 'escape', 'poster', 'fonts', 'video']);
  expect((await create.locator('a[href^="../"]').evaluateAll(a => a.map(x => x.getAttribute('href')))).sort()).toEqual(tools.filter(t => t.part === 'create').map(t => t.address).sort());
  for (const [name, file] of [['All formats', 'converter'], ['All editors', 'editor'], ['All of create', 'create']]) await expect(page.getByRole('link', { name })).toHaveAttribute('href', `${file}.html`);
  for (const name of ['HEIC to JPEG later', 'Word to PDF later', 'PDF to pictures later', 'Text later', 'PDF later']) await expect(page.getByRole('link', { name, exact: true, disabled: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Open a file', exact: true }), 'on since the first converter').toBeEnabled();
  await expect(page.locator('#last'), 'no file was opened: its place is not there').toBeHidden();
  await page.goto(`${site.origin}/create.html`);
  await expect(page.locator('.apps a[href]')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'Go on later' })).toBeDisabled();
  await page.close(); site.close();
});

test('what is off takes no press and no key, and its words can be read', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    for (const home of HOMES) {
      await page.goto(`${site.origin}/${home}.html`);
      await expect(page.locator('.row').first()).toBeVisible();
      const off = page.locator(`main ${OFF}, main :disabled`), many = await off.count(), url = page.url();
      expect(many, home).toBe({ index: 5, converter: 19, editor: 6, create: 1 }[home]);
      let opened = 0; page.on('filechooser', () => opened++);
      for (let i = 0; i < many; i++) {
        const one = off.nth(i);
        await expect(one).toContainText('later');
        await one.click({ force: true });
        expect(await one.evaluate(e => { e.focus(); return document.activeElement === e; }), `${home}: ${await one.innerText()} takes the focus`).toBe(false);
      }
      const stops = [];
      await page.evaluate(() => { document.activeElement?.blur(); });
      for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); stops.push(await page.evaluate(() => !!document.activeElement.closest('[aria-disabled="true"], :disabled'))); }
      expect(stops.some(Boolean), `${home}: Tab goes to nothing that is off`).toBe(false);
      expect(page.url()).toBe(url); expect(opened).toBe(0);
    }
  } finally { await page.close(); site.close(); }
});

test('a tool.json alone turns a tool on: its formats, its pair in hikiteOS, the filled field and the search; and the file goes with it', async ({ browser }) => {
  const site = await planted([{ part: 'converter', id: 'planted', name: 'Photos', takes: ['image/heic', 'image/jpeg', 'image/png'], gives: ['image/jpeg', 'image/png'] }]);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }), page = await context.newPage();
  try {
    await page.goto(site.origin);
    await expect(page.getByRole('link', { name: 'HEIC to JPEG' })).toHaveAttribute('href', 'planted/');
    await expect(page.getByRole('link', { name: 'Photos' })).toHaveAttribute('href', 'planted/');
    await expect(page.getByRole('link', { name: 'Word to PDF later', disabled: true })).toHaveCount(1);
    const open = page.getByRole('button', { name: 'Open a file' });
    await expect(open).toBeEnabled();
    let window = page.waitForEvent('filechooser');
    await open.click();
    await (await window).setFiles({ name: 'cup.png', mimeType: 'image/png', buffer: Buffer.from('the bytes') });
    await expect(page.locator('#got')).toHaveText('cup.png image/png the bytes');
    expect(page.url()).toBe(`${site.origin}/planted/`);

    await page.goto(`${site.origin}/converter.html`);
    await expect(page.locator('button.format')).toHaveText([/^HEIC ?to JPEG PNG ?later WebP TIFF BMP PDF$/, /^JPEG ?to PNG ?later WebP TIFF BMP PDF$/, /^PNG ?to JPEG ?later WebP TIFF BMP PDF$/]);
    await expect(page.locator(`.format${OFF}`)).toHaveCount(19);
    await expect(page.locator('#note')).toHaveText('Press what you have, or give any file from this list. It stays on your device.');
    window = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'HEIC: choose a file' }).click();
    expect(await page.locator('#file').getAttribute('accept')).toBe('image/heic,image/heif,.heic,.heif');
    await (await window).setFiles({ name: 'IMG_1.HEIC', mimeType: '', buffer: Buffer.from('x') });
    await expect(page.locator('#got')).toContainText('IMG_1.HEIC');

    await page.goto(`${site.origin}/converter.html`);
    window = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Choose a file', exact: true }).click();
    await (await window).setFiles({ name: 'a.fig', mimeType: '', buffer: Buffer.from('x') });
    await expect(page.getByText('hikite cannot read this file yet: a.fig')).toBeVisible();

    const ask = page.getByRole('combobox', { name: 'What do you need?' });
    await ask.fill('iphone jpeg');
    await expect(page.getByRole('option').first()).toHaveText('HEIC to JPEG');
    await ask.fill('heic to jpeg');
    await expect(page.getByRole('option').first()).toHaveText('HEIC to JPEG');
    await ask.press('Tab');
    await page.waitForTimeout(300);
    expect(page.url(), 'a person who only leaves the field stays on the page').toBe(`${site.origin}/converter.html`);
    await ask.fill('png to jpeg');
    await ask.press('Enter');
    await page.waitForURL(`${site.origin}/planted/`);
    await page.goto(`${site.origin}/converter.html`);
    await ask.fill('iphone jpeg');
    await page.getByRole('option').first().click();
    await page.waitForURL(`${site.origin}/planted/`);
  } finally { await context.close(); site.end(); }
});

test('a tool of the editor turns on its line, its door in hikiteOS and "Open a document"', async ({ browser }) => {
  const site = await planted([{ part: 'editor', id: 'sign-pdf', name: 'Sign a PDF', takes: ['application/pdf'], gives: ['application/pdf'] }]);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), page = await context.newPage();
  try {
    await page.goto(site.origin);
    await page.getByRole('button', { name: 'editor' }).click();
    await page.getByRole('link', { name: 'PDF', exact: true }).click();
    await expect(page.getByRole('button', { name: 'pdf' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: 'Sign a PDF', exact: true })).toHaveAttribute('href', 'sign-pdf/');
    await expect(page.getByRole('link', { name: 'Join and split later', disabled: true })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Open a document' })).toBeEnabled();
    await page.goto(site.origin);
    await expect(page.getByRole('button', { name: 'Open a file later' }), 'off until the first converter is in').toBeDisabled();
  } finally { await context.close(); site.end(); }
});

test('the search finds what is there and names what comes later; what is off is not picked', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 390, height: 844 } }), ask = page.getByRole('combobox', { name: 'What do you need?' });
  await page.goto(site.origin);
  await ask.fill('typeface');
  await expect(page.getByRole('option')).toHaveText([/^fonts Make your own typeface/]);
  await ask.fill('mobi to epub');
  await expect(page.getByRole('option').first()).toHaveText('MOBI to EPUB later');
  await ask.press('Enter');
  await expect(page.getByRole('option').first(), 'the first answer is off, so Enter opens nothing and the list stays').toBeVisible();
  await ask.fill('mobi epub');
  await expect(page.getByRole('option').first()).toHaveText('MOBI to EPUB later');
  await expect(page.getByRole('option').first()).toHaveAttribute('aria-disabled', 'true');
  const url = page.url();
  await page.getByRole('option').first().click({ force: true });
  expect(page.url()).toBe(url);
  await ask.fill('nothing like this');
  await expect(page.getByText('No tool does that yet')).toBeVisible();
  await page.getByRole('heading', { level: 1 }).click();
  await expect(ask, 'words that are looked for are never wrong').not.toHaveAttribute('aria-invalid', 'true');
  await page.close(); site.close();
});

test('"Last on this device" shows what a tool has written, and create goes on with it', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(site.origin);
  await page.evaluate(() => localStorage.setItem('hikite.last', JSON.stringify([{ tool: 'groove', name: '<b>slow</b> one', at: 2 }, { tool: 'gone', name: 'no tool', at: 3 }, { tool: 'poster', name: 'flat', at: 1 }, 'x', null])));
  await page.reload();
  await expect(page.locator('#last a')).toHaveText(['<b>slow</b> one', 'flat']);
  await expect(page.locator('#last a').first()).toHaveAttribute('href', '../groovebox/');
  await page.goto(`${site.origin}/create.html`);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/groovebox/', r => r.fulfill({ body: 'groove' }));
  await page.getByRole('button', { name: 'Go on with <b>slow</b> one' }).click();
  await page.waitForURL(`${site.origin}/groovebox/`);
  expect(errors).toEqual([]);
  await page.goto(`${site.origin}/editor.html`);
  await expect(page.locator('#last')).toBeHidden();
  await page.close(); site.close();
});

for (const [screen, viewport] of Object.entries({ phone: { width: 390, height: 844 }, desk: { width: 1440, height: 900 } })) test(`${screen}: the two notices: not there, there, closed, and still closed after a new load`, async ({ browser }) => {
  const site = await planted([{ part: 'converter', id: 'planted', name: 'Photos', takes: ['image/png'], gives: ['image/jpeg'] }]);
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' }), page = await context.newPage(), doors = () => page.locator('#doors').evaluate(d => d.clientHeight);
  const line = page.getByText('Free, no account. Your files stay on your device.'), file = page.locator('#last').getByRole('link', { name: 'cup.png' });
  const open = async name => { const window = page.waitForEvent('filechooser'); await page.getByRole('button', { name: 'Open a file' }).click(); await (await window).setFiles({ name, mimeType: 'image/png', buffer: Buffer.from('x') }); await expect(page.locator('#got')).toContainText(name); await page.goBack(); };
  try {
    await page.goto(site.origin);
    await expect(page.getByRole('link', { name: 'Photos' })).toBeVisible();
    await expect(line).toBeVisible();
    await expect(page.locator('#last')).toBeHidden();
    await open('cup.png');
    await expect(file).toBeVisible();
    await expect(line).toBeVisible();
    for (const name of ['Close the last file', 'Close this note']) {
      const x = page.getByRole('button', { name }), box = await x.boundingBox(), before = await doors();
      expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(44);
      await x.click();
      expect(await page.evaluate(() => document.getAnimations().filter(a => !(a instanceof CSSTransition)).map(a => a.effect.getComputedTiming().duration))).toEqual([680]);
      await expect(x).toBeHidden();
      if (screen === 'phone') expect(await doors(), 'the room goes to the panels').toBeGreaterThan(before + 40);
    }
    await page.reload();
    await expect(page.getByRole('link', { name: 'Photos' })).toBeVisible();
    await expect(line).toBeHidden();
    await expect(page.locator('#last')).toBeHidden();
    await open('new.png');
    await expect(page.locator('#last a'), 'a newer file brings only itself back').toHaveText(['new.png']);
    await expect(line).toBeHidden();
  } finally { await context.close(); site.end(); }
});

test('the doors: on a phone one is open; on a desk the pressed one takes room and a second press gives it back; nothing moves for a person who asks for less', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const widths = () => page.locator('.door').evaluateAll(d => d.map(x => Math.round(x.getBoundingClientRect().width)));
  const slides = () => page.evaluate(() => [...document.querySelectorAll('.door')].flatMap(d => d.getAnimations().filter(a => a.transitionProperty === 'flex-grow').map(a => a.effect.getComputedTiming().duration)));
  await page.goto(site.origin);
  await expect(page.getByRole('link', { name: 'groove' })).toBeHidden();
  await page.getByRole('button', { name: 'create' }).click();
  expect((await slides()).every(t => t === 680) && (await slides()).length).toBe(2);
  await expect(page.getByRole('link', { name: 'groove' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'All formats' })).toBeHidden();
  await expect.poll(widths).toEqual([64, 64, 262]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole('link', { name: 'All formats' })).toBeVisible();
  await expect.poll(async () => { const [a, b, c] = await widths(); return Math.max(a, b, c) - Math.min(a, b, c); }).toBeLessThan(2);
  const editor = page.getByRole('button', { name: 'editor' });
  await editor.click();
  await expect(editor).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => { const [a, b, c] = await widths(); return b > a + 100 && b > c + 100; }).toBe(true);
  expect(await room(page), 'the neighbours keep the room of their names').toEqual([]);
  await editor.click();
  await expect(editor).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await editor.click();
  expect(await slides()).toEqual([]);
  await page.close(); site.close();
});

test('the homes fit the window, nothing is cut also with words 40 percent longer, and there is no menu to open', async ({ browser }) => {
  test.slow();
  const site = await serve('dist'), page = await browser.newPage();
  try {
    for (const home of HOMES) for (const [width, height] of [[320, 640], [360, 560], [390, 844], [768, 1024], [1024, 540], [1024, 768], [1280, 800], [1440, 900]]) {
      const at = `${home}, ${width} by ${height} px`;
      await page.setViewportSize({ width, height });
      await page.goto(`${site.origin}/${home}.html`, { waitUntil: 'networkidle' });
      await expect(page.locator('header button:visible')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${at}: the page is as high as the window`).toBeLessThan(1);
      await expect(page.locator('#main'), at).toBeInViewport({ ratio: 1 });
      expect.soft(await room(page), at).toEqual([]);
      const broken = await page.locator('.door [data-el="name"] .word').evaluateAll(all => all.filter(w => { const r = document.createRange(); r.selectNodeContents(w); return r.getClientRects().length > 1; }).map(w => w.textContent));
      await expect(page.getByRole('link', { name: 'Privacy' }), at).toBeVisible();
      expect.soft(broken, `${at}: the name of a door stands in one line`).toEqual([]);
      await longer(page);
      expect.soft(await room(page), `${at}, longer words`).toEqual([]);
    }
    await page.evaluate(name => localStorage.setItem('hikite.last', JSON.stringify([1, 2, 3].map(at => ({ tool: 'groove', name: `${at} ${name}`, at })))), 'a long name of a work '.repeat(9));
    for (const [width, height] of [[320, 640], [360, 560], [390, 844], [1024, 540], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(site.origin, { waitUntil: 'networkidle' });
      await expect(page.locator('#last a').first()).toBeVisible();
      await expect(page.locator('#main')).toBeInViewport({ ratio: 1 });
      expect.soft(await page.evaluate(() => { const x = document.querySelector('#last .close').getBoundingClientRect(), a = document.querySelector('#last a').getBoundingClientRect(); return Math.min(x.right - a.left, a.right - x.left, x.bottom - a.top, a.bottom - x.top); }), `${width} by ${height} px: the X lies over no line`).toBeLessThan(2);
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThan(1);
    }
  } finally { await page.close(); site.close(); }
});

for (const [screen, viewport] of Object.entries({ phone: { width: 390, height: 844 }, desk: { width: 1440, height: 900 } })) test(`${screen}: with both notices closed the link to the page about privacy is still there, one time, and opens`, async ({ browser }) => {
  const site = await serve('dist'), context = await browser.newContext({ viewport, serviceWorkers: 'block', reducedMotion: 'reduce' }), page = await context.newPage(), link = page.getByRole('link', { name: 'Privacy' });
  try {
    await page.goto(site.origin);
    await page.evaluate(() => localStorage.setItem('hikite.last', JSON.stringify([{ tool: 'groove', name: 'beat', at: 9 }])));
    await page.reload();
    await expect(link, 'in the note').toHaveCount(1);
    await page.getByRole('button', { name: 'Close the last file' }).click();
    await page.getByRole('button', { name: 'Close this note' }).click();
    for (const again of [false, true]) {
      if (again) await page.reload();
      await expect(page.getByRole('link', { name: 'All formats' })).toBeAttached();
      await expect(page.locator('#last')).toBeHidden();
      await expect(page.locator('#free')).toBeHidden();
      await expect(link).toHaveCount(1);
      await expect(link).toBeInViewport({ ratio: 1 });
    }
    for (const width of [320, 390, 1024, 1440]) for (const long of [false, true]) {
      await page.setViewportSize({ width, height: viewport.height });
      await page.reload();
      await expect(page.getByRole('link', { name: 'All formats' })).toBeAttached();
      if (long) await longer(page);
      expect(await room(page), `${width} px${long ? ', longer words' : ''}`).toEqual([]);
    }
    await page.reload();
    await link.click();
    await expect(page).toHaveURL(/privacy\.html$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
  } finally { await context.close(); site.close(); }
});

test('the X closes what one sees, and a message is no notice', async ({ browser }) => {
  const site = await planted([{ part: 'converter', id: 'planted', name: 'Photos', takes: ['image/png'], gives: ['image/jpeg'] }]);
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
  try {
    await page.goto(site.origin);
    await page.evaluate(() => localStorage.setItem('hikite.last', JSON.stringify([{ tool: 'groove', name: 'beat', at: 9 }, { tool: 'planted', name: 'old.png', at: 1 }])));
    await page.goto(`${site.origin}/converter.html`);
    await expect(page.locator('#last a')).toHaveText(['old.png']);
    await page.getByRole('button', { name: 'Close the last file' }).click();
    await expect(page.locator('#last')).toBeHidden();
    await page.goto(site.origin);
    await expect(page.locator('#last a')).toHaveText(['beat']);
    const window = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Open a file' }).click();
    await (await window).setFiles({ name: 'a.fig', mimeType: '', buffer: Buffer.from('x') });
    await expect(page.locator('#note')).toHaveText('hikite cannot read this file yet: a.fig');
    await page.getByRole('button', { name: 'Close this note' }).click();
    await page.reload();
    await expect(page.locator('#note')).toHaveText('Free, no account. Your files stay on your device.');
    await expect(page.locator('#note')).toBeVisible();
  } finally { await page.context().close(); site.end(); }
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
