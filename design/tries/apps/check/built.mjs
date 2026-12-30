// The built page of an app beside its approved drawing, for each screen: node design/tries/apps/check/built.mjs <app> <folder> [390,1024,1440] [light,dark] [names]
// Left the drawing (design/tries/apps/proposal-one-file.html, or the file in DRAWING), right the app (.apps/<app>/, from `npm run apps`). It says each error of the page. The pictures of the drawing are kept in <folder>/drawing, for it is final: the second run is quicker. The next app adds its screens to SCREENS.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const [id, out, widths = '390,1024,1440', themes = 'light,dark', only = ''] = process.argv.slice(2), SIZES = { 390: [390, 844], 1024: [1024, 768], 1440: [1440, 900] };
const STRIP = id === 'groove' ? 0 : 32; // the strip at the top of the drawing, which is no part of it; that of groove is a page of its own
const DRAWING = pathToFileURL(resolve(process.env.DRAWING ?? `${import.meta.dirname}/${id === 'groove' ? '../../os/groove.html' : '../proposal-one-file.html'}`)).href;
const words = (v, level, i) => ({ id: `t${i}`, level, v, on: true, pos: null });
const SPEC = { v: 4, style: 'swiss', format: '3:4', mode: 'light', finish: 'clean', marks: 'off', seeds: { layout: 11005, colour: 22005, graphic: 33005, type: 44005 }, pick: { mood: 'quirky', energy: 'bold' }, photo: null, params: {},
  text: [words('Signal and noise', 'headline', 0), words('A modular identity system', 'subhead', 1), words([{ k: 'Where', v: 'Lisboa' }, { k: 'When', v: '23 Nov 2026' }], 'data', 2), words('Vol. 01 — generated, not drawn', 'caption', 3)] };
const kept = ['swiss', 'bauhaus', 'tiles'].map((style, i) => ({ ...SPEC, style, seeds: { ...SPEC.seeds, layout: 100 + i } }));
/** name: [the presses in the drawing, the presses in the app]. g: a group, t: a control of it by its name */
const g = i => p => p.locator('.app:not([data-off]) .groups [data-el="item"]').nth(i).click(), t = i => p => p.locator('.app:not([data-off]) .tiles [data-el="item"]').nth(i).click({ force: true }), run = (...all) => async (p, w) => { for (const f of all) await f(p, w); };
const at = s => p => p.locator(s).first().click(), tab = n => at(`[data-tab="${n}"]`), name = n => (p, w) => w < 900 ? at(`[data-name="${n}"]`)(p) : null, phone = f => (p, w) => w < 900 ? f(p, w) : null, adv = p => p.evaluate(() => window.apps.poster.turn(true)), advanced = run(at('[data-testid="menu"]'), at('[data-advanced="1"]'), at('[data-testid="close"]'), p => p.waitForTimeout(900));
const bar = i => p => p.locator('.app:not([data-off]) .bar button').nth(i).click(), pause = p => p.waitForTimeout(900);
// chords: a key of it by its name, a control on a phone, and a press on the lines, so far from the left and so many px over the foot, or on the voice of 57
const own = i => p => p.locator('.app:not([data-off]) .own button').nth(i).click(), word = n => p => p.locator(`.places :is([data-word="${n}"], [data-tab="${n}"], [data-key="${n}"])`).first().click(), pick = id => (p, w) => w < 900 ? at(`[data-pick="${id}"]`)(p) : null;
const press = (x, y) => async p => { await pause(p); const r = await p.locator('.behind').filter({ visible: true }).last().boundingBox(); await p.mouse.click(r.x + r.width * x, y === 'line' ? r.y + r.height * (1 - 27 / 58) : r.y + r.height - y); };
// video: a key, a group, a tile (on a phone) and a choice of a control, by the names of vdo
const key = n => at(`[data-slot] > [data-name="${n}"]`), group = n => p => p.locator(`[data-slot="groups"] [data-name="${n}"]:visible`).click(), tile = n => phone(at(`[data-slot="tiles"] [data-name="${n}"]`)), choice = (id, i) => at(`[data-control="${id}"] .chips > button:nth-child(${i + 1})`), pads = run(key('play'), p => p.waitForFunction(() => window.play.film?.stats.shown > 0, null, { timeout: 15000 })), line = (v, n = 0) => p => p.locator(`.app:not([data-off]) :is(.line, .tiles) [value="${v}"]`).nth(p.viewportSize().width < 900 ? 0 : n).click();
// fonts: a group and a tile by the names of fnt; `own` presses at a place of a slider, 0 to 1
const part = n => at(`[data-slot="groups"] [data-key="${n}"]`), pickOf = n => phone(at(`[data-pick="${n}"]`)), item = s => p => p.locator('.app:not([data-off]) :is(.tiles, .line, .own) [data-el="item"]').filter({ hasText: s }).first().click({ force: true });
const heavy = run(p => p.locator('.app:not([data-off]) .rule input').first().evaluate(e => { e.value = 80; e.dispatchEvent(new Event('input', { bubbles: true })); }), pause), heavier = run(p => p.locator('.s[aria-label="Weight"]').evaluate(async e => { e.focus(); while (+e.getAttribute('aria-valuenow') < 80) { e.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })); } }), pause);
export const SCREENS = { poster: { key: 'hikite.poster', saved: { v: 1, spec: SPEC, kept }, ready: () => window.__rstr?.app?.stage() && document.querySelector('[data-testid=export]:enabled'), screens: {
  mood: [() => {}, () => {}], text: [g(1), tab('text')], layer: [run(g(1), at('.app:not([data-off]) .write button')), run(tab('text'), at('[data-more]'))], photo: [run(g(2), phone(t(1))), run(tab('photo'), name('photo-treat'))], colour: [g(3), tab('colour')], look: [g(4), tab('look')],
  kept: [bar(3), at('header [data-testid="kept"]')], menu: [bar(4), at('[data-testid="menu"]')], export: [at('.app:not([data-off]) .black'), at('[data-testid="export"]')],
  print: [run(at('.app:not([data-off]) .black'), at('.app:not([data-off]) .side [value="A"]'), at('.app:not([data-off]) .side [value="A3 Print"]')), run(at('[data-testid="export"]'), at('[data-fmt="A"]'), pause, at('[data-fmt="3:4"]'), at('[data-size="print"]'))],
  full: [at('.app:not([data-off]) .sheet'), at('[data-testid="stage"]')], held: [p => p.locator('.app:not([data-off]) .own button').nth(1).click(), at('[data-lock="colour"]')],
  style: [adv, run(advanced, tab('style'))], layout: [run(adv, g(1)), run(advanced, tab('layout'))], range: [run(adv, g(1), phone(t(5))), run(advanced, tab('layout'), phone(p => p.locator('.names [data-name]').filter({ hasText: 'Margin' }).first().click()))],
  graphic: [run(adv, g(2)), run(advanced, tab('graphic'))], type: [run(adv, g(3)), run(advanced, tab('type'))], 'colour-adv': [run(adv, p => p.locator('.app:not([data-off]) .groups [value="colour"]').evaluate(e => e.click())), run(advanced, tab('colour'))], 'text-adv': [run(adv, g(5)), run(advanced, tab('text'))], 'photo-adv': [run(adv, g(6)), run(advanced, tab('photo'))],
}, }, video: { key: 'hikite.video', saved: {}, ready: () => window.vdo && document.querySelector('[data-slot="picture"] canvas')?.width > 300, screens: {
  scene: [() => {}, () => {}], phosphor: [t(1), choice('theme', 1)], play: [at('.app:not([data-off]) .main'), key('main')], pool: [run(g(1), phone(t(2))), run(group('Film'), tile('pool'))], speed: [g(1), group('Film')], shape: [run(g(2), phone(t(2)), line('1:1')), run(group('Form'), at('[data-format="1:1"]'))],
  colour: [g(3), group('Colour')], wander: [run(g(3), phone(t(3))), run(group('Colour'), tile('wander'))], drift: [run(g(3), phone(t(4))), run(group('Colour'), tile('drift'))], effect: [g(4), group('Effects')], mix: [run(g(4), phone(t(1)), line('grain', 1), line('print', 1)), run(group('Effects'), tile('mix'), choice('mix', 0), choice('mix', 5))], strength: [run(g(4), phone(t(1)), line('print', 1), phone(t(2))), run(group('Effects'), tile('mix'), choice('mix', 5), tile('over-print'))],
  sound: [g(5), group('Sound')], react: [run(g(5), t(1), phone(t(1))), run(group('Sound'), choice('source', 1), tile('react'))], pads: [bar(3), pads], tint: [run(bar(3), g(1)), run(pads, group('Colours'))], tempo: [run(bar(3), g(2)), run(pads, group('Tempo'))], listen: [run(bar(3), g(3)), run(pads, group('Sound'))], output: [run(bar(3), g(4)), run(pads, group('Output'))], loop: [run(bar(3), at('.app:not([data-off]) .black')), run(pads, at('.play-loop'))],
  kept: [run(bar(2), bar(4), at('.app:not([data-off]) .side .way')), run(key('keep'), key('menu'), pause, at('.sheet [data-way]'))], menu: [bar(4), key('menu')], export: [p => p.locator('.app:not([data-off]) .own button').nth(2).click(), key('out')], see: [at('.app:not([data-off]) .black'), key('see')],
}, }, chords: { key: 'hikite.chords.mine', saved: [], ready: () => document.querySelector('.places [data-slot="main"]')?.offsetWidth, screens: {
  melody: [() => {}, () => {}], spread: [phone(t(2)), pick('spread')], pad: [own(1), word('pad')], harmony: [g(1), word('harmony')], scale: [run(g(1), phone(t(1))), run(word('harmony'), pick('scale'))], sound: [g(2), word('sound')], fx: [g(3), word('fx')], drum: [g(4), word('drum')],
  'drum-free': [run(g(4), phone(t(0)), at('.app:not([data-off]) [aria-label="Tempo"] button:nth-child(2)'), phone(t(1)), at('.app:not([data-off]) [aria-label="Effects"] button:nth-child(2)')), run(word('drum'), pick('dSync'), at('[data-item="dSync"] [value="0"]'), pick('dOwn'), at('[data-item="dOwn"] [value="1"]'))],
  bloom: [run(own(2), g(1)), run(word('bloom'), word('harmony'))], stage: [run(own(2), press(.9, 12)), run(word('bloom'), press(.9, 12))], fine: [run(own(2), press(.7, 'line'), phone(t(2))), run(word('bloom'), press(.7, 'line'), pick('fine'))], also: [run(own(2), g(1), phone(t(3))), run(word('bloom'), word('harmony'), pick('also'))],
  menu: [p => p.locator('.app:not([data-off]) .bar button').last().click(), word('menu')], playing: [at('.app:not([data-off]) .main'), word('play')],
} }, fonts: { key: 'hikite.fonts none', saved: {}, ready: () => document.querySelector('.places') && document.fonts.check('27px test6') && getComputedStyle(document.documentElement).getPropertyValue('--made') !== '', screens: {
  sliders: [() => {}, () => {}], intensity: [phone(t(5)), pickOf('intensity')], bends: [phone(t(6)), pickOf('bends')], form: [phone(item('Form of a, g')), pickOf('form')], more: [g(1), part('more')], ap: [run(g(1), phone(t(2))), run(part('more'), pickOf('ap'))],
  mine: [heavy, heavier], deco: [g(2), part('deco')], ticked: [run(g(2), t(0), pause), run(part('deco'), at('.box'), pause)], mix: [run(g(2), item('Mix')), run(part('deco'), at('.wide'))], letter: [g(3), part('letter')], bar: [run(g(3), item('No bar'), pause), run(part('letter'), at('.forms button:nth-child(2)'), pause)],
  wrong: [g(4), part('wrong')], marked: [run(g(4), t(1), t(3)), run(part('wrong'), at('#ten button:nth-child(2)'), at('#ten button:nth-child(4)'))], page: [at('.app:not([data-off]) .black'), at('[data-key="page"]')], menu: [bar(2), at('[data-key="menu"]')], 'menu-mine': [run(heavy, bar(2)), run(heavier, at('[data-key="menu"]'))], copied: [bar(1), at('[data-key="link"]')],
} }, groove: { key: 'hikite.groove.fixedSong', saved: 1, ready: () => globalThis.__groovebox && document.querySelector('.shell'), screens: { // the drawing has one screen: it plays, and on a desktop the panel of synth is open
  play: [() => {}, async (p, w) => { await p.evaluate(() => { const v = globalThis.__vibes.find(x => x.name === 'Deep house'); globalThis.__groovebox.loadSong(globalThis.__vibeSong(v.id), v.start); }); if (w >= 900) await at('.deskrow[data-row="synth"]')(p); await at('#play')(p); }],
} } };

if (process.argv[1] === import.meta.filename) {
  mkdirSync(`${out}/drawing`, { recursive: true });
  const { key, saved, ready, screens } = SCREENS[id], server = await createServer({ configFile: false, root: `${import.meta.dirname}/../../../..`, logLevel: 'error', server: { port: 8098, watch: null }, optimizeDeps: { noDiscovery: true } }); await server.listen(); const site = `http://localhost:${server.httpServer.address().port}/`; // two runs side by side: each has its own port
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), jobs = widths.split(',').flatMap(w => themes.split(',').flatMap(m => Object.entries(screens).filter(([n]) => !only || only.split(',').includes(n)).map(([n, s]) => [+w, m, n, ...s])));
  const one = async ([w, theme, n, draw, act]) => {
    const [width, height] = SIZES[w], c = await b.newContext({ viewport: { width, height }, colorScheme: theme, hasTouch: w < 900, reducedMotion: 'reduce', serviceWorkers: 'block' }), d = await c.newPage(), a = await c.newPage(), say = e => console.log(w, theme, n, e);
    await d.setViewportSize({ width, height: height + STRIP }); /* a film is drawn without a graphics card here, and that takes seconds */ d.setDefaultTimeout(15000); a.setDefaultTimeout(15000);
    a.on('pageerror', e => say(e.message)); a.on('console', m => m.type() === 'error' && say(m.text())); a.on('request', r => { if (/^http/.test(r.url()) && !r.url().startsWith(site)) say(`asks ${r.url()}`); });
    await a.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [key, JSON.stringify(saved)]);
    const approved = `${import.meta.dirname}/../../../approved/groove-${w}-${theme}.png`, kept = id === 'groove' && existsSync(approved) ? approved : `${out}/drawing/${n}-${w}-${theme}.png`, fresh = !existsSync(kept);
    await Promise.all([fresh && d.goto(`${DRAWING}?look&mode=${theme}#${id}`), a.goto(`${site}.apps/${id}/index.html`)]);
    await a.waitForFunction(ready, null, { timeout: 20000 });
    for (const [p, f, who] of [...(fresh ? [[d, draw, 'drawing']] : []), [a, act, 'app']]) try { await f(p, w); } catch (e) { say(`${who}: ${e.message.split('\n').slice(0, 3).join(' ')}`); }
    await a.waitForTimeout(1200);
    if (fresh) writeFileSync(kept, await d.screenshot({ clip: { x: 0, y: STRIP, width, height } }));
    const [x, y] = [readFileSync(kept), await a.screenshot()].map(i => i.toString('base64'));
    await d.goto('about:blank'); await d.setViewportSize({ width: width * 2 + 12, height }); await d.setContent(`<body style="margin:0;display:flex;gap:12px;background:#f0f">${[x, y].map(i => `<img width="${width}" src="data:image/png;base64,${i}">`).join('')}`);
    await d.screenshot({ path: `${out}/${n}-${w}-${theme}.jpg`, type: 'jpeg', quality: 78 }); await c.close();
  };
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift());) try { await one(j); } catch (e) { console.log(j.slice(0, 3).join(' '), e.message.split('\n')[0]); } }));
  await b.close(); await server.close();
}
