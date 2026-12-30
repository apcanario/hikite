// Makes proposal-one-file.html: the four drawings in one file, to open or to send. Run after each change: node design/tries/apps/one-file.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
const here = import.meta.dirname, out = await build({ root: here, configFile: false, logLevel: 'error', build: { write: false, minify: true, modulePreload: false, assetsInlineLimit: 1e7, cssCodeSplit: false, rollupOptions: { input: join(here, 'index.html') } } });
const files = (Array.isArray(out) ? out[0] : out).output, js = files.find(o => o.type === 'chunk').code.replaceAll('</script', '<\\/script'), css = files.find(o => o.fileName.endsWith('.css')).source;
const paper = readFileSync(join(here, 'engines/LICENSE-paper.txt'), 'utf8').replaceAll('--', '- -'), page = readFileSync(join(here, 'index.html'), 'utf8').replace(/<link rel="stylesheet"[^\n]*\n/, () => `<style>\n${css}\n</style>\n`).replace(/<script type="module"[^\n]*\n/, '').replace('</body>', () => `<!-- In the code of fonts: paper, MIT\n${paper}-->\n<script type="module">${js}</script>\n</body>`);
writeFileSync(join(here, 'proposal-one-file.html'), page); console.log(files.map(f => f.fileName).join(' '), Math.round(page.length / 1024), 'kB');
