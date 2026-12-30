// The one-file page, opened with no server, at 390 and 1440 px: each of the eleven scenes is pressed in the settings, in the light and in the dark, and moves; it stands still with less motion; the title over it keeps its contrast; the page asks for nothing. In the root of the repo: node design/tries/escape/check/scenes.mjs (CHROME=/path/to/chromium)
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { SCENES } from '../../../../kit/scenes/index.js';

const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), U = pathToFileURL(join(import.meta.dirname, '../escape-one-file.html')).href; let bad = 0; const say = (ok, s) => { console.log(ok ? 'ok ' : 'NO ', s); if (!ok) { bad++; process.exitCode = 1; } };
const dots = p => p.evaluate(() => { const c = document.querySelector('.scene'), d = new Int32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer); let h = 0; for (let i = 0; i < d.length; i += 3) h = Math.imul(h, 31) + d[i] | 0; return h; });
const jobs = []; for (const [width, height] of [[390, 844], [1440, 900]]) for (const colorScheme of ['light', 'dark']) for (const reducedMotion of ['no-preference', 'reduce']) jobs.push([width, height, colorScheme, reducedMotion]);
const walk = async ([width, height, colorScheme, reducedMotion]) => {
  const p = await b.newPage({ viewport: { width, height }, colorScheme, reducedMotion }), name = `${width} ${colorScheme}${reducedMotion === 'reduce' ? ', less motion' : ''}`, wrong = [], asked = [], seen = new Set(); p.on('pageerror', e => wrong.push(String(e))); p.on('request', r => { if (/^https?:/.test(r.url())) asked.push(r.url()); });
  await p.goto(U + '#settings:scene'); await p.waitForTimeout(700);
  for (const id of Object.keys(SCENES)) {
    const key = p.locator(`[data-pick=scene][value=${id}]`); await key.click(); await p.waitForTimeout(1150); const box = await key.boundingBox(), a = await dots(p); await p.waitForTimeout(300); const moved = a !== await dots(p);
    if (await key.getAttribute('aria-checked') !== 'true') wrong.push(`${id}: not chosen`); if (box.height < 44) wrong.push(`${id}: ${box.height} px high`); if (moved !== (reducedMotion !== 'reduce')) wrong.push(`${id}: ${moved ? 'moves' : 'stands still'}`); seen.add(a);
  }
  say(!wrong.length && !asked.length && seen.size === 11, `${name}: eleven scenes ${wrong} ${asked}`); await p.close();
};
// the title over the faint scene, at the worst point
const title = async colorScheme => { const p = await b.newPage({ viewport: { width: 390, height: 844 }, colorScheme }); for (const id of Object.keys(SCENES)) for (const mood of ['calm', 'sleep']) {
  await p.goto(`${U}?scene=${id}#playing:${mood}`); await p.waitForTimeout(700); const word = await p.evaluate(() => ['.title h1', '.title small'].map(q => { const e = document.querySelector(q), c = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number); return c; })), box = await p.locator('.title').boundingBox(); await p.addStyleTag({ content: '.title * { color: transparent !important }' });
  const pic = (await p.screenshot({ clip: { x: box.x + 2, y: box.y + 2, width: box.width - 4, height: box.height - 4 } })).toString('base64'), worst = await p.evaluate(async ([pic, word]) => { const i = new Image(); i.src = 'data:image/png;base64,' + pic; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, L = (...c) => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); let lo = 1, hi = 0; for (let k = 0; k < d.length; k += 4) { const l = L(d[k], d[k + 1], d[k + 2]); lo = Math.min(lo, l); hi = Math.max(hi, l); } return word.map(w => { const l = L(...w); return Math.min(...[lo, hi].map(x => (Math.max(x, l) + .05) / (Math.min(x, l) + .05))); }); }, [pic, word]);
  low[0] = Math.min(low[0], worst[0]); low[1] = Math.min(low[1], worst[1]); } await p.close(); }, low = [99, 99];
await Promise.all([jobs, ['light', 'dark']].map((list, i) => i ? list.reduce((a, m) => a.then(() => title(m)), Promise.resolve()) : Promise.all([0, 1].map(async () => { while (jobs.length) await walk(jobs.shift()); }))));
say(low[0] >= 4.5 && low[1] >= 4.5, `390: contrast at the worst point of all scenes, title ${low[0].toFixed(1)}, the line under it ${low[1].toFixed(1)}`); await b.close(); console.log(bad ? `${bad} wrong` : 'all right');
