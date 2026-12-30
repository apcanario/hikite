// Makes escape-one-file.html: the drawing in one file, with its letters, to open or to send. Run after each change: node design/tries/escape/one-file.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { build } from 'vite';

const here = import.meta.dirname, read = p => readFileSync(p, 'utf8');
const out = await build({ root: here, configFile: false, logLevel: 'error', build: { write: false, minify: true, modulePreload: false, rollupOptions: { input: join(here, 'escape.js'), output: { format: 'iife' } } } });
const code = (Array.isArray(out) ? out[0] : out).output.find(o => o.type === 'chunk').code.replaceAll('</script', '<\\/script');
let page = read(join(here, 'index.html'));
const sheets = [...page.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => join(here, m[1]));
const css = sheets.map(f => read(f).replace(/url\(([^)"']+\.woff2)\)/g, (_, u) => `url(data:font/woff2;base64,${readFileSync(join(dirname(f), u)).toString('base64')})`)).join('\n');
page = page.replace(/<link rel="stylesheet"[^\n]*\n/, () => `<style>\n${css}\n</style>\n`).replace(/<script type="module" src="escape.js"><\/script>\n/, '').replace('</body>', () => `<script>${code}</script>\n</body>`)
  .replace('href="../os-colour/index.html"', 'href="#create"').replace('href="../os-colour/groove.html"', 'href="#create"'); // no other page comes with it
writeFileSync(join(here, 'escape-one-file.html'), page);
console.log(`escape-one-file.html, ${Math.round(page.length / 1024)} kB`);
