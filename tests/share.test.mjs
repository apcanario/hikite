// What other sites and search machines read of hikite: the words, the pictures and the tags. The built pages: tests/address.page.mjs.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { pairs } from '../kit/shown.ts';
import { find } from '../kit/tools.mjs';
import { pairPage } from '../tools/pairs.mjs';
import { plugin as noindex } from '../tools/noindex.mjs';
import { PUBLIC, robots, sitemap, tagged } from '../tools/share.mjs';

const read = name => readFileSync(new URL(`../${name}`, import.meta.url));
const one = (html, pattern) => { const all = [...html.matchAll(pattern)]; expect(all, String(pattern)).toHaveLength(1); return all[0][1]; };
const titleOf = html => one(html, /<title>([^<]*)<\/title>/g), aboutOf = html => one(html, /<meta name="description" content="([^"]*)">/g);

// Approved by Pedro, 30 December 2026, word for word. A change needs his yes, here and in the page.
test('the homes have the approved titles and descriptions', () => {
  const APPROVED = {
    'index.html': ['hikite: free tools for files, in the browser', 'Free tools for files, in the browser. No account. Your files stay on your device.'],
    'converter.html': ['Converter · hikite', 'Turn a file into another format, in the browser. No upload, no account.'],
    'editor.html': ['Editor · hikite', 'Change what is in a file, in the browser. No upload, no account.'],
    'create.html': ['Create · hikite', 'Make beats, music, posters, letters and films, in the browser. No account.'],
    'info.html': ['Info · hikite', 'What hikite is, with its copyright and licences.'],
    'src/privacy.html': ['Privacy · hikite', 'What hikite does with your files and your data.'],
  };
  for (const [page, words] of Object.entries(APPROVED)) { const html = read(page).toString(); expect([titleOf(html), aboutOf(html)], page).toEqual(words); }
});

test('each picture and icon has the size that the tags and the manifest say', () => {
  const size = name => { const b = read(`public/${name}`); expect(b.subarray(1, 4).toString(), name).toBe('PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  for (const name of ['link', 'link-converter', 'link-editor', 'link-create']) expect(size(`${name}.png`), name).toEqual([1200, 630]);
  for (const icon of JSON.parse(read('public/manifest.webmanifest')).icons) expect(size(icon.src).join('x'), icon.src).toBe(icon.sizes);
  expect(size('apple-touch-icon.png')).toEqual([180, 180]);
  const ico = read('public/favicon.ico');
  expect([ico.readUInt16LE(2), ...Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + 16 * i])]).toEqual([1, 16, 32, 48]);
});

const PAGE = '<html lang="en"><head>\n  <title>A &amp; "B"</title>\n  <meta name="description" content="Turn A into B. The file stays on your device.">\n</head><body><h1>x</h1></body></html>';
const og = (html, key) => one(html, new RegExp(`<meta property="og:${key}" content="([^"]*)">`, 'g'));

test('the tags of a link come from the title and the description of the page, and the page of a pair has its own', () => {
  const html = tagged(PAGE, { part: 'converter', path: 'one/', name: 'one' });
  expect(['title', 'description', 'url', 'image', 'image:alt'].map(k => og(html, k))).toEqual(['A &amp; &quot;B&quot;', 'Turn A into B. The file stays on your device.', 'https://hikite.org/one/', 'https://hikite.org/link-converter.png', 'Any file into another one.']);
  expect(tagged(html, { part: 'converter', path: 'one/', name: 'one' }), 'a second time changes nothing').toBe(html);
  const pair = pairPage(html, { from: 'HEIC', to: 'JPEG', path: 'one/heic-to-jpg/', tool: { part: 'converter', name: 'one' } });
  expect(['title', 'description', 'url', 'image'].map(k => og(pair, k))).toEqual(['HEIC to JPG · hikite converter', 'Turn HEIC into JPG. The file stays on your device.', 'https://hikite.org/one/heic-to-jpg/', 'https://hikite.org/link-converter.png']);
  const flat = PAGE.replaceAll('\n', '');
  expect(tagged(tagged(flat, { part: 'home', path: '' }, true), { part: 'home', path: '' }).match(/<body>.*/)[0], 'the page in one line keeps the rest of it').toBe(flat.match(/<body>.*/)[0]);
  expect(() => tagged('<html></html>', { part: 'home', path: '' })).toThrow(/needs a title/);
});

test('the search part is off until item 26, go public', () => {
  expect(PUBLIC).toBe(false);
  expect(noindex.transformIndexHtml()).toHaveLength(1);
  expect(tagged(PAGE, { part: 'home', path: '' })).not.toMatch(/canonical|ld\+json/);
});

test('once it is on, each page names its one address, and the home and each tool say what they are', () => {
  const on = page => tagged(PAGE, page, true), ld = html => JSON.parse(one(html, /<script type="application\/ld\+json">(.*?)<\/script>/g)), address = html => one(html, /<link rel="canonical" href="([^"]*)">/g);
  const home = on({ part: 'home', path: '' }), tool = on({ part: 'converter', path: 'pictures/', name: 'pictures' }), pair = on({ part: 'converter', path: 'pictures/heic-to-jpg/' });
  expect([home, tool, pair].map(address)).toEqual(['', 'pictures/', 'pictures/heic-to-jpg/'].map(p => `https://hikite.org/${p}`));
  expect(ld(home)).toEqual({ '@context': 'https://schema.org', '@type': 'WebSite', url: 'https://hikite.org/', name: 'hikite', description: 'Free tools for files, in the browser.', inLanguage: 'en' });
  expect(ld(tool)).toEqual({ '@context': 'https://schema.org', '@type': 'WebApplication', url: 'https://hikite.org/pictures/', name: 'Pictures', description: 'Turn A into B. The file stays on your device.', applicationCategory: 'UtilitiesApplication', isPartOf: { '@type': 'WebSite', name: 'hikite', url: 'https://hikite.org/' } });
  expect(pair).not.toMatch(/ld\+json/);
  expect(tagged(tool, { part: 'converter', path: 'pictures/' }), 'and off again').not.toMatch(/canonical|ld\+json/);
});

test('once it is on, the sitemap has each page one time and no app of another address, and robots.txt names it', () => {
  const tools = find('.'), all = [...sitemap(tools).matchAll(/<loc>https:\/\/hikite\.org\/([^<]*)<\/loc>/g)].map(m => m[1]);
  const own = tools.filter(t => !t.address.startsWith('https:')).map(t => t.address);
  expect(all).toEqual(['', 'converter.html', 'editor.html', 'create.html', 'info.html', 'privacy.html', ...own, ...pairs(tools).map(p => p.path)]);
  expect(new Set(all).size).toBe(all.length);
  expect(robots()).toBe('User-agent: *\nAllow: /\n\nSitemap: https://hikite.org/sitemap.xml\n');
});
