// Writes dist/: the home, then each tool by itself in dist/<id>/. A tool shares no built file with another one, so a new
// tool changes no old one (tests/foundation.test.mjs). tools/build.mjs of the template builds one page only and is not used.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { find } from '../kit/tools.mjs';
import { plugin as noindex } from './noindex.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));
const walk = d => readdirSync(d).sort().flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);

/** The offline shell of one page: it keeps the files of its own folder and no other. */
function shell(dir) {
  const files = walk(dir), hash = createHash('sha256');
  for (const f of files) hash.update(relative(dir, f)).update(readFileSync(f));
  const list = ['./', ...files.map(f => './' + relative(dir, f).split(sep).join('/'))];
  writeFileSync(join(dir, 'sw.js'), readFileSync(join(here, 'tools', 'sw.js'), 'utf8')
    .replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(list)).replace('__FIRST__', 'network'));
}

/** Builds the tools of `root` into `out`. */
export async function buildTools(root, out) {
  const tools = find(root);
  mkdirSync(out, { recursive: true });
  for (const { part, id } of tools.filter(t => t.part !== 'create')) {
    await build({
      root: join(root, part, id), configFile: false, base: './', logLevel: 'warn', plugins: [noindex],
      build: { outDir: join(out, id), emptyOutDir: true, modulePreload: { polyfill: false } },
    });
    shell(join(out, id));
  }
  writeFileSync(join(out, 'tools.json'), JSON.stringify(tools, null, 1) + '\n');
  return tools;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = join(here, 'dist');
  find(here); // a fault in a tool.json ends the build before it writes
  await build({ root: here, logLevel: 'warn' });
  cpSync(join(here, 'LICENSE'), join(dist, 'LICENSE.txt'));
  writeFileSync(join(dist, 'tools.json'), JSON.stringify(find(here), null, 1) + '\n');
  shell(dist); // before the tools: the home keeps its own files only
  const tools = await buildTools(here, dist);
  console.log(`build: dist/ (the home, ${tools.filter(t => t.part !== 'create').length} tools, ${tools.filter(t => t.part === 'create').length} addresses)`);
}
