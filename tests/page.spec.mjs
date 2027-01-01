// The built page in Chromium. Yours: write a test here for each thing that a person can do.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { checkTheme, resolveConfig, serve, verifySite } from 'toolkit/verify';
import { build } from 'vite';
import { DOORS, FORMATS, LINES } from '../kit/planned.ts';
import { pairs } from '../kit/shown.ts';
import { find } from '../kit/tools.mjs';
import { buildTools } from '../tools/site.mjs';

// A picture is taken two frames after it is asked for. The rule `motion` of the pack takes its first one at once after a new size of the window, and in about 1 of 50 looks the pop-up of that time was open
// and in its place, but not painted yet: "the screen changed". The pack compares the same two pictures as before. Out again when the pack waits itself (item 152).
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage(), all = Object.getPrototypeOf(page), own = all.screenshot;
  await page.close();
  if (own.drawn) return;
  all.screenshot = async function (...how) { await this.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok())))); return own.apply(this, how); };
  all.screenshot.drawn = true;
});

// The rule pack, five widths in both themes. A rule that finds nothing to read is red, unless `allowEmpty` names it: put it in
// when the page has no such thing, take it out when it has. verify-report.json says which rule was red, and where.
// `rhythm`: the page and what lies over it, the menu, are boxes of their own, and all words of each are measured. On a fresh device the note of the first visit
// stands in the page itself, at its foot (HK-70), so its words are measured with those of the page.
// The pages of the pairs (item 21) are their tool with other words. The pack reads one of each kind of page, that of pictures and that of kit/pages.ts;
// tests/pairs.test.mjs reads what all of them say. The list of pairs says which pages those are, and no pattern of a name: two tools have "-to-" in theirs.
const PAIRS = pairs(find('.')).map(p => `${p.path}index.html`), KEPT = ['pictures/heic-to-jpg/index.html', 'pdf-to-pictures/pdf-to-jpg/index.html'];
const BUILT = existsSync('dist') ? readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.html')).sort() : [];
// An app of create in the look of hikite is a screen and no page of words: it goes through the whole pack too, in a test of its own below, which names what is meant there.
const APPS = ['chords/index.html', 'escape/index.html', 'fonts/index.html', 'groove/index.html', 'poster/index.html', 'video/index.html'];
const PACK = BUILT.length ? BUILT.filter(f => !APPS.includes(f) && (!PAIRS.includes(f) || KEPT.includes(f))).map(f => '/' + f.replace(/(^|\/)index\.html$/, '$1')) : undefined;
test('the pack leaves out the pages of the pairs and no other page, but for one of each kind', () => {
  expect(BUILT.filter(f => PAIRS.includes(f)).length, 'each pair is built').toBe(PAIRS.length);
  expect(BUILT.length - PACK.length).toBe(PAIRS.length - KEPT.length + APPS.length);
  expect(APPS.filter(a => !BUILT.includes(a)), 'and the apps, which have their own test').toEqual([]);
});
verifySite({ base: 'dist', pages: PACK, rhythm: ['body:not(.house)', '.house > header', '.house > main', '#menu'], allowEmpty: ['images', 'diagram', 'shots', 'cover', 'measure'] });
// What the approved drawing of escape has on purpose (design/tries/escape/). Each line is one rule and one place; any other finding of the pack is red.
const MEANT = [
  ['overflow', /^div#moods scrolls sideways/, 'the moods stand in one row that scrolls on a phone'],
  ['clipped', /^div#moods > button\.raise[^:]*: "(Energy|Mystic|Sleep)" runs out of main/, 'the same row: the edge cuts the last one, so that one sees that there is more'],
  ['rhythm', /^h1#title > span\.plate .* and p#sub > span\.plate .*: -[0-2]\.\d px apart/, 'the scale stands close under the title'],
  ['rhythm', /^button#ding > span > span\.plate .* and button#ding > i\.hit > span\.d /, 'the plate of a note lies over the letter, and is shut'],
  ['rhythm', /^button#go > span > span\.pause > span .* and button#go > span > span\.start > span /, 'Start lies over Pause, as a door'],
  ['rhythm', /^(main > header > span\.wm|div#moods > button|div#mode > button|div#amb > button|button#eye > span\.word).* and (div#moods > button|div#mode > button|div#amb > button).*: (a rule 0\.0 px from a line of text|[01]\.0 px apart)/, 'fields that meet, with a line between them (DESIGN.md)'],
  ['targets', /^main > div > button\.shut\.pull .* is 32 x 32 px/, 'on a desktop the pull is a sign and takes no touch: the whole opening does'],
];
// The same for poster (design/tries/apps/).
const MEANT_POSTER = [
  ['overflow', /^div#panel > .* > div\.lane > div\.run scrolls sideways/, 'the moods stand in one row that scrolls on a phone, with an arrow at its end'],
  ['clipped', /^div#panel > .* > button\.tile > span\.words > span\.fit\.name: "[A-Z][a-z ]+" runs out of .* > div\.lane, which clips it/, 'the same row: what is not in sight, or only in part'],
  ['rhythm', /^div#app > div\.app > div\.locks > button\.lock > span\.top > span\.fit "\w+" and .* > span\.fit\.val .*: 0\.\d px apart/, 'the name of a part and what it is now are one label'],
];
// The same for chords.
const MEANT_CHORDS = [
  ['overflow', /^div#panel > div\.lane > div\.names\.panel scrolls sideways/, 'the names of what a group holds stand in one row that scrolls on a phone, with an arrow at its end'],
  ['clipped', /^div#panel > div\.lane > div\.names\.panel > button: "[A-Z][a-z ]+" runs out of div#panel > div\.lane, which clips it/, 'the same row: what is not in sight, or only in part'],
  ['rhythm', /^(div#panel > div\.lane > div\.names\.panel > button|main\.places > div > h1|button#part-1|div#tabsL > button) "[\w ]+" and (button#part-1|div#tabsL > button) "\w+": (a rule 0\.0 px from a line of text|0\.0 px apart)/, 'fields that meet, with a line between them (DESIGN.md)'],
  ['rhythm', /^button#play > span\.calm > span "Stop" and button#play > span\.full > span "Start"/, 'Start lies over Stop, as a door'],
  ['targets', /^main\.places > div > button "Open Bloom" is 32 x 32 px/, 'on a desktop the pull is a sign: 46 px round it take the press, and Bloom has its own field'],
  ['targets', /^main\.places > div > div\.front > div > button "Trigger point \d" is 24 x 24 px/, 'a mark for the keys alone: the picture under it takes the finger, and the nearest point', 0],
];
// The same for fonts.
const MEANT_FONTS = [
  ['overflow', /^main\.places > .*div\.lane > div\.names\.run scrolls sideways/, 'the tests, the sliders and on a small phone the groups stand in one row that scrolls, with an arrow at its end'],
  ['clipped', /^(main\.places > .*div\.names\.run > button|div#tests > button > span\.face): "[A-Za-z][\w ,?]*" runs out of main\.places > .*div\.lane, which clips it/, 'the same rows: what is not in sight, or only in part'],
  ['rhythm', /^main\.places > .*(h1|button) "[\w ,]+" and main\.places > .*div\.names\.run > button "[\w ,]+": (a rule 0\.0 px from a line of text|0\.0 px apart)/, 'fields that meet, with a line between them (DESIGN.md)'],
  ['rhythm', /^main\.places > .*div\.ag > .*button "g, two storeys" and button#save > span "Save TTF"/, 'in a low window the column of the sliders goes on behind the foot, and scrolls'],
];
// The same for groove (design/tries/os/groove.html).
const MEANT_GROOVE = [
  ['overflow', /^div#app > div\.shell[^ ]* > nav\.tabs scrolls sideways/, 'the views stand in one row that scrolls on a phone, with an arrow at its end'],
  ['clipped', /^div#app > div\.shell[^ ]* > nav\.tabs > button\.tab[^ ]* > span: "[A-Z][\w ]+" runs out of /, 'the same row: what is not in sight, or only in part'],
  ['rhythm', /> button\.(sec|sec\.playing) > b "[A-D]" and .* > button\.(sec|sec\.playing) > span "\w+": /, 'the letter of a section and its name are one label, as in the drawing'],
  ['rhythm', /> button\.(tile\.now-tile|rowhead\.deskrow) > b > span\.nm "[\w ]+" and .* > button\.(tile\.now-tile|rowhead\.deskrow) > span "[^"]+": /, 'the name of an instrument and what it plays are one label, as in the drawing'],
  ['rhythm', /> div\.feels > button\.chip[^ ]* "\w+" and .* > div\.feels > button\.chip[^ ]* "\w+": /, 'fields that meet, with a line between them (DESIGN.md)'],
];
// The same for video.
const MEANT_VIDEO = [
  ['rhythm', /^main#app > div > button\.main > span\.under > span "Play" and main#app > div > button\.main > span\.over > span "Play"/, 'the word of the main action stands on the fill and under it, at one place, so it can be read at the edge of the fill'],
  ['overflow', /^main#app > .*div\.(names|chips) scrolls sideways/, 'the scenes, and on a small phone the groups, stand in one row that scrolls, with an arrow at its end'],
  ['clipped', /^main#app > .*div\.(names|chips) > button: "[A-Z][a-z ]+" runs out of main#app > div(\.lane| > div\.fill > div\.ctl\.ctl-steps), which clips it/, 'the same rows: what is not in sight, or only in part'],
  ['rhythm', /^main#app > (div > strong\.sf-name|div > button|div\.lane > div\.names > button|div > div\.fill > div\.ctl\.ctl-steps > div\.chips > button) "[\w ]+" and main#app > (div\.lane > div\.names|div > div\.fill > div\.ctl\.ctl-steps > div\.chips) > button "[\w ]+": (a rule 0\.0 px from a line of text|0\.0 px apart)/, 'fields that meet, with a line between them (DESIGN.md)'],
];
/** The pack looks at poster when the poster and the small ones in the moods are drawn, after the start, and for the rule that compares two pictures after each other width of the window too: that is work, and no movement. */
const drawn = browser => {
  const settle = async p => {
    await p.waitForFunction(() => window.__rstr?.app?.stage() && document.querySelector('[data-testid=export]:enabled')); await p.evaluate(() => window.__rstr.idle(300000));
    await expect.poll(async () => { const was = await p.screenshot(); await p.waitForTimeout(250); return was.equals(await p.screenshot()); }).toBe(true);
  };
  const waits = (p, second) => {
    for (const does of second ? ['goto', 'setViewportSize'] : ['goto']) { const own = p[does].bind(p); p[does] = async (...a) => { const r = await own(...a); await settle(p); return r; }; }
    const its = p.context(); p.context = () => from(its, true); // that rule opens a second page by way of the first one
    return p;
  };
  const GIVES = { newPage: waits, newContext: (o, second) => from(o, second), browser: (o, second) => from(o, second) };
  const from = (o, second = false) => new Proxy(o, { get: (t, k) => typeof t[k] !== 'function' ? t[k] : (...a) => { const r = t[k](...a), f = GIVES[k]; return f ? r instanceof Promise ? r.then(x => f(x, second)) : f(r, second) : r; } });
  return from(browser);
};
// Poster is drawn again at each width, so its widths go in three parts, for the machine of the gate is slow: each part runs all rules, and together they have every width.
const WIDTHS = resolveConfig({ base: 'dist', pages: [] }).widths, PARTS = { poster: [[' in a narrow window', WIDTHS.slice(0, 2)], [' in a middle window', WIDTHS.slice(2, 4)], [' in a wide window', WIDTHS.slice(4)]] };
for (const [app, meant] of [['escape', MEANT], ['poster', MEANT_POSTER], ['video', MEANT_VIDEO], ['chords', MEANT_CHORDS], ['fonts', MEANT_FONTS], ['groove', MEANT_GROOVE]]) for (const [part, widths] of PARTS[app] ?? [['', WIDTHS]]) for (const theme of ['light', 'dark']) test(`the rule pack on ${app}${part}, with what is meant there: ${theme}`, async ({ browser }) => {
  const site = await serve('dist');
  try {
    const r = await checkTheme(app === 'poster' ? drawn(browser) : browser, site.origin, `/${app}/`, resolveConfig({ base: 'dist', rhythm: ['body'], widths }), theme);
    expect(r.examined.contrast + r.examined.overflow).toBeGreaterThan(20);
    expect(r.findings.filter(f => !meant.some(([rule, says, , from = 900]) => f.rule === rule && says.test(f.detail) && (rule !== 'targets' || f.width >= from)))).toEqual([]);
  } finally { site.close(); }
});
// The four homes go through the whole pack once more, as a person sees them after the first time: with the filled field in the place of the note. hikiteOS starts with its doors closed (HK-70), so each of its doors is read open too.
for (const path of ['/', '/#converter', '/#editor', '/#create', '/converter.html', '/editor.html', '/create.html']) for (const theme of ['light', 'dark']) test(`the rule pack with the note closed before: ${path} ${theme}`, async ({ browser }) => {
  const site = await serve('dist');
  try {
    const r = await checkTheme({ newContext: async o => known(await browser.newContext(o)) }, site.origin, path, resolveConfig({ base: 'dist' }), theme);
    expect(r.findings.map(f => `${f.rule} [${f.width ?? '-'}] ${f.detail}`)).toEqual([]);
    expect(r.examined.contrast, 'the words of the page are read, and not only two').toBeGreaterThan(30); // at five widths
  } finally { site.close(); }
});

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
      for (const home of HOMES.slice(1)) { await page.goto(`${site.origin}/${home}.html`); await expect(page.locator('main .row').first(), `${home} with no network`).toBeVisible(); }
      expect(bad, 'with no network').toEqual([]);
    } finally { await context.close(); site.close(); }
  });
}

test('no two things of a page have the same id: the bar comes into each page with its own', () => {
  for (const file of readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html'))) {
    const ids = [...readFileSync(`dist/${file}`, 'utf8').matchAll(/<[^>]*\sid="([^"]+)"/g)].map(m => m[1]);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), file).toEqual([]);
  }
});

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
const room = page => page.evaluate(async () => {
  await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); // what a person sees: a title gets its size with the frame after a new size of the window (kit/title.ts)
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
  window.words = all.map(n => [n, n.data]);
  for (const n of all) n.data = n.data.replace(/\p{L}{2,}/gu, w => w + w.slice(0, Math.ceil(w.length * .4)));
  return new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 50))));
});

/** The words as they were before `longer`. */
const shorter = page => page.evaluate(() => { for (const [n, data] of window.words) n.data = data; });
/** Opens a page, or loads it again with no address, and waits until it stands: the list of tools and the letters are in, two frames are drawn, and a slide that the load itself began is at its end: a press in the middle of such a slide turns it round, and the new one is shorter. It waits for these and not for a time, so it is short on a quick machine and long enough on a slow one. */
const visit = async (page, url) => {
  await (url ? page.goto(url) : page.reload());
  await page.waitForFunction(() => globalThis.hikiteTools || !document.getElementById('menu') || performance.getEntriesByType('resource').some(r => /\/tools\.json$/.test(r.name) && r.responseEnd));
  await page.evaluate(() => document.fonts.ready.then(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => { for (const a of document.getAnimations()) try { a.finish(); } catch { a.cancel(); } ok(); })))));
};

const HOMES = ['index', 'converter', 'editor', 'create'];
/** A page, or all pages of a context, on a device where the note of the first visit was closed before. */
const known = async where => { await where.addInitScript(() => localStorage.setItem('hikite.closed', '{"free":true}')); return where; };
/** hikiteOS starts with all doors closed: these are opened, by their names, and their slide is at its end: a press on a line that still moves lands on another one. */
const openDoors = async (page, ...names) => { for (const name of names) { const door = page.locator('.doors').getByRole('button', { name, exact: true }); await door.click(); await expect(door).toHaveAttribute('aria-expanded', 'true'); } await page.evaluate(() => { for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish(); }); };
const PART_NAMES = ['converter', 'editor', 'create'];
const LAST = [{ tool: 'groove', name: '<b>slow</b> one', at: 2 }, { tool: 'gone', name: 'no tool', at: 3 }, { tool: 'poster', name: 'flat', at: 1 }, 'x', null];
const opened = (page, list) => page.evaluate(l => localStorage.setItem('hikite.last', JSON.stringify(l)), list);
const menuOf = page => ({ button: page.getByRole('button', { name: 'Menu' }), box: page.getByRole('dialog', { name: 'Menu' }) });
const ABOUT = 'Convert, edit and create your files right on your device, for free, no account necessary. Your data stays local, always.';
const LINE = 'Free, no account. Your files stay on your device.';
/** A copy of the built home with tools planted beside it: the files of the home stay as they are, and tools.json is made by the real build. `all`: the real tools are built beside them, as when a new one comes in. */
async function planted(tools, all = false) {
  const box = mkdtempSync(join(resolve('node_modules'), '.planted-')), out = join(box, 'out');
  cpSync('create', join(box, 'create'), { recursive: true }); cpSync('kit', join(box, 'kit'), { recursive: true }); cpSync('dist', out, { recursive: true });
  if (all) for (const d of ['converter', 'editor', 'design/icons']) cpSync(d, join(box, d), { recursive: true, filter: f => !/[\\/](samples|shots)$/.test(f) });
  // a tool that brings its own page and code takes the parts and a look with it
  if (all || tools.some(t => t.main)) cpSync('lib', join(box, 'lib'), { recursive: true });
  for (const { part, html, main, ...tool } of tools) {
    const dir = join(box, part, tool.id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'tool.json'), JSON.stringify({ does: `does ${tool.id}`, words: [tool.id], load: [], ...tool }));
    if (main) { writeFileSync(join(dir, 'index.html'), html); writeFileSync(join(dir, 'main.ts'), main); cpSync('converter/pictures/look.css', join(dir, 'look.css')); continue; }
    writeFileSync(join(dir, 'index.html'), '<!doctype html><title>planted</title><p id="got">nothing</p><script type="module" src="./main.ts"></script>');
    writeFileSync(join(dir, 'main.ts'), "import { passed } from '../../kit/pass.ts';\nconst file = await passed();\ndocument.getElementById('got')!.textContent = file ? `${file.name} ${file.type} ${await file.text()} ${location.hash}` : 'no file';\n");
  }
  await buildTools(box, out);
  for (const f of HOMES) expect(readFileSync(join(out, `${f}.html`), 'utf8'), `${f}.html is not changed`).toBe(readFileSync(`dist/${f}.html`, 'utf8'));
  const site = await serve(out);
  return { origin: site.origin, tools: JSON.parse(readFileSync(join(out, 'tools.json'), 'utf8')), end: () => { site.close(); rmSync(box, { recursive: true, force: true }); } };
}
const OFF = '[aria-disabled="true"]';
const TOOLS = JSON.parse(readFileSync('dist/tools.json', 'utf8')).filter(t => t.part !== 'create');
/** `list` in groups of four at the most: a test of all tools grows with each one, and goes over its time. */
const inGroups = list => Array.from({ length: Math.ceil(list.length / 4) }, (_, i) => list.slice(4 * i, 4 * i + 4));
/** A red test of a group says which tool it is. */
const named = (name, run) => run().catch(e => { e.message = `${name}: ${e.message}`; throw e; });

// The tools in groups of a fixed size: the tools of a group wait at the same time, and a new tool makes no test longer than a full group takes.
for (const group of inGroups(TOOLS)) for (const [screen, viewport] of Object.entries({ phone: { width: 390, height: 844 }, desk: { width: 1440, height: 900 } })) test(`${screen}, ${group.map(t => t.id).join(', ')}: each tool has the bar and the menu of the homes, in the same place and with the same look, and its ways go to the right pages`, async ({ browser }) => {
  const site = await serve('dist');
  const homes = {}; // the look of the bar in the home of each part, one time for all its tools
  // each tool on a device of its own, all of the group at the same time: mostly a page waits
  await Promise.all(group.map(({ part, address: at }) => named(at, async () => {
  const context = await known(await browser.newContext({ viewport, serviceWorkers: 'block', reducedMotion: 'reduce' })), page = await context.newPage(), { button, box } = menuOf(page), errors = [];
  page.on('pageerror', e => { if (!/ViewTransition opt-in/.test(e.message)) errors.push(e.message); });
  await page.route('**/groove/', r => r.fulfill({ body: 'groove' }));
  // each part of the bar and of the open menu: its place, its colours and its letters
  const look = () => page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); return [...document.querySelectorAll('header, header :is(.back, .here, form, input, button), #menu, #menu :is(h2, h3, a, button, li, .icon, .word)')].filter(e => e.checkVisibility()).map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [e.className?.baseVal ?? e.className, r.x, r.y, r.width, r.height, s.color, s.backgroundColor, s.font, s.letterSpacing, s.border].join(' '); }); });
  await visit(page, `${site.origin}/converter.html`);
  await opened(page, [...LAST, { tool: 'pictures', name: 'boat.heic', at: 9 }]);
  const lookOf = async at => { await visit(page, `${site.origin}/${at}`); await button.click(); await expect(box).toBeVisible(); return look(); };
  {
    const home = await (homes[part] ??= lookOf(`${part}.html`));
    expect(home.length).toBeGreaterThan(15);
    expect(await lookOf(at), `${at} beside the home of its part`).toEqual(home);
    const start = () => visit(page, `${site.origin}/${at}`);
    await start();
    await expect(page.locator('header button:visible, nav:visible'), 'one menu and no second navigation').toHaveCount(1);
    await button.focus(); await page.keyboard.press('Enter');
    await expect(box.getByRole('button', { name: 'Close the menu' })).toBeFocused();
    await expect(page.locator('#last a')).toHaveText(['boat.heic', '<b>slow</b> one', 'flat']);
    await page.keyboard.press('Escape');
    await expect(box).toBeHidden(); await expect(button).toBeFocused();
    for (const [name, url] of [['Privacy', /\/privacy\.html$/], ['Info', /\/info\.html$/], ['boat.heic', /\/pictures\/$/], ['<b>slow</b> one', /\/groove\/$/]]) { await start(); await button.click(); await box.getByRole('link', { name, exact: true }).click(); await expect(page).toHaveURL(url); }
    await start(); await button.click(); await box.getByRole('button', { name: 'Take flat off the list' }).click();
    expect(await page.evaluate(() => localStorage.getItem('hikite.last'))).not.toContain('flat');
    await opened(page, [...LAST, { tool: 'pictures', name: 'boat.heic', at: 9 }]);
    await start(); await page.getByRole('link', { name: 'Back to' }).click(); await expect(page).toHaveURL(new RegExp(`/#${part}$`));
    const ask = page.getByRole('combobox', { name: 'What do you need?' });
    await start(); await ask.fill('typeface'); await page.getByRole('option').first().click(); await expect(page).toHaveURL(/\/fonts\/$/);
    await start(); await ask.fill('heic to jpeg'); await expect(page.getByRole('option').first()).toHaveText('HEIC to JPEG'); await ask.press('Enter'); await expect(page).toHaveURL(/\/pictures\/heic-to-jpg\/$/);
  }
  expect(errors).toEqual([]);
  await context.close();
  })));
  site.close();
});

test('words that are typed in the search before a tool has its list get their answers when the list comes', async ({ browser }) => {
  const site = await serve('dist'), context = await known(await browser.newContext({ serviceWorkers: 'block' })), page = await context.newPage();
  let come; const wait = new Promise(ok => { come = ok; });
  try {
    await page.route('**/tools.json', async r => { await wait; await r.continue(); });
    // the part asks for answers after a person rests: the list comes only after that
    await page.addInitScript(() => document.addEventListener('partchange', e => { if (e.detail.text) window.asked = true; }, true));
    await page.goto(`${site.origin}/${TOOLS[0].address}`);
    await page.getByRole('combobox', { name: 'What do you need?' }).fill('typeface');
    await page.waitForFunction(() => window.asked);
    come();
    await expect(page.getByRole('option').first()).toBeVisible();
  } finally { come(); await context.close(); site.close(); }
});

test('hikiteOS: the three doors, the six apps of create, all in hikite, and the rest is off and says so', async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 1440, height: 900 } })), tools = JSON.parse(readFileSync('dist/tools.json', 'utf8'));
  await page.goto(site.origin);
  const doors = page.locator('.door'), create = doors.nth(2);
  await expect(doors.getByRole('heading', { level: 2 })).toHaveText(['converter', 'editor', 'create']);
  await openDoors(page, ...PART_NAMES); // a desk has room for the three
  await expect(create.locator('a[href^="https://apcanario.github.io/"], a[href="groove/"], a[href="escape/"], a[href="poster/"], a[href="video/"], a[href="chords/"], a[href="fonts/"]')).toHaveText(['groove', 'chords', 'escape', 'poster', 'fonts', 'video']);
  await expect(create.getByRole('link', { name: 'escape', exact: true })).toHaveAttribute('href', 'escape/');
  await expect(create.getByRole('link', { name: 'poster', exact: true })).toHaveAttribute('href', 'poster/');
  await expect(create.getByRole('link', { name: 'video', exact: true })).toHaveAttribute('href', 'video/');
  await expect(create.getByRole('link', { name: 'chords', exact: true })).toHaveAttribute('href', 'chords/');
  await expect(create.getByRole('link', { name: 'fonts', exact: true })).toHaveAttribute('href', 'fonts/');
  await expect(create.getByRole('link', { name: 'groove', exact: true })).toHaveAttribute('href', 'groove/');
  expect((await create.locator('a[href^="https://apcanario.github.io/"], a[href="groove/"], a[href="escape/"], a[href="poster/"], a[href="video/"], a[href="chords/"], a[href="fonts/"]').evaluateAll(a => a.map(x => x.getAttribute('href')))).sort()).toEqual(tools.filter(t => t.part === 'create').map(t => t.address).sort());
  for (const [name, file] of [['All formats', 'converter'], ['All editors', 'editor'], ['All of create', 'create']]) await expect(page.getByRole('link', { name })).toHaveAttribute('href', `${file}.html`);
  await expect(page.getByRole('link', { name: 'HEIC to JPEG', exact: true })).toHaveAttribute('href', 'pictures/heic-to-jpg/');
  await expect(page.getByRole('link', { name: 'Text later', exact: true, disabled: true })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Word to PDF', exact: true }), 'on since the converter of DOCX').toHaveAttribute('href', 'docx/docx-to-pdf/');
  await expect(page.getByRole('link', { name: 'PDF', exact: true }), 'on since the first editor').toHaveAttribute('href', /.+/);
  await expect(page.getByRole('button', { name: 'Open a file', exact: true }), 'on since the first converter').toBeEnabled();
  // the converter of DOCX is on, so its line in the home of the converter takes a file and says no "later"
  await page.goto(`${site.origin}/converter.html`);
  await expect(page.getByRole('button', { name: 'DOCX: choose a file. It can become PDF, HTML, MD, TXT, EPUB', exact: true })).toBeEnabled();
  await expect(page.locator('main :disabled, main [aria-disabled="true"]').filter({ hasText: /^DOCX later/ })).toHaveCount(0);
  await page.goto(`${site.origin}/create.html`);
  await expect(page.locator('.apps a[href]')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'Go on later' })).toBeDisabled();
  await page.close(); site.close();
});

// one that brings a format, and one that takes a file that another tool takes first
const MORE = [
  { part: 'converter', id: 'made', name: 'Made for a test', takes: ['application/x-mobipocket-ebook'], gives: ['text/html'] },
  { part: 'converter', id: 'zz-second', name: 'Second for a PDF', takes: ['application/pdf'], gives: ['text/html'] }];

test('the door of the converter in hikiteOS: the lines of the approved picture, each a finished tool and there one time; it never scrolls, and a new tool changes nothing on it', async ({ browser }) => {
  const now = await serve('dist'), more = await planted(MORE, true);
  const context = await known(await browser.newContext({ serviceWorkers: 'block' })), page = await context.newPage(), own = more.tools.filter(t => t.part === 'converter');
  try {
    expect(own.map(t => t.id)).toEqual(expect.arrayContaining(['made', 'zz-second', ...TOOLS.filter(t => t.part === 'converter').map(t => t.id)]));
    for (const site of [now, more]) for (const [width, height] of [[390, 700], [390, 844], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await visit(page, site.origin);
      const at = `${site === now ? 'the tools of today' : 'two tools more'}, ${width} by ${height} px`, door = page.locator('.door').first();
      await openDoors(page, 'converter');
      await expect(door.getByRole('link'), at).toHaveText(['HEIC to JPEG', 'Word to PDF', 'PDF to pictures', 'All formats']);
      const { ways, over, out } = await door.locator('[data-el="body"]').evaluate(b => { const box = b.getBoundingClientRect(), all = [...b.querySelectorAll('.row')]; return { ways: all.map(a => a.getAttribute('href')), over: b.scrollHeight - b.clientHeight, out: all.filter(a => { const r = a.getBoundingClientRect(); return r.top < box.top || r.bottom > box.bottom + .5; }).length }; });
      expect({ over, out }, `${at}: it does not scroll, and no line is cut`).toEqual({ over: 0, out: 0 });
      expect(await room(page), at).toEqual([]);
      expect(ways.pop(), at).toBe('converter.html');
      const tools = ways.map(w => own.find(t => w.startsWith(t.address))?.id);
      expect(tools, `${at}: each line is a finished tool`).not.toContain(undefined);
      expect(new Set(tools).size, `${at}: no tool two times`).toBe(tools.length);
      for (const w of ways) expect((await page.request.get(`${site.origin}/${w}`)).status(), w).toBe(200);
    }
  } finally { await context.close(); now.close(); more.end(); }
});

test('a new tool is found in the converter, by a line or by a format that opens it', async ({ browser }) => {
  const more = await planted(MORE, true), context = await known(await browser.newContext({ serviceWorkers: 'block' })), page = await context.newPage(), own = more.tools.filter(t => t.part === 'converter');
  try {
    // the converter: each tool has a line of its own, or a format that opens it
    await visit(page, `${more.origin}/converter.html`);
    const found = await page.locator('main a[href]:not(#note a)').evaluateAll(all => all.map(a => a.getAttribute('href')));
    await context.route(url => own.some(t => url.pathname === `/${t.address}`), r => r.fulfill({ contentType: 'text/html', body: 'the tool' }));
    // each format on a new page, three at the same time
    const names = await page.locator('button.format b').allInnerTexts();
    expect(names.length).toBeGreaterThan(5);
    await Promise.all([0, 1, 2].map(async nth => { for (const name of names.filter((_, i) => i % 3 === nth)) {
      const page = await context.newPage();
      await visit(page, `${more.origin}/converter.html`);
      const [window] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: `${name}: choose a file` }).click()]);
      await window.setFiles({ name: 'a', mimeType: FORMATS[name]?.type ?? '', buffer: Buffer.from('x') });
      const sheet = page.getByRole('dialog'), tool = page.getByText('the tool');
      await expect(tool.or(sheet)).toBeVisible();
      if (await sheet.isVisible()) {
        const many = await sheet.locator('button.row').count();
        for (let i = 0; i < many; i++) {
          if (i) {
            await visit(page, `${more.origin}/converter.html`);
            const [again] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: `${name}: choose a file` }).click()]);
            await again.setFiles({ name: 'a', mimeType: FORMATS[name]?.type ?? '', buffer: Buffer.from('x') });
            await expect(sheet).toBeVisible();
          }
          await sheet.locator('button.row').nth(i).click();
          await expect(tool).toBeVisible();
          found.push(new URL(page.url()).pathname.slice(1));
        }
      } else {
        await expect(tool).toBeVisible();
        found.push(new URL(page.url()).pathname.slice(1));
      }
      await page.close();
    } }));
    expect([...new Set(found)].sort(), 'each tool is found in the converter').toEqual(own.map(t => t.address).sort());
  } finally { await context.close(); more.end(); }
});

test('a new tool is found by the search', async ({ browser }) => {
  const more = await planted(MORE, true), context = await known(await browser.newContext({ serviceWorkers: 'block' })), page = await context.newPage(), own = more.tools.filter(t => t.part === 'converter');
  try {
    expect(own.length).toBeGreaterThan(MORE.length);
    await visit(page, more.origin);
    for (const t of own) { await page.getByRole('combobox', { name: 'What do you need?' }).fill(t.name); await expect(page.locator(`#found [data-value="${t.address}"]`), `the search finds ${t.name}`).toBeVisible(); }
  } finally { await context.close(); more.end(); }
});

test('what is off takes no press and no key, and its words can be read', async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 1440, height: 900 } })), every = JSON.parse(readFileSync('dist/tools.json', 'utf8'));
  // what must be off comes from the list of what is planned and from the tools: a new tool changes no number here
  const none = part => LINES[part].filter(l => !every.some(t => t.id === l.id || t.lines?.includes(l.id))).map(l => l.name), doors = DOORS.converter.map(d => d.id);
  const taken = f => every.some(t => t.part === 'converter' && [f.type, ...f.also ?? []].some(x => t.takes.some(p => x.startsWith(p.replace('*', '')))) && t.gives.some(g => ![f.type, ...f.also ?? []].includes(g)));
  const later = { converter: Object.entries(FORMATS).filter(([, f]) => f.to.length && !taken(f)).sort(([, a], [, b]) => doors.indexOf(a.door) - doors.indexOf(b.door)).map(([name]) => name), editor: none('editor'), create: [...none('create'), 'Go on'] };
  try {
    await page.goto(`${site.origin}/editor.html`);
    const on = await page.locator('.door').evaluateAll(all => all.filter(d => d.querySelector('a[href]')).map(d => d.dataset.value));
    later.index = [...DOORS.editor.filter(d => d.front && !on.includes(d.id)).map(d => d.front), ...none('create')];
    for (const home of HOMES) {
      await page.goto(`${site.origin}/${home}.html`);
      if (home === 'index') await openDoors(page, ...PART_NAMES);
      await expect(page.locator('main .row').first()).toBeVisible();
      const off = page.locator(`main ${OFF}, main :disabled`), many = await off.count(), url = page.url();
      expect(await off.evaluateAll(all => all.map(e => (e.querySelector('b') ?? (e.querySelector('.word') ?? e.querySelector('span')).firstChild).textContent.trim())), `${home}: off is what is planned and has no tool, and nothing else`).toEqual(later[home]);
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
  const context = await known(await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })), page = await context.newPage();
  try {
    await page.goto(site.origin);
    await openDoors(page, 'converter');
    await expect(page.getByRole('link', { name: 'HEIC to JPEG' })).toHaveAttribute('href', 'planted/heic-to-jpg/');
    await expect(page.locator('.door').first().locator('.row'), 'a line with no finished tool is not on the door, nor is a tool that the list of the door does not name').toHaveText(['HEIC to JPEG', 'All formats']);
    const open = page.getByRole('button', { name: 'Open a file' });
    await expect(open).toBeEnabled();
    let window = page.waitForEvent('filechooser');
    await open.click();
    await (await window).setFiles({ name: 'cup.png', mimeType: 'image/png', buffer: Buffer.from('the bytes') });
    await expect(page.locator('#got')).toHaveText('cup.png image/png the bytes');
    expect(page.url()).toBe(`${site.origin}/planted/`);

    await page.goto(`${site.origin}/converter.html`);
    await expect(page.locator('button.format')).toHaveText([/^HEIC ?to JPEG PNG ?later WebP TIFF BMP PDF$/, /^JPEG ?to PNG ?later WebP TIFF BMP PDF$/, /^PNG ?to JPEG ?later WebP TIFF BMP PDF$/]);
    await expect(page.locator(`.format${OFF}`)).toHaveCount(Object.values(FORMATS).filter(f => f.to.length).length - 3);
    window = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'HEIC: choose a file' }).click();
    expect(await page.locator('#file').getAttribute('accept')).toBe('image/heic,image/heif,.heic,.heif');
    await (await window).setFiles({ name: 'IMG_1.HEIC', mimeType: '', buffer: Buffer.from('x') });
    await expect(page.locator('#got')).toContainText('IMG_1.HEIC');

    await page.goto(`${site.origin}/converter.html`);
    window = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Choose a file', exact: true }).click();
    await (await window).setFiles({ name: 'a.fig', mimeType: '', buffer: Buffer.from('x') });
    await expect(page.getByRole('status').getByText('hikite cannot read this file yet: a.fig')).toBeVisible();
    await page.getByRole('button', { name: 'Close this note' }).click();
    await expect(page.getByText('hikite cannot read this file yet: a.fig')).toBeHidden();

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
    await page.waitForURL(`${site.origin}/planted/png-to-jpg/`);
    await page.goto(`${site.origin}/converter.html`);
    await ask.fill('iphone jpeg');
    await page.getByRole('option').first().click();
    await page.waitForURL(`${site.origin}/planted/heic-to-jpg/`);
  } finally { await context.close(); site.end(); }
});

test('a file or a format that two tools take asks what it becomes, and each choice opens its own tool', async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 390, height: 844 } }));
  const jpeg = readFileSync('converter/pictures/samples/photo.jpg'), pdf = readFileSync('converter/pdf-to-pictures/samples/pages.pdf');
  const give = async (button, name, type, buffer) => { const [c] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: button }).click()]); await c.setFiles({ name, mimeType: type, buffer }); };
  const sheet = page.getByRole('dialog');
  try {
    await page.goto(site.origin);
    await give('Open a file', 'photo.jpg', 'image/jpeg', jpeg);
    await expect(sheet.getByRole('heading')).toHaveText('photo.jpg');
    await expect(sheet.locator('.row')).toHaveText(['Turn it into PNG, WebP or another', 'Turn it into a PDF', 'Pack it into a ZIP', 'Pack it into a 7Z']);
    await sheet.getByRole('button', { name: 'Turn it into a PDF' }).click();
    await page.waitForURL(`${site.origin}/pictures-to-pdf/`);

    await page.goto(site.origin);
    await give('Open a file', 'photo.jpg', 'image/jpeg', jpeg);
    await sheet.getByRole('button', { name: 'Turn it into PNG, WebP or another' }).click();
    await page.waitForURL(`${site.origin}/pictures/`);

    await page.goto(`${site.origin}/converter.html`);
    await give(/^JPEG: choose a file/, 'photo.jpg', 'image/jpeg', jpeg);
    await expect(sheet.locator('.row')).toHaveText(['Turn it into PNG, WebP or another', 'Turn it into a PDF']);
    await page.keyboard.press('Escape');

    await page.goto(site.origin);
    await give('Open a file', 'pages.pdf', 'application/pdf', pdf);
    await expect(sheet.locator('.row')).toHaveText(['Join, split or turn its pages', 'Turn it into JPEG, PNG or another', 'Turn it into DOCX, TXT or another', 'Fill it in', 'Pack it into a ZIP', 'Pack it into a 7Z']);
    await sheet.getByRole('button', { name: 'Fill it in' }).click();
    await page.waitForURL(`${site.origin}/fill-pdf/`);

    await page.goto(`${site.origin}/converter.html`);
    await give(/^HEIC: choose a file/, 'photo.heic', 'image/heic', readFileSync('converter/pictures/samples/strong.heic'));
    await page.waitForURL(`${site.origin}/pictures/`);
  } finally { await page.close(); site.close(); }
});

test('a format that is pressed, with a file that no tool of that format takes, falls back to every tool that takes the file', async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 390, height: 844 } }));
  const pdf = readFileSync('converter/pdf-to-pictures/samples/pages.pdf');
  const sheet = page.getByRole('dialog');
  try {
    await page.goto(`${site.origin}/converter.html`);
    const [c] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /^HEIC: choose a file/ }).click()]);
    await c.setFiles({ name: 'pages.pdf', mimeType: 'application/pdf', buffer: pdf });
    await expect(sheet.locator('.row')).toHaveText(['Join, split or turn its pages', 'Turn it into JPEG, PNG or another', 'Turn it into DOCX, TXT or another']);
    await sheet.getByRole('button', { name: 'Turn it into JPEG, PNG or another' }).click();
    await page.waitForURL(`${site.origin}/pdf-to-pictures/`);
  } finally { await page.close(); site.close(); }
});

test('a tool of the editor turns on its line, its door in hikiteOS and "Open a document"', async ({ browser }) => {
  const site = await planted([{ part: 'editor', id: 'sign-pdf', name: 'Sign a PDF', takes: ['application/pdf'], gives: ['application/pdf'] }]);
  const context = await known(await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })), page = await context.newPage();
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
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 390, height: 844 } })), ask = page.getByRole('combobox', { name: 'What do you need?' });
  await page.goto(site.origin);
  await ask.fill('typeface');
  await expect(page.getByRole('option')).toHaveText([/^fonts Make your own typeface/]);
  await ask.fill('eps to svg');
  await expect(page.getByRole('option').first()).toHaveText('EPS to SVG later');
  await ask.press('Enter');
  await expect(page.getByRole('option').first(), 'the first answer is off, so Enter opens nothing and the list stays').toBeVisible();
  await ask.fill('eps svg');
  await expect(page.getByRole('option').first()).toHaveText('EPS to SVG later');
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

for (const [screen, viewport] of Object.entries({ phone: { width: 390, height: 844 }, desk: { width: 1440, height: 900 } })) {
  test(`${screen}: the note of the first visit stands in the place of the filled field, comes one time on a fresh device, dims nothing, and never comes again`, async ({ browser }) => {
    const site = await serve('dist'), fresh = () => browser.newContext({ viewport, serviceWorkers: 'block' });
    const ways = {
      'Enter on its X': async (page, box) => { await box.getByRole('button', { name: 'Close this note' }).focus(); await page.keyboard.press('Enter'); },
      Escape: async (page, box) => { await box.getByRole('link', { name: 'Privacy' }).focus(); await page.keyboard.press('Escape'); },
      'a press on its X': (page, box) => box.getByRole('button', { name: 'Close this note' }).click(),
      'its link': async (page, box) => { await box.getByRole('link', { name: 'Privacy' }).click(); await expect(page).toHaveURL(/privacy\.html$/); },
    };
    // each way on a fresh device of its own, all at the same time
    await Promise.all(Object.entries(ways).map(async ([way, close], n) => {
      const context = await fresh(), page = await context.newPage(), box = page.getByRole('region', { name: LINE }), main = page.locator('#main');
      await page.goto(`${site.origin}/${HOMES[n]}.html`);
      await expect(box, `${way}: it is there in ${HOMES[n]}`).toBeVisible();
      await expect(page.locator('dialog:modal'), 'nothing is dimmed, and nothing else is out of reach').toHaveCount(0);
      const [note, panels] = [await box.boundingBox(), await page.locator('.doors, .apps').boundingBox()];
      expect([note.x, note.width, Math.round(note.y + note.height)], 'the whole foot').toEqual([0, viewport.width, viewport.height]);
      expect(Math.abs(panels.y + panels.height - note.y), 'it covers nothing: the panels end where it starts').toBeLessThan(1);
      await expect(main, 'what it takes the place of is out of reach').toBeHidden();
      const stops = [];
      for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); stops.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'main' ? 'main' : e.closest('#note') ? 'note' : e.closest('.doors, .apps') ? 'panels' : ''; })); }
      expect(['main', 'note', 'panels'].map(x => stops.includes(x)), 'Tab goes to the note and to the panels').toEqual([false, true, true]);
      await page.reload();
      await expect(box, 'not closed yet: it is there again').toBeVisible();
      await close(page, box);
      await expect(box).toBeHidden();
      if (way !== 'its link') { await expect(main).toBeVisible(); expect(await page.evaluate(() => document.activeElement !== document.body), 'the focus is not lost').toBe(true); await expect.poll(async () => { const m = await main.boundingBox(); return [m.y + m.height, m.height < 81]; }, 'the filled field is as low as ever').toEqual([viewport.height, true]); }
      for (const home of HOMES) { await visit(page, `${site.origin}/${home}.html`); await expect(page.locator('main .row').first()).toBeAttached(); await expect(page.locator('dialog[open], #note:not([hidden])'), `${way}: never again, ${home}`).toHaveCount(0); }
      await context.close();
    }));
    site.close();
  });

  test(`${screen}: the menu opens and closes by key, holds the focus and gives it back; then one press to privacy, info or a recent file`, async ({ browser }) => {
    const site = await serve('dist'), places = [];
    // each home on a device of its own, all at the same time
    await Promise.all(HOMES.map(async home => {
      const context = await known(await browser.newContext({ viewport, serviceWorkers: 'block', reducedMotion: 'reduce' })), page = await context.newPage(), { button, box } = menuOf(page);
      await page.route('**/groove/', r => r.fulfill({ body: 'groove' }));
      await visit(page, `${site.origin}/${home}.html`);
      const at = JSON.stringify(await button.boundingBox());
      places.push(at);
      expect(JSON.parse(at).x + JSON.parse(at).width, 'at the right end').toBe(viewport.width);
      await button.focus(); await page.keyboard.press('Enter');
      await expect(box).toBeVisible();
      await expect(box.getByRole('button', { name: 'Close the menu' })).toBeFocused();
      await expect(box.getByRole('link'), 'no recent file: that part is not there').toHaveText(['Privacy', 'Info']);
      await expect(box.getByText('Last on this device')).toBeHidden();
      for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab']) { await page.keyboard.press(key); expect(await box.evaluate(e => e.contains(document.activeElement))).toBe(true); }
      await page.keyboard.press('Escape');
      await expect(box).toBeHidden(); await expect(button).toBeFocused();
      await page.keyboard.press('Space'); await expect(box).toBeVisible();
      await page.keyboard.press('Enter'); await expect(box).toBeHidden(); await expect(button).toBeFocused();
      await button.click(); await page.mouse.click(5, 300); await expect(box, 'a press beside it').toBeHidden();
      await opened(page, LAST);
      for (const [name, url] of [['Privacy', /\/privacy\.html$/], ['Info', /\/info\.html$/], ['<b>slow</b> one', /\/groove\/$/]]) {
      await visit(page, `${site.origin}/${home}.html`);
      await button.click();
      await box.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(url);
      }
      await context.close();
    }));
    expect(places, 'the same place in each home').toEqual(HOMES.map(() => places[0]));
    site.close();
  });

  test(`${screen}: an opened file stands in the menu after a new load; taken off, it stays off until it is opened again`, async ({ browser }) => {
    const site = await planted([{ part: 'converter', id: 'planted', name: 'Photos', takes: ['image/png'], gives: ['image/jpeg'] }]);
    const context = await known(await browser.newContext({ viewport, serviceWorkers: 'block' })), page = await context.newPage(), { button, box } = menuOf(page), files = page.locator('#last a');
    const open = async name => { const window = page.waitForEvent('filechooser'); await page.getByRole('button', { name: 'Open a file' }).click(); await (await window).setFiles({ name, mimeType: 'image/png', buffer: Buffer.from('x') }); await expect(page.locator('#got')).toContainText(name); await page.goBack(); };
    const reload = async () => { await visit(page); await button.click(); await expect(box).toBeVisible(); };
    try {
      await visit(page, site.origin);
      for (const name of ['cup.png', 'boat.png', 'tree.png']) await open(name);
      await reload();
      await expect(files).toHaveText(['tree.png', 'boat.png', 'cup.png']);
      await expect(files.first()).toHaveAttribute('href', 'planted/');
      const off = name => box.getByRole('button', { name: `Take ${name} off the list` }), x = await off('boat.png').boundingBox();
      expect(Math.min(x.width, x.height)).toBeGreaterThanOrEqual(44);
      await off('boat.png').click();
      expect(await page.evaluate(() => document.getAnimations().filter(a => !(a instanceof CSSTransition)).map(a => a.effect.getComputedTiming().duration)), 'its place closes as a door').toEqual([680]);
      await expect(off('cup.png'), 'the focus goes on to the next one').toBeFocused();
      await expect(files).toHaveText(['tree.png', 'cup.png']);
      expect(await page.evaluate(() => JSON.stringify(localStorage)), 'the name is gone from the device').not.toContain('boat.png');
      await page.keyboard.press('Enter');
      await expect(off('tree.png')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(box.getByRole('button', { name: 'Close the menu' })).toBeFocused();
      await expect(page.locator('#last')).toBeHidden();
      await reload();
      await expect(page.locator('#last')).toBeHidden();
      await page.keyboard.press('Escape');
      await open('boat.png');
      await reload();
      await expect(files).toHaveText(['boat.png']);
    } finally { await context.close(); site.end(); }
  });
}

test('the menu shows what a tool has written, as words and never as markup, and create goes on with the newest work', async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 1440, height: 900 } })), { button, box } = menuOf(page), errors = [];
  page.on('pageerror', e => { if (!/ViewTransition opt-in/.test(e.message)) errors.push(e.message); }); // the browser says so when the page that comes has no slide
  await page.route('**/groove/', r => r.fulfill({ body: 'groove' }));
  await page.goto(site.origin);
  await opened(page, LAST);
  await page.goto(`${site.origin}/create.html`);
  await button.click();
  await expect(page.locator('#last a')).toHaveText(['<b>slow</b> one', 'flat']);
  await expect(page.locator('#last a').first()).toHaveAttribute('href', 'groove/');
  expect(await page.locator('#last .icon').first().evaluate(e => getComputedStyle(e).color), 'the colour of its section').toBe(await page.locator('.apps .icon').first().evaluate(e => getComputedStyle(e).color));
  await page.getByRole('button', { name: 'Take flat off the list' }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Go on with <b>slow</b> one' }).click();
  await page.waitForURL(`${site.origin}/groove/`);
  await page.goto(`${site.origin}/create.html`);
  await button.click();
  await page.getByRole('button', { name: 'Take <b>slow</b> one off the list' }).click();
  await expect(page.locator('#main'), 'what is off the list is nowhere').toHaveText(/^Go on\s*later$/);
  await expect(page.locator('#main')).toBeDisabled();
  await expect(box).toBeVisible();
  expect(errors).toEqual([]);
  await page.close(); site.close();
});

test('the note left by its link into another tab is gone; a message stands over the note and not on it, and gives the focus back to it', async ({ browser }) => {
  const site = await serve('dist'), fresh = async () => { const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), page = await context.newPage(); await visit(page, `${site.origin}/converter.html`); return { context, page, note: page.locator('#note') }; };
  const one = await fresh();
  const [tab] = await Promise.all([one.context.waitForEvent('page'), one.note.getByRole('link', { name: 'Privacy' }).click({ modifiers: ['Control'] })]);
  await expect(tab).toHaveURL(/privacy\.html$/);
  await expect(one.note).toBeHidden(); await expect(one.page.locator('#main')).toBeVisible();
  await one.context.close();
  const two = await fresh(), plate = two.page.locator('#said .plate');
  const [ask] = await Promise.all([two.page.waitForEvent('filechooser'), two.page.getByRole('button', { name: 'HEIC: choose a file' }).click()]);
  await ask.setFiles({ name: 'a.nobody', mimeType: 'application/x-nobody', buffer: Buffer.from('x') });
  await expect(plate).toBeVisible();
  await two.page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); });
  const [over, under] = [await plate.boundingBox(), await two.note.boundingBox()];
  expect(over.y + over.height, 'no word of the note is covered').toBeLessThanOrEqual(under.y + 1);
  await plate.getByRole('button').click();
  await expect(two.note.getByRole('button', { name: 'Close this note' })).toBeFocused();
  await two.context.close(); site.close();
});

test('the menu slides for 0.68 s, in and out, the note goes in the same time, and both stand still for a person who asks for less', { tag: '@alone' }, async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 390, height: 844 } }), { button, box } = menuOf(page);
  const slides = id => page.evaluate(id => document.getElementById(id).getAnimations().filter(a => a.transitionProperty === 'translate').map(a => a.effect.getComputedTiming().duration), id);
  await page.goto(site.origin);
  const rest = () => page.evaluate(() => { for (const a of document.getAnimations()) a.finish(); }); // a slide that turns back half way is shorter
  const shut = page.getByRole('button', { name: 'Close this note' }), foot = () => page.locator('.foot').evaluate(f => f.getAnimations().map(a => a.effect.getComputedTiming().duration));
  await shut.click();
  expect([await slides('note'), await foot()], 'the note goes out at the foot, and the doors come down with its edge').toEqual([[680], [680]]);
  await expect(page.locator('#note')).toBeHidden();
  await button.click(); expect(await slides('menu')).toEqual([680]); await rest();
  await page.keyboard.press('Escape'); expect(await slides('menu')).toEqual([680]);
  await expect(box).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button.click(); await expect(box).toBeVisible(); expect(await slides('menu')).toEqual([]);
  await page.keyboard.press('Escape'); expect(await box.isVisible()).toBe(false);
  await page.evaluate(() => localStorage.removeItem('hikite.closed')); await page.reload();
  await shut.click(); expect(await page.locator('#note').isVisible(), 'with less motion it is gone at once').toBe(false);
  await page.close(); site.close();
});

test('no home holds a notice or a word on privacy, and the panels have the whole width', async ({ browser }) => {
  const site = await serve('dist'), low = {};
  await Promise.all(HOMES.map(async home => {
  const page = await known(await browser.newPage());
  await page.goto(site.origin); await opened(page, [{ tool: 'pictures', name: 'cup.png', at: 1 }]);
  for (const [width, height] of [[390, 844], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await visit(page, `${site.origin}/${home}.html`);
    const at = `${home}, ${width} px`, words = await page.locator('body').innerText();
    await expect(page.locator(home === 'index' ? '.logo .line' : 'main .row:visible').first(), at).toBeVisible();
    // the description of the suite is his own, word for word (30 December 2026), and no notice
    if (home === 'index') expect(words, at).toContain(ABOUT);
    expect(home === 'index' ? words.replace(ABOUT, '') : words, at).not.toMatch(/priva|account|your device|this device|cup\.png|until you say so|goes on in the next/i);
    await expect(page.locator('dialog:visible, [popover]:visible, [role="status"]:visible'), at).toHaveCount(0);
    const panels = await page.locator('.doors, .apps').boundingBox(), act = await page.locator('#main').boundingBox(), bar = await page.locator('header').boundingBox();
    expect([panels.x, panels.width, act.x, act.width], `${at}: from edge to edge`).toEqual([0, width, 0, width]);
    expect(Math.abs(bar.height + panels.height + act.height - height), `${at}: nothing else takes room`).toBeLessThan(1);
    low[width] = Math.max(low[width] ?? 0, act.height);
  }
  await page.close();
  }));
  expect(Math.max(low[1024], low[1440]), 'the low row is no higher than on a phone').toBeLessThanOrEqual(low[390]);
  site.close();
});

test('info: only words that Pedro said yes to, and each licence whole', async ({ browser }) => {
  const site = await serve('dist'), page = await browser.newPage({ viewport: { width: 390, height: 844 } }), plain = t => t.replace(/\s+/g, ' ').trim();
  await page.goto(`${site.origin}/privacy.html`);
  const copyright = await page.locator('section', { has: page.getByRole('heading', { name: 'Copyright' }) }).innerText();
  await page.goto(`${site.origin}/info.html`);
  expect(await page.locator('section', { has: page.getByRole('heading', { name: 'Copyright' }) }).innerText()).toBe(copyright);
  expect((await page.locator('section').evaluateAll(all => all.slice(0, 4).map(s => s.innerText))).map(plain)).toEqual([`Free tools for files, in the browser. ${LINE} Privacy`, 'converter Any file into another one.',
    'editor Change what is in the file. The original stays as it is until you say so.', 'create Make something new. What you make in one goes on in the next: a beat into a film, a font onto a poster.']);
  await expect(page.locator('summary')).toHaveText(['hikite', 'entities', 'foliate.js', 'mobi-to-epub', 'parse5', 'Inside Mammoth', 'mammoth', 'Linkify It', 'markdown-it-footnote', 'Markdown It', 'mdurl', 'punycode', 'libheif', 'jSquash', 'libwebp', 'ag-psd-reader', 'base64-js', 'fflate', 'pdf.js-colours', 'Rust', 'dlmalloc', 'lzma-rust2', 'Liberation Sans', 'DM Sans', 'Space Mono', 'UPNG', 'pako', 'pdf-lib.js', 'Standard Fonts', 'tslib', 'Adobe-cmaps', 'Foxit', 'JBIG2', 'OpenJPEG', 'core-js.js', 'pdf.js', 'qcms', 'Inside Pdfmake', 'pdfmake']);
  const texts = await page.locator('details pre').evaluateAll(all => all.map(p => p.textContent));
  expect(texts.map(plain)).toEqual(['LICENSE', ...['entities', 'foliate.js', 'mobi-to-epub', 'parse5'].map(n => `converter/books/reader/LICENSE-${n}.txt`), ...['inside-mammoth', 'mammoth'].map(n => `converter/docx/mammoth/LICENSE-${n}.txt`), ...['linkify-it', 'markdown-it-footnote', 'markdown-it', 'mdurl', 'punycode'].map(n => `converter/markdown/parsers/LICENSE-${n}.txt`), 'converter/pictures/libheif/LICENSE-libheif.txt', 'converter/pictures/libwebp/LICENSE-jSquash.txt', 'converter/pictures/libwebp/LICENSE-libwebp.txt', ...['ag-psd-reader', 'base64-js', 'fflate', 'pdf.js-colours'].map(n => `converter/psd/ag-psd/LICENSE-${n}.txt`), ...['Rust', 'dlmalloc', 'lzma-rust2'].map(n => `converter/zip/lzma/LICENSE-${n}.txt`), 'editor/fill-pdf/face/OFL-liberation-sans.txt', 'front/fonts/OFL-DMSans.txt', 'front/fonts/OFL-space-mono.txt', ...['UPNG', 'pako', 'pdf-lib.js', 'standard-fonts', 'tslib'].map(n => `kit/pdf-lib/LICENSE-${n}.txt`), ...['Adobe-cmaps', 'Foxit', 'JBIG2', 'OpenJPEG', 'core-js.js', 'pdf.js', 'qcms'].map(n => `kit/pdfjs/LICENSE-${n}.txt`), ...['inside-pdfmake', 'pdfmake'].map(n => `kit/pdfmake/LICENSE-${n}.txt`)].map(f => plain(readFileSync(f, 'utf8'))));
  await page.locator('summary').first().press('Enter');
  await expect(page.locator('details pre').first()).toBeVisible();
  for (const width of [320, 390, 1440]) { await page.setViewportSize({ width, height: 844 }); expect(await room(page), `${width} px`).toEqual([]); }
  await page.getByRole('link', { name: 'Privacy' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
  await page.close(); site.close();
});

/* "one door is always open" stood here until HK-70. Pedro, 30 December 2026: "opening the site, the three areas should be closed and the logo of hikiteOS should be in the app name and logo area with a brief description of the suite,
   and then the user gets to open what they want or even close all to see the logo again." So hikiteOS starts with none open, and a press on an open door closes it. The converter and the editor are as they were: tested below. */
const STATE = page => page.evaluate(() => ({ open: [...document.querySelectorAll('.door')].filter(d => d.querySelector('[data-el="name"]').getAttribute('aria-expanded') === 'true').map(d => d.dataset.value), widths: [...document.querySelectorAll('.logo, .door')].map(e => Math.round(e.getBoundingClientRect().width)) }));
const SLIDES = (page, what = 'flex-basis') => page.evaluate(what => [...document.querySelectorAll('.logo, .door')].flatMap(d => d.getAnimations().filter(a => a.transitionProperty === what).map(a => a.effect.getComputedTiming().duration)), what);

test('hikiteOS starts with all doors closed and shows its logo, its name and what it is; on a phone one door opens at a time, and a press on it closes it', { tag: '@alone' }, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 390, height: 844 } })), door = name => page.getByRole('button', { name, exact: true }), logo = page.locator('.logo');
  await visit(page, site.origin);
  expect(await STATE(page)).toEqual({ open: [], widths: [198, 64, 64, 64] });
  await expect(logo.locator('svg')).toBeVisible();
  await expect(logo.locator('p')).toHaveText(['hikiteOS', ABOUT]);
  await expect(page.locator('main a[href]:visible'), 'what is closed is out of sight and out of reach').toHaveCount(0);
  await door('create').click();
  expect(await SLIDES(page), 'the room of the logo and the door').toEqual([680, 680]);
  await expect(page.getByRole('link', { name: 'groove' })).toBeVisible();
  await expect.poll(() => STATE(page)).toEqual({ open: ['create'], widths: [0, 64, 64, 262] });
  await door('converter').click();
  await expect.poll(() => STATE(page), 'a phone has room for one').toEqual({ open: ['converter'], widths: [0, 262, 64, 64] });
  await expect(page.getByRole('link', { name: 'groove' })).toBeHidden();
  await expect(logo, 'behind the doors it is out of reach').toHaveAttribute('inert');
  await door('converter').click();
  await expect.poll(() => STATE(page), 'and the logo is there again').toEqual({ open: [], widths: [198, 64, 64, 64] });
  await expect(logo).not.toHaveAttribute('inert');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await door('editor').click();
  expect([await SLIDES(page), await STATE(page)], 'nothing moves for a person who asks for less').toEqual([[], { open: ['editor'], widths: [0, 64, 262, 64] }]);
  await page.close(); site.close();
});

test('hikiteOS on a desk: one, two or three doors are open, each closes by itself, and a window that gets small keeps one', { tag: '@alone' }, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 1440, height: 900 } })), door = name => page.getByRole('button', { name, exact: true });
  const is = (open, widths, why) => expect.poll(() => STATE(page), why).toEqual({ open, widths });
  await visit(page, site.origin);
  await is([], [1152, 96, 96, 96], 'all closed');
  await door('editor').click();
  expect(await SLIDES(page)).toEqual([680, 680]);
  await is(['editor'], [768, 96, 480, 96], 'one open: the logo keeps its room');
  await expect(page.locator('.logo')).not.toHaveAttribute('inert');
  await door('converter').click(); await is(['converter', 'editor'], [0, 672, 672, 96], 'two share the room');
  await door('create').click(); await is(PART_NAMES, [0, 480, 480, 480], 'all three');
  await door('editor').click(); await is(['converter', 'create'], [0, 672, 96, 672], 'one between two closes');
  await page.getByRole('link', { name: 'groove' }).focus();
  await page.setViewportSize({ width: 390, height: 844 });
  await is(['converter'], [0, 262, 64, 64], 'a phone has room for one');
  expect(await SLIDES(page), 'nobody pressed: another window is no slide').toEqual([]);
  await expect(door('create'), 'the focus does not stay in what closes').toBeFocused();
  await door('create').click(); expect(await SLIDES(page)).not.toEqual([]);
  await page.setViewportSize({ width: 1000, height: 844 });
  await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
  expect(await SLIDES(page), 'also in the middle of a slide').toEqual([]);
  await page.close(); site.close();
});

for (const [screen, viewport] of Object.entries({ phone: { width: 390, height: 844 }, desk: { width: 1280, height: 800 } })) test(`${screen}: hikiteOS by key and for a screen reader: each door says if it is open, and Tab never goes into a closed one`, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport, reducedMotion: 'reduce' })), door = name => page.getByRole('button', { name, exact: true });
  const round = async () => { await page.evaluate(() => { document.activeElement?.blur(); }); const stops = []; for (let i = 0; i < 28; i++) { await page.keyboard.press('Tab'); stops.push(await page.evaluate(() => { const d = document.activeElement.closest('.door'); return d && !document.activeElement.matches('[data-el="name"]') ? d.dataset.value : ''; })); } return [...new Set(stops.filter(Boolean))].sort(); };
  await visit(page, site.origin);
  expect(await round(), 'all are closed').toEqual([]);
  for (const name of PART_NAMES) {
    await expect(door(name)).toHaveAttribute('aria-expanded', 'false');
    await door(name).focus(); await page.keyboard.press(name === 'editor' ? 'Space' : 'Enter');
    await expect(door(name)).toHaveAttribute('aria-expanded', 'true'); await expect(door(name)).toBeFocused();
    await expect(page.getByRole('region', { name, exact: true }), 'what the name opens').toHaveId(await door(name).getAttribute('aria-controls'));
    expect(await round(), `${name} is open, and no other`).toEqual([name]);
    await door(name).focus(); await page.keyboard.press('Enter');
    await expect(door(name)).toHaveAttribute('aria-expanded', 'false'); await expect(door(name)).toBeFocused();
  }
  await door('converter').focus(); await page.keyboard.press('ArrowRight'); await expect(door('editor')).toBeFocused(); await page.keyboard.press('End'); await expect(door('create')).toBeFocused();
  await page.close(); site.close();
});

for (const [name, sizes] of Object.entries({ 'a phone': [[320, 640], [360, 560], [390, 844], [768, 1024]], 'a desk': [[900, 600], [1024, 540], [1280, 800], [1440, 900]] })) for (const long of [false, true]) test(`hikiteOS on ${name}${long ? ', words 40 percent longer' : ''}: each door that is pressed fits the window, and nothing is cut`, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ reducedMotion: 'reduce' }));
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height }); await visit(page, site.origin);
    if (long) await longer(page);
    // on a phone one after the other, on a desk one, two and three are open
    for (const door of await page.locator('.doors [data-el="name"]').all()) { await door.click(); expect.soft(await room(page), `${width} by ${height} px, ${await door.innerText()} pressed`).toEqual([]); }
  }
  await page.close(); site.close();
});

test('the logo, the name and all words about hikiteOS are in sight in each window, also with the note of the first visit', async ({ browser }) => {
  const site = await serve('dist');
  await Promise.all([true, false].map(async note => {
    const page = note ? await browser.newPage() : await known(await browser.newPage());
    for (const [width, height] of [[320, 568], [320, 640], [360, 560], [390, 844], [844, 390], [740, 360], [768, 1024], [900, 600], [1024, 540], [1280, 800], [1440, 900]]) {
      await page.setViewportSize({ width, height }); await visit(page, site.origin);
      await expect(page.locator('#note')).toBeVisible({ visible: note });
      const out = await page.evaluate(() => { const box = document.querySelector('.logo').getBoundingClientRect(); return [...document.querySelectorAll('.logo svg, .logo p')].filter(e => { const r = e.getBoundingClientRect(); return !r.height || r.top < box.top || r.bottom > box.bottom + .5 || r.right > box.right + .5; }).map(e => e.className.baseVal ?? e.className); });
      expect.soft(out, `${width} by ${height} px${note ? ', with the note' : ''}`).toEqual([]);
    }
    await page.close();
  }));
  site.close();
});

test('an address with a door opens hikiteOS with that door open, also when only the address changes', async ({ browser }) => {
  const site = await serve('dist');
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) for (const name of PART_NAMES) {
    const page = await known(await browser.newPage({ viewport }));
    await visit(page, `${site.origin}/#${name}`);
    expect((await STATE(page)).open).toEqual([name]);
    expect(await SLIDES(page), 'it is open from the start').toEqual([]);
    await expect(page.locator(`.door[data-value="${name}"] .all`)).toBeVisible();
    const other = PART_NAMES.find(n => n !== name);
    await page.evaluate(to => { location.hash = to; }, other);
    await expect(page.getByRole('button', { name: other, exact: true })).toHaveAttribute('aria-expanded', 'true');
    await page.goto(`${site.origin}/?x#nothing`); expect((await STATE(page)).open, 'a name that is no door opens none').toEqual([]);
    await page.close();
  }
  site.close();
});

test('the logo in hikiteOS is that of public/icon.svg, on the lightest ground in the light and the black one in the dark', async ({ browser }) => {
  const site = await serve('dist'), icon = readFileSync('public/icon.svg', 'utf8'), shape = t => [...t.matchAll(/stop-color="[^"]+"|fill-rule="evenodd" d="[^"]+"/g)].map(m => m[0]);
  expect(shape(icon).length).toBeGreaterThan(5);
  for (const [colorScheme, ground] of [['light', 'rgb(239, 238, 235)'], ['dark', 'rgb(0, 0, 0)']]) {
    const page = await known(await browser.newPage({ colorScheme, viewport: { width: 390, height: 844 } }));
    await visit(page, site.origin);
    expect(shape(await page.locator('.logo svg').evaluate(e => e.outerHTML))).toEqual(shape(icon));
    expect(await page.locator('.logo').evaluate(e => getComputedStyle(e).backgroundColor)).toBe(ground);
    await page.close();
  }
  site.close();
});

test('the doors of the homes: on a phone one is open; on a desk the pressed one takes room and a second press gives it back; nothing moves for a person who asks for less', { tag: '@alone' }, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage({ viewport: { width: 390, height: 844 } })), slides = () => SLIDES(page, 'flex-grow');
  const widths = () => page.locator('.door').evaluateAll(d => d.map(x => Math.round(x.getBoundingClientRect().width)));
  await visit(page, `${site.origin}/editor.html`);
  const names = await page.locator('.door [data-el="name"]').allInnerTexts(), row = n => page.locator('.door').nth(n).locator('.row').first(), last = names.length - 1;
  await expect(row(last)).toBeHidden();
  await page.getByRole('button', { name: names[last] }).click();
  expect(await slides()).toEqual([680, 680]);
  await expect(row(last)).toBeVisible();
  await expect(row(0)).toBeHidden();
  await expect.poll(widths).toEqual([...Array(last).fill(52), 390 - 52 * last]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(row(0)).toBeVisible();
  await expect.poll(async () => { const all = await widths(); return Math.max(...all) - Math.min(...all); }).toBeLessThan(2);
  const second = page.getByRole('button', { name: names[1] });
  await second.click();
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => { const all = await widths(); return all.every((w, i) => i === 1 || all[1] > w + 100); }).toBe(true);
  expect(await room(page), 'the neighbours keep the room of their names').toEqual([]);
  await second.click();
  await expect(second).toHaveAttribute('aria-pressed', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await second.click();
  expect(await slides()).toEqual([]);
  await page.close(); site.close();
});

test('a home is drawn when it says that it is loaded, also when the list of tools comes late or not as a script', async ({ browser }) => {
  const site = await serve('dist'), context = await known(await browser.newContext({ serviceWorkers: 'block' })), page = await context.newPage();
  await page.addInitScript(() => addEventListener('load', () => { window.rows = document.querySelectorAll('main .row').length; }));
  await context.route('**/tools.js', async r => { await new Promise(ok => setTimeout(ok, 500)); await r.continue(); });
  for (const home of HOMES) { await page.goto(`${site.origin}/${home}.html`, { waitUntil: 'load' }); expect(await page.evaluate(() => window.rows), home).toBeGreaterThan(3); }
  await context.unroute('**/tools.js'); await context.route('**/tools.js', r => r.abort());
  await page.goto(site.origin); await openDoors(page, 'converter'); await expect(page.locator('main .row').first()).toBeVisible();
  await context.close(); site.close();
});

test('the words of the search field are whole on a phone, in each home', async ({ browser }) => {
  const site = await serve('dist');
  await Promise.all(HOMES.map(async home => {
  const page = await known(await browser.newPage());
  for (const width of [320, 340, 360, 375, 390, 412, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await visit(page, `${site.origin}/${home}.html`);
    const [words, room] = await page.locator('#need').evaluate(e => {
      const of = getComputedStyle(e), hint = getComputedStyle(e, '::placeholder'), pen = document.createElement('canvas').getContext('2d');
      pen.font = `${hint.fontWeight} ${hint.fontSize} ${hint.fontFamily}`; pen.letterSpacing = hint.letterSpacing === 'normal' ? '0px' : hint.letterSpacing;
      return [pen.measureText(e.placeholder).width, e.getBoundingClientRect().width - parseFloat(of.paddingLeft) - parseFloat(of.paddingRight)];
    });
    expect.soft(room, `${home}, ${width} px: room for "What do you need?"`).toBeGreaterThanOrEqual(words);
  }
  await page.close();
  }));
  site.close();
});

for (const home of HOMES) test(`${home} fits the window, nothing is cut also with words 40 percent longer, and there is one menu`, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage());
  try {
      for (const [width, height] of [[320, 640], [360, 560], [390, 844], [768, 1024], [1024, 540], [1024, 768], [1280, 800], [1440, 900]]) {
      const at = `${home}, ${width} by ${height} px`;
      await page.setViewportSize({ width, height });
      await visit(page, `${site.origin}/${home}.html`);
      await expect(page.locator('header button:visible, nav:visible'), 'one menu and no second navigation').toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${at}: the page is as high as the window`).toBeLessThan(1);
      await expect(page.locator('#main'), at).toBeInViewport({ ratio: 1 });
      expect.soft(await room(page), at).toEqual([]);
      const broken = await page.locator('.door [data-el="name"] .word').evaluateAll(all => all.filter(w => { const r = document.createRange(); r.selectNodeContents(w); return r.getClientRects().length > 1; }).map(w => w.textContent));
      expect.soft(broken, `${at}: the name of a door stands in one line`).toEqual([]);
      await longer(page);
      expect.soft(await room(page), `${at}, longer words`).toEqual([]);
    }
  } finally { await page.close(); site.close(); }
});

for (const [part, sizes] of Object.entries({ 'small windows': [[320, 640], [360, 560], [390, 844], [740, 360]], 'wide windows': [[768, 1024], [1024, 540], [1440, 900]] })) test(`the open menu and the note fit the window, nothing is cut also with words 40 percent longer: ${part}`, async ({ browser }) => {
  const site = await serve('dist'), page = await known(await browser.newPage());
  try {
    for (const [width, height] of sizes) {
      const at = `${width} by ${height} px`, fresh = await browser.newPage({ viewport: { width, height } });
      await page.setViewportSize({ width, height });
      await visit(page, site.origin);
      await opened(page, Array.from({ length: 12 }, (_, i) => ({ tool: 'groove', name: i ? `work ${i}` : 'a long name of a work '.repeat(9), at: 99 - i })));
      await menuOf(page).button.click();
      await visit(fresh, site.origin);
      for (const [what, one, box] of [['the menu', page, '#menu'], ['the note', fresh, '#note']]) {
        await expect(one.locator(box), `${what}, ${at}`).toBeVisible();
        await one.evaluate(() => { for (const a of document.getAnimations()) a.finish(); });
        for (const long of [false, true]) {
          if (long) await longer(one);
          await one.locator(box).evaluate(e => { (e.querySelector('[data-el="body"]') ?? e).scrollTop = 0; });
          const words = `${what}, ${at}${long ? ', longer words' : ''}`;
          // the name of a file ends after two lines on purpose
          expect.soft((await room(one)).filter(l => !/^span "a long/.test(l)), words).toEqual([]);
          expect.soft(await one.locator(box).evaluate(e => { const r = e.getBoundingClientRect(); return [r.left >= 0, r.top >= 0, r.right <= innerWidth, r.bottom <= innerHeight, (b => b.scrollWidth <= b.clientWidth)(e.querySelector('[data-el="body"]') ?? e)]; }), words).toEqual(Array(5).fill(true));
          expect.soft(await one.locator(box).evaluate(e => { const all = [...e.querySelectorAll('a, button')].map(x => x.getBoundingClientRect()); return all.some((a, i) => all.some((b, k) => k > i && Math.min(a.right - b.left, b.right - a.left, a.bottom - b.top, b.bottom - a.top) > 1)); }), `${words}: nothing lies over a thing to press`).toBe(false);
          await one.locator(`${box} a[href="privacy.html"]`).scrollIntoViewIfNeeded(); await expect(one.locator(`${box} a[href="privacy.html"]`), words).toBeInViewport({ ratio: .99 });
        }
      }
      if (height > 400) expect.soft((await fresh.locator('#note').boundingBox()).height, `the note lies at the foot, ${at}`).toBeLessThan(height / 2);
      await fresh.close();
    }
  } finally { await page.close(); site.close(); }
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
      await visit(page, site.origin);
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(colorScheme === 'light' ? 'rgb(230, 229, 225)' : 'rgb(25, 25, 26)');
      expect(await room(page), `${width} px`).toEqual([]);
      await longer(page);
      expect(await room(page), `${width} px, longer words`).toEqual([]);
    }
    expect(errors).toEqual([]);
    await page.close();
  });

  test('a door slides as DESIGN.md says: 0.68 s, what gives room goes a moment later, and nothing moves for a person who asks for less', { tag: '@alone' }, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await visit(page, site.origin);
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
    await visit(page, site.origin);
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

// The pull of the doors
(await import('./pull.page.mjs')).default({ test, expect, serve, known, visit });
// The titles of all pages
(await import('./titles.page.mjs')).default({ test, expect, serve, known, visit, longer });
// The result page of all tools
(await import('../kit/result.page.mjs')).default({ test, expect, serve, planted, room, longer, visit });
// The site at the root of an address and in the folder /hikite/
(await import('./address.page.mjs')).default({ test, expect, serve, planted, inGroups });
// The way back of each tool, and the line under the bar of the apps of create.
(await import('./back.page.mjs')).default({ test, expect, serve, known, visit, inGroups });

// The parts of these tests: the gate runs them one by one
(await import('./parts.page.mjs')).default({ test, expect });
// Each tool brings its own tests of the built page, in <its folder>/<id>.page.mjs: a new tool changes nothing here.
for (const { part, id } of find('.')) if (existsSync(`${part}/${id}/${id}.page.mjs`)) (await import(`../${part}/${id}/${id}.page.mjs`)).default({ test, expect, serve, room, longer, shorter, visit, buildTools });
