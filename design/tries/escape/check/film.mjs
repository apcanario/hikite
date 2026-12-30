// every press, one after the other, with the real movement; and frames of the movement
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import { mkdirSync } from 'fs'; mkdirSync('film', { recursive: true }); const b = await chromium.launch();
for (const [w, h, th] of [[390, 844, 'light'], [1440, 900, 'dark']]) (await Promise.resolve());
await Promise.all([[390, 844, 'light'], [1440, 900, 'dark']].map(async ([w, h, th]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: th, hasTouch: w < 900 }), p = await c.newPage(), log = []; p.on('pageerror', e => log.push('ERR ' + e.message));
  
  // the frames
  const film = async (name, hash, sel) => { const q = await c.newPage(); await q.goto(`http://localhost:8099/design/tries/escape/index.html#${hash}`); await q.waitForTimeout(1500); await q.evaluate(() => { document.getAnimations().forEach(a => a.finish?.()); }); await q.evaluate(() => document.addEventListener('click', () => setTimeout(() => { document.body.offsetWidth; document.getAnimations().forEach(a => a instanceof CSSTransition && a.pause()); })));  await q.locator(sel).first().click({ noWaitAfter: true });
    for (const [i, t] of [130, 270, 420].entries()) { await q.evaluate(t => document.getAnimations().forEach(a => { if (a instanceof CSSTransition) { a.pause(); a.currentTime = t; } }), t); await q.screenshot({ path: `film/${name}-${w}-${i}.png` }); } await q.close(); };
  await film('start', 'first', '.go'); await film('see', 'playing', '.see'); await film('sounds', w < 900 ? 'playing' : 'playing', w < 900 ? '.to-sounds' : '.bars.key'); await film('breathe', 'playing', '[data-mode=breathe], [value=breathe]'); await film('back', 'playing', '.esc .back');
  await c.close(); }));
await b.close();
