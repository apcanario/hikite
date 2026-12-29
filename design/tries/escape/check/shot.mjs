// node shot.mjs out w h theme hash,hash...
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, theme, list, dpr = 1] = process.argv.slice(2), b = await chromium.launch();
await Promise.all(list.split(',').map(async x => { const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, colorScheme: theme, hasTouch: +w < 900 }), p = await c.newPage(); p.on('pageerror', e => console.log(x, 'ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(x, m.text())); await p.goto(`http://localhost:8099/design/tries/escape/index.html#${x}`); await p.waitForTimeout(3200); await p.screenshot({ path: `${out}/${w}-${theme}-${x.replace(':', '_')}.png` }); }));
await b.close();
