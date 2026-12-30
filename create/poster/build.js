// What the build of poster needs beside its theme (tools/apps.mjs). Everything that poster asks for lies on the site of hikite: no page of hikite calls another address.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Words of the built app that are others here: [a file that has it, the words, ours]. The build stops when one is not there any more. */
export const words = [
  [/^assets\/.*\.js$/, /(?<=href:\s*[`'"])privacy\.html/g, '../privacy.html'], // the page about privacy is that of hikite
  [/^assets\/.*\.js$/, 'https://fonts.googleapis.com', 'fonts/none'], // the reserve of rstr for a lost font file. Here the app says that the font is not there, and draws with another one
  [/^assets\/.*\.js$/, /\[([`'"])1:1\1,([`'"])3:4\2,([`'"])9:16\3,([`'"])A\4\]/g, '["1:1","3:4","A","9:16"]'], // the order of the formats, on the page and in Export (Pedro, 30 December 2026)
  [/^index\.html$/, /[ \t]*<link rel="(?:icon|apple-touch-icon)"[^>]*>\n?/g, ''], // the icon is that of hikite (tools/apps.mjs)
  [/^index\.html$/, '<meta name="tdm-reservation" content="1" />', '<meta name="tdm-reservation" content="1">'], // written as on each page of hikite, which a test compares
  [/^index\.html$/, '<div id="app"></div>', '<div id="app"></div>\n    <noscript><p>poster needs JavaScript. <a href="../privacy.html">Privacy policy</a></p></noscript>'], // the script draws the whole page, and the link to privacy with it
];
/** Files of rstr with no use here. */
export const out = ['privacy.html', 'icon.svg', 'favicon-48.png', 'apple-touch-icon.png'];
/** What a visitor gets only with its use: from then on it is kept for a time with no network (tools/sw.js). */
export const used = ['fonts/gf/'];

const LIVE = 'https://apcanario.github.io/rstr/fonts/gf/';
const get = async (name, tries = 4) => { for (let i = 1; ; i++) try { const r = await fetch(LIVE + name, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${r.status}`); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (i === tries) throw new Error(`${LIVE}${name}: ${e.message}`); await new Promise(ok => setTimeout(ok, 500 * 2 ** i)); } };

/** Each face that the app can ask for, from its own list: { family, weight, italic }. */
export function faces(list) {
  const all = new Map(), put = (family, weight, italic) => all.set(`${family}|${weight}|${!!italic}`, { family, weight, italic: !!italic });
  const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.family === 'string' && typeof v.weight === 'number') put(v.family, v.weight, v.italic); else Object.values(v).forEach(walk); } };
  walk(list.pairings);
  for (const p of list.pairings.swiss ?? []) for (const w of list.weights?.[p.display.family] ?? []) put(p.display.family, w);
  for (const v of Object.values(list.japanese?.voices ?? {})) for (const w of v.weights) put(v.family, w);
  return all;
}

/** The fonts of the posters, 36 MB in about 1700 files. They are not in the package of rstr, nor in git: its own site has them, and the build takes them from there, one time for each edition (node_modules/.cache). */
export async function bring({ app, to, cache }) {
  // the site does not answer: the edition that was taken last
  const last = () => existsSync(cache) ? readdirSync(cache).filter(f => /^poster-fonts-\w+$/.test(f)).map(f => join(cache, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0] : undefined;
  const text = await get('manifest.json').catch(e => { const old = last(); if (!old) throw e; console.warn(`poster: the fonts of an earlier build, for ${e.message}`); return readFileSync(join(old, 'edition.json')); }), list = JSON.parse(text).faces, there = new Set(list.map(f => `${f.family}|${f.weight}|${!!f.italic}`));
  const gone = [...faces(JSON.parse(readFileSync(join(app, 'src/data/pairings.json'), 'utf8'))).keys()].filter(k => !there.has(k));
  if (gone.length) throw new Error(`poster: ${gone.length} fonts of the app are not on ${LIVE}, first ${gone[0]}. Is the newest rstr deployed?`);
  const names = [...new Set(list.map(f => f.file)), 'LICENSES.txt'], bad = names.find(n => !/^[\w.-]+$/.test(n)), kept = join(cache, `poster-fonts-2${createHash('sha256').update(text).digest('hex').slice(0, 12)}`);
  if (bad) throw new Error(`poster: a font with the name ${bad}`);
  if (!existsSync(kept)) {
    const part = `${kept}.${process.pid}`, todo = [...names]; rmSync(part, { recursive: true, force: true }); mkdirSync(part, { recursive: true });
    await Promise.all(Array.from({ length: 24 }, async () => { for (let n; (n = todo.pop());) { const body = await get(n); if (n.endsWith('.woff2') && body.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`poster: ${n} is no font`); writeFileSync(join(part, n), body); } }));
    writeFileSync(join(part, 'edition.json'), text);
    writeFileSync(join(part, 'manifest.json'), JSON.stringify({ faces: list.map(({ family, weight, italic, file, range, jp }) => ({ family, weight, italic, file, range, ...(jp ? { jp } : {}) })) }));
    if (existsSync(kept)) rmSync(part, { recursive: true, force: true }); else renameSync(part, kept);
  }
  mkdirSync(dirname(join(to, 'fonts/gf')), { recursive: true }); cpSync(kept, join(to, 'fonts/gf'), { recursive: true, filter: f => !f.endsWith('edition.json') });
}
