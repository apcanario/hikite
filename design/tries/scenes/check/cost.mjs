// Milliseconds for one picture of each scene, at two pixels for a px, the processor slowed four times. In the root of the repo:
//   node design/tries/scenes/check/cost.mjs             all eleven at 390 x 844
//   node design/tries/scenes/check/cost.mjs wave,river 1440 900
// Each picture is read back, so that the canvas has truly drawn it; the first 30 only warm the code. Five series of 20: the middle one, then the quickest and the slowest. If Playwright does not find its browser: CHROME=/path/to/chromium
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { SCENES } from '../../../../kit/scenes/index.js';

const folder = join(import.meta.dirname, '../../../../kit/scenes'), only = process.argv[2]?.split(',') ?? Object.keys(SCENES), w = +(process.argv[3] ?? 390), h = +(process.argv[4] ?? 844);
const server = createServer((q, r) => { try { r.setHeader('content-type', q.url === '/' ? 'text/html' : 'text/javascript'); r.end(q.url === '/' ? '<!doctype html><title>cost</title>' : readFileSync(join(folder, q.url))); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage(); await p.goto(`http://localhost:${server.address().port}/`); await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
for (const id of only) console.log(id.padEnd(9), await p.evaluate(async ([id, w, h]) => {
  const { SCENES } = await import('./index.js'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), all = []; c.width = w * 2; c.height = h * 2; g.scale(2, 2); let t = 0;
  for (let i = 0; i < 130; i++) { if (i >= 30 && (i - 30) % 20 === 0) { if (i > 30) all.push((performance.now() - t) / 20); t = performance.now(); } SCENES[id](g, { w, h, t: 50 + i / 30, big: '#0b3558', T: ['#14476f', '#2f7fae', '#46a5a9', '#9fe0dd'], sun: '#6df0b8' }); g.getImageData(0, 0, 1, 1); }
  all.push((performance.now() - t) / 20); all.sort((a, b) => a - b); return `${all[2].toFixed(1)} (${all[0].toFixed(1)} to ${all[4].toFixed(1)})`;
}, [id, w, h]));
await b.close(); server.close();
