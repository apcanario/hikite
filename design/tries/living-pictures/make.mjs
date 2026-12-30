// The pictures, the films and the numbers of this folder, from the one-file page's own code. In the root of the repo:
//   node design/tries/living-pictures/make.mjs time    (or: time wave)  the time of a frame at 390 px, with the CPU slowed four times
//   node design/tries/living-pictures/make.mjs check   every button at 390 and 1440 px, the still frame with less motion, no mark cut off
//   node design/tries/living-pictures/make.mjs jumps   looks for a mark that comes or goes at once: each 1/30 s of two minutes against the next one
//   node design/tries/living-pictures/make.mjs sheet   pictures/sheet.jpg, for a phone
//   node design/tries/living-pictures/make.mjs films   films/<picture>.mp4: 10 s, 30 pictures a second, drawn one by one and packed by ffmpeg (H.264)
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const here = import.meta.dirname, root = join(here, '../../..'), what = process.argv[2] ?? 'time', type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { try { const f = join(root, decodeURIComponent(q.url.split('?')[0])); r.setHeader('content-type', type[extname(f)] ?? 'application/octet-stream'); r.end(readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const base = `http://localhost:${server.address().port}/design/tries/living-pictures/`, browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const open = async (w, h, scale, hash = '', o = {}) => { const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, ...o }); p.on('pageerror', e => { throw e; }); await p.goto(`${base}index.html${hash}`); await p.evaluate(() => document.fonts.ready); return p; };
const IDS = ['time', 'jumps'].includes(process.argv[2]) && process.argv[3] ? [process.argv[3]] : ['wave', 'aurora', 'mountain', 'river', 'whirl'], NAME = { wave: 'wave', aurora: 'aurora', mountain: 'sun', river: 'river', whirl: 'whirl' };

if (what === 'time') { // ../scenes/check/cost.mjs measures all eleven scenes in one way
  const p = await open(390, 844, 2); await p.evaluate(() => window.living.stop()); const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  console.log('milliseconds for one frame, 390 x 844 at twice the pixels, CPU slowed 4 times, no graphics card; the last dot is read back, so that the drawing is done');
  for (const id of IDS) for (const [name, fx] of [['plain', {}], ['all effects', { thick: true, dense: true, grain: true }]]) {
    const all = await p.evaluate(async ([id, fx]) => {
      const { paint, colours } = await import('./living.js'), c = document.querySelector('canvas'); c.width = 780; c.height = 1688; const g = c.getContext('2d'), C = colours(c), out = [];
      for (let i = 0; i < 70; i++) { const a = performance.now(); g.setTransform(2, 0, 0, 2, 0, 0); paint(g, { picture: id, accent: true, ...fx }, C, { w: 390, h: 844 }, 40 + i / 30, 2); g.getImageData(0, 0, 1, 1); if (i > 9) out.push(performance.now() - a); if (i % 10 === 0) await new Promise(r => setTimeout(r)); }
      return out.sort((a, b) => a - b); }, [id, fx]);
    console.log(`${id.padEnd(9)} ${name.padEnd(12)} middle ${all[30].toFixed(1)}   95 of 100 under ${all[56].toFixed(1)}`);
  }
  for (const id of IDS) { const q = await open(390, 844, 2, `#${id}:stone:dark`), s = await q.context().newCDPSession(q); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const n = await q.evaluate(() => new Promise(r => { let n = 0, a = 0; const f = now => { n++; if (now - a > 3000) r(n / (now - a) * 1000); else requestAnimationFrame(f); }; setTimeout(() => { a = performance.now(); requestAnimationFrame(f); }, 4000); })); console.log(`${id.padEnd(9)} in the page: ${n.toFixed(0)} pictures a second, at ${await q.evaluate(() => window.living.state.ratio)} dots for a px`); await q.close(); }
}
if (what === 'check') {
  const bad = [], say = (ok, s) => { console.log(`${ok ? 'yes' : 'NO '} ${s}`); if (!ok) bad.push(s); }, dots = p => p.evaluate(() => document.querySelector('canvas').toDataURL());
  await Promise.all([[390, 844], [1440, 900], [320, 560], [1024, 540]].map(async ([w, h]) => {
    const p = await open(w, h, 1, '#wave:stone:light'), seen = new Set();
    for (const b of await p.locator('fieldset button').all()) { await b.click(); await p.waitForTimeout(760); const v = await b.getAttribute('value'); if (!['wave', 'stone', 'light', 'fast'].includes(v)) seen.add(await dots(p)); }
    say(seen.size === 11, `${w} x ${h}: each of the buttons changes the picture`);
    const low = await p.evaluate(() => [...document.querySelectorAll('fieldset button')].map(b => b.getBoundingClientRect()).filter(r => r.height < (innerWidth < 900 ? 44 : 36) || r.right > innerWidth + .5 || r.left < 0 || r.width < 44).length); say(!low, `${w} x ${h}: no button is too small or outside`);
    say(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), `${w} x ${h}: the page fits the window`); await p.close();
  }));
  await Promise.all(IDS.map(async id => {
    const p = await open(390, 844, 1, `#${id}`), a = await dots(p); await p.waitForTimeout(900); say(a !== await dots(p), `${id}: moves`); await p.close();
    const q = await open(390, 844, 1, `#${id}`, { reducedMotion: 'reduce' }), b = await dots(q); await q.waitForTimeout(900); say(b === await dots(q) && !await q.evaluate(() => window.living.state.moves), `${id}: stands still with less motion`); await q.locator('[value="dusk"]').click(); say(b !== await dots(q) && !await q.evaluate(() => window.living.state.moves), `${id}: still, and a palette changes at once`); await q.close();
  }));
  // a second press in the middle of a slide: the right edge keeps what it had until the new edge comes
  const p = await open(390, 844, 1, '#river:stone:light');
  const jump = await p.evaluate(async () => { const c = document.querySelector('canvas'), sum = () => { const d = c.getContext('2d').getImageData(384, 0, 6, 600).data; let s = 0; for (let i = 2; i < d.length; i += 4) s += d[i] - d[i - 2]; return s / d.length * 4; }, a = sum(), wait = ms => new Promise(r => setTimeout(r, ms)); document.querySelector('[value="indigo"]').click(); await wait(50); document.querySelector('[value="dusk"]').click(); await wait(50); return Math.abs(sum() - a); });
  say(jump < 4, `a second press takes over in the middle of a slide (${jump.toFixed(1)})`);
  if (bad.length) process.exitCode = 1;
}
if (what === 'jumps') await Promise.all(IDS.map(async id => {
  const p = await open(390, 700, 1, `#${id}:stone:light`); await p.evaluate(() => window.living.stop());
  // a jump: a small field that changes much more in one picture than in the one before and the one after
  const [top, when] = await p.evaluate(async id => {
    const { paint, colours } = await import('./living.js'), c = document.createElement('canvas'); c.width = 390; c.height = 700; const g = c.getContext('2d', { willReadFrequently: true }), C = colours(document.querySelector('canvas')); let was = null, d1 = null, d2 = null, top = 0, when = 0;
    for (let i = 0; i < 3600; i++) { paint(g, { picture: id, accent: true }, C, { w: 390, h: 700 }, 40 + i / 30, 1); const d = g.getImageData(0, 0, 390, 700).data, sum = new Float64Array(33 * 59);
      if (was) { for (let y = 0; y < 700; y += 2) for (let x = 0; x < 390; x += 2) { const k = (y * 390 + x) * 4; sum[(y / 12 | 0) * 33 + (x / 12 | 0)] += Math.max(Math.abs(d[k] - was[k]), Math.abs(d[k + 1] - was[k + 1]), Math.abs(d[k + 2] - was[k + 2])) / 36; }
        if (d2) for (let q = 0; q < sum.length; q++) { const z = d1[q] - Math.max(d2[q], sum[q]); if (z > top) { top = z; when = 40 + (i - 1) / 30; } } d2 = d1; d1 = sum; } was = d; if (i % 60 === 0) await new Promise(r => setTimeout(r)); }
    return [top, when]; }, id);
  console.log(`${id.padEnd(9)} two minutes, the largest jump of a small field: ${top.toFixed(1)} of 255, at ${when.toFixed(2)} s`); if (top > 40) process.exitCode = 1; await p.close();
}));
if (what === 'films') {
  mkdirSync(join(here, 'films'), { recursive: true });
  const LOOK = { wave: ['indigo', 'light', { grain: true }], aurora: ['indigo', 'dark', {}], mountain: ['dusk', 'light', {}], river: ['stone', 'light', {}], whirl: ['indigo', 'dark', {}] }, wanted = process.argv[3] ? process.argv[3].split(',') : IDS;
  const film = async id => {
    const [palette, mode, fx] = LOOK[id], p = await open(390, 844, 1, `#${id}:${palette}:${mode}`); await p.evaluate(() => window.living.stop());
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'slow', '-crf', { whirl: '30', wave: '31', river: '29' }[id] ?? '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(here, 'films', `${id}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < 300; i += 10) for (const s of await p.evaluate(async ([id, fx, i]) => {
      const { paint, colours } = await import('./living.js'), c = document.querySelector('canvas'); if (!i) { c.width = 720; c.height = 1560; } const g = c.getContext('2d'), C = colours(c), out = [];
      for (let k = i; k < i + 10; k++) { g.setTransform(720 / 390, 0, 0, 720 / 390, 0, 0); paint(g, { picture: id, accent: true, ...fx }, C, { w: 390, h: 845 }, 40 + k / 30, 720 / 390); out.push(c.toDataURL('image/jpeg', .95).split(',')[1]); } return out; }, [id, fx, i])) if (!ff.stdin.write(Buffer.from(s, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise((r, no) => ff.on('close', c => c ? no(new Error(`ffmpeg ${c}`)) : r())); await p.close(); console.log(`${id}.mp4`);
  };
  const queue = [...wanted]; await Promise.all(Array.from({ length: Math.max(1, Math.min(3, availableParallelism() - 1)) }, async () => { while (queue.length) await film(queue.shift()); }));
}
if (what === 'sheet') {
  mkdirSync(join(here, 'pictures'), { recursive: true });
  const shot = async (w, h, hash) => { const p = await open(w, h, w > 1000 ? 1 : 2, hash, { reducedMotion: 'reduce' }); const b = await p.screenshot({ type: 'jpeg', quality: 90 }); await p.close(); return `data:image/jpeg;base64,${b.toString('base64')}`; };
  const [phone1, phone2, desk1, desk2] = await Promise.all([shot(390, 844, '#wave:stone:light'), shot(390, 844, '#river:indigo:dark'), shot(1440, 900, '#wave:indigo:light'), shot(1440, 900, '#whirl:stone:dark')]);
  const p = await open(540, 900, 2); await p.evaluate(() => window.living.stop());
  await p.evaluate(async ({ IDS, NAME, phone1, phone2, desk1, desk2 }) => {
    const { paint, colours } = await import('./living.js'); document.body.innerHTML = ''; document.documentElement.dataset.mode = 'light'; document.documentElement.style.height = document.body.style.height = 'auto';
    const css = document.createElement('style'); css.textContent = 'body{padding:16px;width:540px} h2{font-weight:300;font-size:24px;letter-spacing:-.03em;margin:26px 0 10px} h2:first-child{margin-top:0} .r{display:grid;gap:8px;margin-bottom:8px} figure{margin:0} canvas,img{display:block;width:100%} figcaption{padding:5px 0 3px;font-size:13px;color:var(--soft)}'; document.head.append(css);
    const head = s => { const h = document.createElement('h2'); h.textContent = s; document.body.append(h); }, row = n => { const d = document.createElement('div'); d.className = 'r'; d.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; document.body.append(d); return d; };
    const put = (r, said, el) => { const f = document.createElement('figure'), c = document.createElement('figcaption'); c.textContent = said; f.append(el); if (said) f.append(c); r.append(f); };
    const pic = (r, said, id, palette, mode, fx = {}, w = 390, h = 700, t = 40) => { const c = document.createElement('canvas'); c.className = 'lp'; c.dataset.palette = palette; c.style.colorScheme = mode; put(r, said, c); const k = r.firstChild.clientWidth * 2 / w; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); paint(g, { picture: id, accent: true, ...fx }, colours(c), { w, h }, t, k); };
    const img = src => { const i = new Image(); i.src = src; return i; };
    head('Living pictures, five'); let r = row(2); pic(r, 'wave, indigo, with grain', 'wave', 'indigo', 'light', { grain: true }); pic(r, 'aurora, indigo, dark', 'aurora', 'indigo', 'dark'); r = row(3); pic(r, 'sun, dusk', 'mountain', 'dusk', 'light'); pic(r, 'river, stone', 'river', 'stone', 'light'); pic(r, 'whirl, stone, dark', 'whirl', 'stone', 'dark');
    head('Three palettes, light and dark'); for (const pal of ['stone', 'indigo', 'dusk']) for (const mode of ['light', 'dark']) { r = row(5); for (const id of IDS) pic(r, '', id, pal, mode, {}, 390, 560); }
    head('The effects, the same in each'); r = row(5); for (const [n, fx] of [['none', {}], ['thicker', { thick: true }], ['denser', { dense: true }], ['grain', { grain: true }], ['no accent', { accent: false }]]) pic(r, n, 'wave', 'indigo', 'dark', fx, 390, 560); r = row(5); for (const [n, fx] of [['none', {}], ['thicker', { thick: true }], ['denser', { dense: true }], ['grain', { grain: true }], ['no accent', { accent: false }]]) pic(r, n, 'river', 'stone', 'light', fx, 390, 560);
    head('The water runs, the wave stands: 0, 2, 4, 6 seconds'); r = row(4); for (const s of [0, 2, 4, 6]) pic(r, '', 'wave', 'stone', 'light', {}, 390, 560, 40 + s);
    head('The page to press'); r = row(2); put(r, '390 px', img(phone1)); put(r, '390 px, dark', img(phone2)); r = row(1); put(r, '1440 px', img(desk1)); put(r, '1440 px, dark', img(desk2));
    head('Wide, 1440 by 900'); r = row(3); for (const id of ['aurora', 'mountain', 'river']) pic(r, NAME[id], id, 'indigo', 'light', {}, 1440, 900); await Promise.all([...document.images].map(i => i.decode()));
  }, { IDS, NAME, phone1, phone2, desk1, desk2 });
  const size = await p.evaluate(() => document.body.offsetHeight * 2); if (size > 8000) throw new Error(`the sheet is ${size} px high`);
  await p.locator('body').screenshot({ path: join(here, 'pictures/sheet.jpg'), type: 'jpeg', quality: 86 }); console.log(`sheet.jpg, 1080 x ${size}`);
}
await browser.close(); server.close();
