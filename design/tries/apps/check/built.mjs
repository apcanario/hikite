// The built page of an app beside its approved drawing, for each screen: node design/tries/apps/check/built.mjs <app> <folder> [390,1024,1440] [light,dark] [names]
// Left the drawing (design/tries/apps/proposal-one-file.html, or the file in DRAWING), right the app (.apps/<app>/, from `npm run apps`). It says each error of the page. The next app adds its screens to SCREENS.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const [id, out, widths = '390,1024,1440', themes = 'light,dark', only = ''] = process.argv.slice(2), SIZES = { 390: [390, 844], 1024: [1024, 768], 1440: [1440, 900] };
const STRIP = 32; // the strip at the top of the drawing, which is no part of it
const DRAWING = pathToFileURL(resolve(process.env.DRAWING ?? `${import.meta.dirname}/../proposal-one-file.html`)).href;
const words = (v, level, i) => ({ id: `t${i}`, level, v, on: true, pos: null });
const SPEC = { v: 4, style: 'swiss', format: '3:4', mode: 'light', finish: 'clean', marks: 'off', seeds: { layout: 11005, colour: 22005, graphic: 33005, type: 44005 }, pick: { mood: 'quirky', energy: 'bold' }, photo: null, params: {},
  text: [words('Signal and noise', 'headline', 0), words('A modular identity system', 'subhead', 1), words([{ k: 'Where', v: 'Lisboa' }, { k: 'When', v: '23 Nov 2026' }], 'data', 2), words('Vol. 01 — generated, not drawn', 'caption', 3)] };
const kept = ['swiss', 'bauhaus', 'tiles'].map((style, i) => ({ ...SPEC, style, seeds: { ...SPEC.seeds, layout: 100 + i } }));
/** name: [the presses in the drawing, the presses in the app]. g: a group, t: a control of it by its name */
const g = i => p => p.locator('.app:not([data-off]) .groups [data-el="item"]').nth(i).click(), t = i => p => p.locator('.app:not([data-off]) .tiles [data-el="item"]').nth(i).click({ force: true }), run = (...all) => async (p, w) => { for (const f of all) await f(p, w); };
const at = s => p => p.locator(s).first().click(), tab = n => at(`[data-tab="${n}"]`), name = n => (p, w) => w < 900 ? at(`[data-name="${n}"]`)(p) : null, phone = f => (p, w) => w < 900 ? f(p, w) : null, adv = p => p.evaluate(() => window.apps.poster.turn(true)), advanced = run(at('[data-testid="menu"]'), at('[data-advanced="1"]'), at('[data-testid="close"]'), p => p.waitForTimeout(900));
const bar = i => p => p.locator('.app:not([data-off]) .bar button').nth(i).click(), pause = p => p.waitForTimeout(900);
// chords: a key of it by its name, a control on a phone, and a press on the lines, so far from the left and so many px over the foot, or on the voice of 57
const own = i => p => p.locator('.app:not([data-off]) .own button').nth(i).click(), key = n => p => p.locator(`.places :is([data-word="${n}"], [data-tab="${n}"], [data-key="${n}"])`).first().click(), pick = id => (p, w) => w < 900 ? at(`[data-pick="${id}"]`)(p) : null;
const press = (x, y) => async p => { await pause(p); const r = await p.locator('.behind').filter({ visible: true }).last().boundingBox(); await p.mouse.click(r.x + r.width * x, y === 'line' ? r.y + r.height * (1 - 27 / 58) : r.y + r.height - y); };
export const SCREENS = { poster: { key: 'hikite.poster', saved: { v: 1, spec: SPEC, kept }, ready: () => window.__rstr?.app?.stage() && document.querySelector('[data-testid=export]:enabled'), screens: {
  mood: [() => {}, () => {}], text: [g(1), tab('text')], layer: [run(g(1), at('.app:not([data-off]) .write button')), run(tab('text'), at('[data-more]'))], photo: [run(g(2), phone(t(1))), run(tab('photo'), name('photo-treat'))], colour: [g(3), tab('colour')], look: [g(4), tab('look')],
  kept: [bar(3), at('header [data-testid="kept"]')], menu: [bar(4), at('[data-testid="menu"]')], export: [at('.app:not([data-off]) .black'), at('[data-testid="export"]')],
  print: [run(at('.app:not([data-off]) .black'), at('.app:not([data-off]) .side [value="A"]'), at('.app:not([data-off]) .side [value="A3 Print"]')), run(at('[data-testid="export"]'), at('[data-fmt="A"]'), pause, at('[data-fmt="3:4"]'), at('[data-size="print"]'))],
  full: [at('.app:not([data-off]) .sheet'), at('[data-testid="stage"]')], held: [p => p.locator('.app:not([data-off]) .own button').nth(1).click(), at('[data-lock="colour"]')],
  style: [adv, run(advanced, tab('style'))], layout: [run(adv, g(1)), run(advanced, tab('layout'))], range: [run(adv, g(1), phone(t(5))), run(advanced, tab('layout'), phone(p => p.locator('.names [data-name]').filter({ hasText: 'Margin' }).first().click()))],
  graphic: [run(adv, g(2)), run(advanced, tab('graphic'))], type: [run(adv, g(3)), run(advanced, tab('type'))], 'colour-adv': [run(adv, p => p.locator('.app:not([data-off]) .groups [value="colour"]').evaluate(e => e.click())), run(advanced, tab('colour'))], 'text-adv': [run(adv, g(5)), run(advanced, tab('text'))], 'photo-adv': [run(adv, g(6)), run(advanced, tab('photo'))],
}, }, chords: { key: 'hikite.chords.mine', saved: [], ready: () => document.querySelector('.places [data-slot="main"]')?.offsetWidth, screens: {
  melody: [() => {}, () => {}], spread: [phone(t(2)), pick('spread')], pad: [own(1), key('pad')], harmony: [g(1), key('harmony')], scale: [run(g(1), phone(t(1))), run(key('harmony'), pick('scale'))], sound: [g(2), key('sound')], fx: [g(3), key('fx')], drum: [g(4), key('drum')],
  'drum-free': [run(g(4), phone(t(0)), at('.app:not([data-off]) [aria-label="Tempo"] button:nth-child(2)'), phone(t(1)), at('.app:not([data-off]) [aria-label="Effects"] button:nth-child(2)')), run(key('drum'), pick('dSync'), at('[data-item="dSync"] [value="0"]'), pick('dOwn'), at('[data-item="dOwn"] [value="1"]'))],
  bloom: [run(own(2), g(1)), run(key('bloom'), key('harmony'))], stage: [run(own(2), press(.9, 12)), run(key('bloom'), press(.9, 12))], fine: [run(own(2), press(.7, 'line'), phone(t(2))), run(key('bloom'), press(.7, 'line'), pick('fine'))], also: [run(own(2), g(1), phone(t(3))), run(key('bloom'), key('harmony'), pick('also'))],
  menu: [p => p.locator('.app:not([data-off]) .bar button').last().click(), key('menu')], playing: [at('.app:not([data-off]) .main'), key('play')],
} } };

if (process.argv[1] === import.meta.filename) {
  mkdirSync(out, { recursive: true });
  const { key, saved, ready, screens } = SCREENS[id], server = await createServer({ configFile: false, root: `${import.meta.dirname}/../../../..`, logLevel: 'error', server: { port: 8098, watch: null }, optimizeDeps: { noDiscovery: true } }); await server.listen();
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), jobs = widths.split(',').flatMap(w => themes.split(',').flatMap(m => Object.entries(screens).filter(([n]) => !only || only.split(',').includes(n)).map(([n, s]) => [+w, m, n, ...s])));
  const one = async ([w, theme, n, draw, act]) => {
    const [width, height] = SIZES[w], c = await b.newContext({ viewport: { width, height }, colorScheme: theme, hasTouch: w < 900, reducedMotion: 'reduce', serviceWorkers: 'block' }), d = await c.newPage(), a = await c.newPage(), say = e => console.log(w, theme, n, e);
    await d.setViewportSize({ width, height: height + STRIP }); d.setDefaultTimeout(5000); a.setDefaultTimeout(5000);
    a.on('pageerror', e => say(e.message)); a.on('console', m => m.type() === 'error' && say(m.text())); a.on('request', r => { if (/^http/.test(r.url()) && !r.url().startsWith('http://localhost:8098/')) say(`asks ${r.url()}`); });
    await a.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [key, JSON.stringify(saved)]);
    await Promise.all([d.goto(`${DRAWING}?look&mode=${theme}#${id}`), a.goto(`http://localhost:8098/.apps/${id}/index.html`)]);
    await a.waitForFunction(ready, null, { timeout: 20000 });
    for (const [p, f, who] of [[d, draw, 'drawing'], [a, act, 'app']]) try { await f(p, w); } catch (e) { say(`${who}: ${e.message.split('\n').slice(0, 3).join(' ')}`); }
    await a.waitForTimeout(1200);
    const [x, y] = (await Promise.all([d.screenshot({ clip: { x: 0, y: STRIP, width, height } }), a.screenshot()])).map(i => i.toString('base64'));
    await d.goto('about:blank'); await d.setViewportSize({ width: width * 2 + 12, height }); await d.setContent(`<body style="margin:0;display:flex;gap:12px;background:#f0f">${[x, y].map(i => `<img src="data:image/png;base64,${i}">`).join('')}`);
    await d.screenshot({ path: `${out}/${n}-${w}-${theme}.jpg`, type: 'jpeg', quality: 78 }); await c.close();
  };
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift());) try { await one(j); } catch (e) { console.log(j.slice(0, 3).join(' '), e.message.split('\n')[0]); } }));
  await b.close(); await server.close();
}
