// The licences of what goes out with the site, whole and unchanged, in the page info.html: that of hikite, of the letters, and of each engine that lies in
// the folder of a tool or in kit/; kit/look/ holds copies of front/fonts/. A new engine with its LICENSE-<name>.txt stands there by itself. Plain JavaScript, so that vite.config.ts needs no types of Node.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), FILE = /^(?:LICENSE|OFL)-(.+)\.txt$/;
const walk = d => existsSync(join(root, d)) ? readdirSync(join(root, d), { recursive: true }).map(f => `${d}/${f.replaceAll('\\', '/')}`) : [];
const nameOf = file => file.split('/').pop().match(FILE)[1].replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/^([a-z]+)-([a-z]+)$/, (_, a, b) => [a, b].map(w => w[0].toUpperCase() + w.slice(1)).join(' '));

/** Name and text of each one. */
export const licences = () => [
  { name: 'hikite', text: readFileSync(join(root, 'LICENSE'), 'utf8') },
  ...['front/fonts', 'converter', 'editor', 'kit'].flatMap(walk).filter(f => FILE.test(f.split('/').pop()) && !f.startsWith('kit/look/')).sort().map(f => ({ name: nameOf(f), text: readFileSync(join(root, f), 'utf8') }))
    .filter((l, i, all) => all.findIndex(o => o.text === l.text) === i), // an engine that lies in two places has one licence
];
const safe = text => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

export const plugin = {
  name: 'licences',
  transformIndexHtml: { order: 'pre', handler: html => html.replace('<!-- licences -->', () => licences().map(l => `<details><summary><span>${safe(l.name)}</span></summary><pre>${safe(l.text.trim())}</pre></details>`).join('\n      ')) },
};
