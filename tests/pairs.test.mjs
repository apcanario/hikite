// A page for each pair of formats (item 21): made by the build from tool.json, and no page for a pair that no tool does.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, expect, test } from 'vitest';
import { GOALS, KINDS, NAME, others } from '../converter/pictures/words.ts';
import { PAPERS } from '../converter/pictures-to-pdf/words.ts';
import { NAME as PICTURES } from '../converter/pdf-to-pictures/words.ts';
import { pairs, search } from '../kit/shown.ts';
import { find } from '../kit/tools.mjs';
import { buildTools } from '../tools/site.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const box = mkdtempSync(join(root, 'node_modules', '.pairs-'));
afterAll(() => rmSync(box, { recursive: true, force: true }));
const tools = find(root);

/** What the code of each converter does, and not what its tool.json says. join-pdf makes a PDF of a PDF: no pair. */
const NAMED = { ...NAME, 'image/heif': 'HEIC' };
const DOES = {
  pictures: KINDS.flatMap(from => others(from).map(to => `${NAMED[from]} to ${NAME[to]}`)),
  'pictures-to-pdf': PAPERS.length ? readFileSync(join(root, 'converter/pictures-to-pdf/main.ts'), 'utf8').match(/accept: '([^']+)'/)[1].split(',').map(t => `${NAME[t]} to PDF`) : [],
  'pdf-to-pictures': Object.values(PICTURES).map(to => `PDF to ${to}`),
  'join-pdf': [],
};

test('each pair that the code of a tool does has one page, and each page is a pair that its tool does', () => {
  expect(GOALS.length).toBeGreaterThan(0);
  expect(Object.keys(DOES).sort(), 'a new converter says here what its code does').toEqual(tools.filter(t => t.part === 'converter').map(t => t.id).sort());
  const made = pairs(tools);
  expect(made.map(p => `${p.from} to ${p.to}`).sort()).toEqual([...new Set(Object.values(DOES).flat())].sort());
  for (const p of made) expect(DOES[p.tool.id], `${p.path} opens ${p.tool.id}`).toContain(`${p.from} to ${p.to}`);
  expect(new Set(made.map(p => p.path)).size).toBe(made.length);
  expect(made.find(p => p.from === 'HEIC' && p.to === 'JPEG').path).toBe('pictures/heic-to-jpg/');
  expect(made.find(p => p.from === 'JPEG' && p.to === 'PDF').tool.id, 'the tool that is made for it').toBe('pictures-to-pdf');
});

test('the search and the line of hikiteOS go to the page of the pair', () => {
  expect(search(tools, 'heic to jpg', 1)).toEqual([{ name: 'HEIC to JPEG', address: 'pictures/heic-to-jpg/' }]);
  expect(search(tools, 'heic to psd').map(f => f.address).filter(a => a?.includes('-to-psd'))).toEqual([]);
});

test('the build writes each page from the page of the tool: its own title and line, the same code, ready for the pair', async () => {
  const dir = join(box, 'converter', 'one');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'tool.json'), JSON.stringify({ id: 'one', name: 'One', does: 'x', words: ['x'], takes: ['image/heic', 'image/heif', 'image/jpeg'], gives: ['image/jpeg', 'image/png'], load: [] }));
  writeFileSync(join(dir, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>One</title><meta name="description" content="All of it. The file stays on your device."><script type="module" src="./main.ts"></script></head><body><h1 class="unseen">All</h1><section id="have"><h2 id="have-title">pictures</h2><div class="formats"><button><b>HEIC</b></button></div>\n</section></body></html>');
  writeFileSync(join(dir, 'main.ts'), "document.title += '';\n");
  const out = join(box, 'out');
  await buildTools(box, out);
  expect(readdirSync(join(out, 'one')).filter(f => f.includes('-to-')).sort()).toEqual(['heic-to-jpg', 'heic-to-png', 'jpg-to-png']);
  const page = readFileSync(join(out, 'one', 'heic-to-jpg', 'index.html'), 'utf8'), tool = readFileSync(join(out, 'one', 'index.html'), 'utf8');
  expect(page).toContain('<html lang="en" data-from="HEIC" data-to="JPEG">');
  expect(page).toContain('<meta charset="utf-8"><base href="../">');
  expect(page).toContain('<title>HEIC to JPG · hikite converter</title>');
  expect(page).toContain('<meta name="description" content="Turn HEIC into JPG. The file stays on your device.">');
  expect(page).toContain('<h1 class="unseen">HEIC to JPG</h1>');
  expect(page).toContain('<h2 id="have-title">HEIC to JPG</h2>');
  expect(page).toMatch(/<a class="row" href="\.\/">All of One<svg[^]*?<\/svg><\/a><\/section>/);
  const scripts = html => [...html.matchAll(/<script[^>]* src="([^"]+)"/g)].map(m => m[1]);
  expect(scripts(page), 'no second copy of the code').toEqual(scripts(tool));
  expect(readFileSync(join(out, 'one', 'sw.js'), 'utf8'), 'it opens with no network').toContain('./heic-to-jpg/index.html');
});
