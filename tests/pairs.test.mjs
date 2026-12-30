// A page for each pair of formats (item 21): made by the build from tool.json, and no page for a pair that no tool does.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, expect, test } from 'vitest';
import { pairs, search, shown } from '../kit/shown.ts';
import { find } from '../kit/tools.mjs';
import { buildTools } from '../tools/site.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const box = mkdtempSync(join(root, 'node_modules', '.pairs-'));
afterAll(() => rmSync(box, { recursive: true, force: true }));
const tools = find(root);

// What each pair needs: that the code of its tool does it. Each converter asks that in its own folder, pairs.test.ts.
test('each pair has one page, of a tool that does it, and each converter asks its code', () => {
  const converters = tools.filter(t => t.part === 'converter'), made = pairs(tools), each = converters.flatMap(t => pairs([t]));
  for (const t of converters) expect(existsSync(join(root, 'converter', t.id, 'pairs.test.ts')), `converter/${t.id}/pairs.test.ts`).toBe(true);
  expect(made.map(p => `${p.from} to ${p.to}`).sort()).toEqual([...new Set(each.map(p => `${p.from} to ${p.to}`))].sort());
  for (const p of made) expect(pairs([p.tool]).map(o => `${o.from} to ${o.to}`), p.path).toContain(`${p.from} to ${p.to}`);
  expect(new Set(made.map(p => p.path)).size).toBe(made.length);
  expect(made.find(p => p.from === 'HEIC' && p.to === 'JPEG').path).toBe('pictures/heic-to-jpg/');
  expect(made.find(p => p.from === 'JPEG' && p.to === 'PDF').tool.id, 'the tool that is made for it').toBe('pictures-to-pdf');
});

test('the search and the line of hikiteOS go to the page of the pair', () => {
  expect(search(tools, 'heic to jpg', 1)).toEqual([{ name: 'HEIC to JPEG', address: 'pictures/heic-to-jpg/' }]);
  expect(search(tools, 'heic to psd').map(f => f.address).filter(a => a?.includes('-to-psd'))).toEqual([]);
});

test('signing a PDF is there: the home of the editor and the search lead to the tool that signs, and neither says later', () => {
  expect(shown('editor', tools).find(l => l.name === 'Sign a PDF')).toMatchObject({ door: 'pdf', address: 'fill-pdf/' });
  expect(search(tools, 'sign a pdf').map(f => [f.name, f.address])).toEqual([['Sign a PDF', 'fill-pdf/'], ['Fill in a PDF', 'fill-pdf/']]);
  expect(search(tools, 'sign')[0].name).toBe('Sign a PDF');
  expect(search(tools, 'sign').filter(f => !f.address)).toEqual([]);
  const none = tools.map(t => ({ ...t, lines: undefined }));
  expect(search(tools, 'pdf'), 'the first answers of a wide question stay: Enter opens the first one').toEqual(search(none, 'pdf'));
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
