// Makes living-pictures-one-file.html: the page in one file, with its letters, to open or to send. Run after each change: node design/tries/living-pictures/one-file.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { build } from 'vite';

const here = import.meta.dirname, read = p => readFileSync(p, 'utf8');
const out = await build({ root: here, configFile: false, logLevel: 'error', build: { write: false, minify: true, modulePreload: false, rollupOptions: { input: join(here, 'page.js'), output: { format: 'iife' } } } });
const code = (Array.isArray(out) ? out[0] : out).output.find(o => o.type === 'chunk').code.replaceAll('</script', '<\\/script');
let page = read(join(here, 'index.html'));
const css = [...page.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => join(here, m[1])).map(f => read(f).replace(/url\(([^)"']+\.woff2)\)/g, (_, u) => `url(data:font/woff2;base64,${readFileSync(join(dirname(f), u)).toString('base64')})`)).join('\n');
page = page.replace(/<link rel="stylesheet"[^\n]*\n/, () => `<style>\n${css}\n</style>\n`).replace(/<script type="module" src="page.js"><\/script>/, () => `<script>${code}</script>`);
writeFileSync(join(here, 'living-pictures-one-file.html'), page);
console.log(`living-pictures-one-file.html, ${Math.round(page.length / 1024)} kB`);
