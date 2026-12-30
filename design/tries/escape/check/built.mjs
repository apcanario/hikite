// The built page beside the approved drawing, for each screen: node design/tries/escape/check/built.mjs <folder> [390,1024,1440] [light,dark] [names]
// Left the drawing (design/tries/escape/), right the app (.apps/escape/, from `npm run apps`). The scenes move, so the two show another moment.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const [out, widths = '390,1024,1440', themes = 'light,dark', only = ''] = process.argv.slice(2), SIZES = { 390: [390, 844], 1024: [1024, 768], 1440: [1440, 900] };
const phone = w => w < 900, mode = m => p => p.locator(`[data-mode="${m}"][data-el=item]`).click(), go = p => p.locator('#go').click(), need = n => async p => { await mode('breathe')(p); await p.locator(`[data-need="${n}"]`).click(); };
/** name: [the address in the drawing, the presses in the app] */
export const SCREENS = {
  first: ['first', () => {}], playing: ['playing', go], happy: ['playing:happy', async p => { await go(p); await p.locator('[data-mood=happy]').click(); }],
  sleep: ['playing:sleep', async p => { await go(p); await p.locator('[data-mood=sleep]').click(); }], play: ['play', async p => { await go(p); await mode('play')(p); }],
  slide: ['slide', async p => { await p.locator('#menu').click(); await p.locator('.set:has(#sPad) > button').click(); await p.locator('[data-pad=slide]').click(); await p.locator('#done').click(); await go(p); await mode('play')(p); }],
  breathe: ['breathe', async p => { await go(p); await mode('breathe')(p); }], panic: ['panic', need('panic')], unwind: ['unwind', need('unwind')],
  sounds: ['sounds', async (p, w) => { await go(p); if (phone(w)) await p.locator('.to-sounds').click(); }], settings: ['settings', async p => { await go(p); await p.locator('#menu').click(); }],
  colour: ['settings:colour', async p => { await go(p); await p.locator('#menu').click(); await p.locator('.set:has(#sColour) > button').click(); }],
  open: ['open', async p => { await go(p); await p.locator('#eye').click(); }], see: ['see:calm', async (p, w) => { await go(p); await p.locator('#eye').click(); if (phone(w)) await p.waitForTimeout(5200); }],
};
if (process.argv[1] === import.meta.filename) {
  mkdirSync(out, { recursive: true });
  const server = await createServer({ configFile: false, root: `${import.meta.dirname}/../../../..`, logLevel: 'error', server: { port: 8097 }, optimizeDeps: { noDiscovery: true } }); await server.listen();
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--autoplay-policy=no-user-gesture-required'] }), jobs = widths.split(',').flatMap(w => themes.split(',').flatMap(t => Object.entries(SCREENS).filter(([n]) => !only || only.split(',').includes(n)).map(([n, s]) => [+w, t, n, ...s])));
  const one = async ([w, theme, name, hash, act]) => {
    const [width, height] = SIZES[w], c = await b.newContext({ viewport: { width, height }, colorScheme: theme, hasTouch: phone(w) }), [d, a] = [await c.newPage(), await c.newPage()];
    a.on('pageerror', e => console.log(w, theme, name, e.message)); a.on('console', m => /error|warning/.test(m.type()) && console.log(w, theme, name, m.text()));
    await Promise.all([d.goto(`http://localhost:8097/design/tries/escape/index.html#${hash}`), a.goto('http://localhost:8097/.apps/escape/index.html')]);
    try { await act(a, w); } catch (e) { console.log(w, theme, name, e.message.split('\n')[0]); }
    await a.waitForTimeout(1500);
    const [x, y] = (await Promise.all([d.screenshot(), a.screenshot()])).map(i => i.toString('base64'));
    await d.goto('about:blank'); await d.setViewportSize({ width: width * 2 + 12, height }); await d.setContent(`<body style="margin:0;display:flex;gap:12px;background:#f0f">${[x, y].map(i => `<img src="data:image/png;base64,${i}">`).join('')}`);
    await d.screenshot({ path: `${out}/${name}-${w}-${theme}.jpg`, type: 'jpeg', quality: 72 }); await c.close();
  };
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift());) await one(j); }));
  await b.close(); await server.close();
}
