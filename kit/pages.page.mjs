// What the tests of the tools that work on pages share: a page with the tool, a look into the file that it made, and the checks that hold for each of them.
import { readFileSync } from 'node:fs';
import { PDFDocument } from './pdf-lib/pdf-lib.esm.min.js';

export const sample = (id, name) => readFileSync(new URL(`../converter/${id}/samples/${name}`, import.meta.url));
/** A PDF of `n` pages, each of another colour at its left half. */
export async function many(n, size = i => i % 3 ? [595, 842] : [420, 300]) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < n; i++) { const page = doc.addPage(size(i)); page.node.set(page.node.context.obj('Contents') && nameOf(page, 'Contents'), page.node.context.register(page.node.context.stream(`${(i % 10 / 10).toFixed(2)} .5 .5 rg 0 0 200 900 re f`))); }
  return Buffer.from(await doc.save());
}
/** A PDF of one page with these lines of words. A line that begins with /weak is a light grey. */
export async function textPdf(lines) {
  const doc = await PDFDocument.create(), page = doc.addPage([595, 842]), { context } = doc;
  page.node.set(nameOf(page, 'Resources'), context.obj({ Font: { F: { Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' } } }));
  page.node.set(nameOf(page, 'Contents'), context.register(context.stream(lines.map((l, i) => `BT ${l.startsWith('/weak ') ? '.8' : '0'} g /F 11 Tf 60 ${780 - i * 16} Td (${l.replace('/weak ', '')}) Tj ET`).join('\n'))));
  return Buffer.from(await doc.save());
}
const nameOf = (page, word) => page.node.entries()[0][0].constructor.of(word);
/** The sizes of the pages as one sees them, and the turn that each has in the file. */
export async function pagesIn(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map(p => { const { width, height } = p.getSize(), turn = p.getRotation().angle; return { size: turn % 180 ? [Math.round(height), Math.round(width)] : [Math.round(width), Math.round(height)], turn }; });
}

/** A page with the tool. `worker`: code that runs in its worker before its own, to play a browser or an engine with a fault. */
export async function openTool({ browser, site, id, expect, worker = '', ...more }) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }), page = await context.newPage(), asked = [], errors = [];
  page.on('filechooser', () => {}); page.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message));
  if (worker) await context.route('**/work-*.js', async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: worker + await r.text() }); });
  await page.goto(`${site.origin}/${id}/`);
  await expect(page.locator('#main')).toBeVisible();
  const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 60_000 });
  const t = {
    page, context, asked, errors, at, main: page.locator('#main'), note: page.locator('#note'), said: page.locator('#strip [data-el="said"]'), tiles: page.locator('#strip [data-el="page"]:not([hidden])'),
    tool: name => page.locator(`#strip [data-el="${name}"]`), tick: n => page.getByRole('checkbox', { name: `Page ${n}`, exact: true }),
    /** Files by their name in the samples of this tool, or as { name, buffer }. */
    give: (...files) => page.locator('#pick').setInputFiles(files.map(f => typeof f === 'string' ? { name: f, mimeType: '', buffer: sample(id, f) } : { mimeType: '', ...f })),
    goal: name => page.getByRole('radio', { name, exact: true }).click(),
    async work() { await t.main.click(); await at('result'); },
    async save() { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /^Save/ }).click()]); return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) }; },
    /** The colours of some dots of a PDF: [page from 0, x, y], x and y from 0 to 1. The engine is the one that the tool has loaded. */
    look: (bytes, dots) => page.evaluate(async ({ b, dots }) => {
      const at = performance.getEntriesByType('resource').map(r => r.name).find(n => /pdf\.min-.*\.mjs$/.test(n)), lib = await import(at), doc = await lib.getDocument({ data: Uint8Array.from(atob(b), c => c.charCodeAt(0)), verbosity: 0 }).promise, out = [];
      for (const [n, x, y] of dots) {
        const p = await doc.getPage(n + 1), viewport = p.getViewport({ scale: .5 }), canvas = Object.assign(document.createElement('canvas'), { width: viewport.width, height: viewport.height });
        await p.render({ canvas, viewport }).promise;
        out.push([...canvas.getContext('2d').getImageData(Math.floor(x * (canvas.width - 1)), Math.floor(y * (canvas.height - 1)), 1, 1).data].slice(0, 3));
      }
      return out;
    }, { b: bytes.toString('base64'), dots }),
    close: () => context.close(),
  };
  return t;
}
export const near = (expect, a, b, by = 12) => { for (const [i, v] of b.entries()) expect(Math.abs(a[i] - v), `${a} is near ${b}`).toBeLessThanOrEqual(by); };

/** What is wrong in the strip: two things to press with less than 8 px between them, and a picture that stands out of its tile. */
const strip = page => page.locator('#strip').evaluate(strip => {
  const all = [...strip.querySelectorAll('[data-el="bar"] button, [data-el="place"], [data-el="tile"]')].filter(e => e.checkVisibility()).map(e => [e.dataset.el, e.getBoundingClientRect()]), bad = [];
  for (const [i, [a, x]] of all.entries()) for (const [b, y] of all.slice(i + 1)) { const over = Math.max(x.left - y.right, y.left - x.right), down = Math.max(x.top - y.bottom, y.top - x.bottom); if (Math.max(over, down) < 7.9) bad.push(`${a} and ${b}: ${Math.round(Math.max(over, down))} px`); }
  for (const p of strip.querySelectorAll('[data-el="page"]')) { const a = p.getBoundingClientRect(), b = p.querySelector('canvas').getBoundingClientRect(); if (b.left < a.left || b.right > a.right || b.top < a.top || b.bottom > a.bottom) bad.push(`the picture of page ${p.textContent.trim()} stands out of its tile`); }
  return bad;
});

/** The checks that hold for each tool that works on pages. `files`: samples that go in. `goal`: what is chosen for the work. */
export function same({ test, expect, room, longer }, id, siteOf, { files, goal }) {
  // one page goes through all screens at each size: light and dark, and the words made longer and put back, are looked at in the same place, for the suite has 10 minutes on GitHub
  test('light and dark: each screen fits the window, nothing is cut with words 40 percent longer, and two things in the strip have 8 px between them', async ({ browser }) => {
    test.setTimeout(120_000);
    const bad = { name: 'no.txt', buffer: Buffer.from('Dear Mr Almeida') }, sizes = [[320, 640], [360, 560], [390, 844], [768, 1024], [1024, 540], [1440, 900]];
    await Promise.all([0, 1].map(async half => {
      const t = await openTool({ browser, site: siteOf(), id, expect });
      for (const [width, height] of sizes.filter((_, i) => i % 2 === half)) {
        await t.page.setViewportSize({ width, height });
        await t.page.reload(); await expect(t.main).toBeVisible();
        for (const screen of ['start', 'unread', 'ready', 'result']) {
          if (screen === 'unread') { await t.give(bad); await t.at('unread'); }
          if (screen === 'ready') { await t.give(...files); await t.at('ready'); await t.goal(goal); await t.tick(1).check(); }
          if (screen === 'result') await t.work();
          for (const long of [false, true]) {
            if (long) { await t.page.evaluate(() => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); window.words = []; while (walk.nextNode()) window.words.push([walk.currentNode, walk.currentNode.data]); }); await longer(t.page); }
            for (const colorScheme of ['light', 'dark']) {
              await t.page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
              const name = `${screen}, ${width} by ${height}, ${colorScheme}${long ? ', longer words' : ''}`;
              // what scrolls in its own place is not cut
              expect.soft(await room(t.page), name).toEqual([]);
              await expect.soft(screen === 'result' ? t.page.getByRole('button', { name: /^Save/ }) : t.main, name).toBeInViewport({ ratio: .99 });
              if (screen === 'ready') expect.soft(await strip(t.page), name).toEqual([]);
            }
            if (long) await t.page.evaluate(() => { for (const [node, data] of window.words) node.data = data; });
          }
        }
      }
      expect(t.errors).toEqual([]);
      await t.close();
    }));
  });

  test('once it was used it works with no network', async ({ browser }) => {
    const t = await openTool({ browser, site: siteOf(), id, expect, serviceWorkers: 'allow' });
    await t.page.evaluate(() => navigator.serviceWorker.ready);
    const kept = () => t.page.evaluate(async () => { const all = []; for (const key of await caches.keys()) for (const r of await (await caches.open(key)).keys()) if (/pdf\.min|pdf\.worker|pdf-lib|cmaps/.test(r.url)) all.push(r.url.split('/').pop().split('.')[0]); return [...new Set(all)]; });
    await t.page.reload({ waitUntil: 'networkidle' });
    expect([await kept(), t.asked.filter(u => /pdf\.min|pdf-lib|cmaps/.test(u))], 'a first visit gets no engine').toEqual([[], []]);
    await t.give(...files); await t.at('ready'); await t.work();
    await expect.poll(async () => (await kept()).includes('pdf'), { timeout: 20_000 }).toBe(true);
    await t.page.waitForTimeout(500);
    await t.context.setOffline(true);
    await t.page.reload({ waitUntil: 'networkidle' });
    await t.give(...files); await t.at('ready'); await t.work();
    await t.close();
  });

  test('Stop ends the work and the pages are still there; while it works nothing is filled', async ({ browser }) => {
    const t = await openTool({ browser, site: siteOf(), id, expect });
    await t.page.evaluate(() => { window.Worker = class { postMessage() {} terminate() {} }; HTMLCanvasElement.prototype.toBlob = () => {}; });
    await t.give(...files).catch(() => {});
    await t.at('ready');
    const n = await t.tiles.count();
    await t.main.click(); await t.at('working');
    await expect(t.main).toBeHidden();
    await expect(t.page.locator('#way [data-el="start"]')).toBeVisible();
    expect(await t.page.locator('#sheets').evaluate(e => e.inert), 'nobody changes the pages now').toBe(true);
    await t.page.getByRole('button', { name: 'Stop' }).click();
    await t.at('ready');
    await expect(t.page.getByText('Stopped. The original is not changed.')).toBeVisible();
    await expect(t.tiles).toHaveCount(n);
    await expect(t.main).toBeEnabled();
    await t.close();
  });
}
