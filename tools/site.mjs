// Writes dist/: the home, then each tool by itself in dist/<id>/. A tool shares no built file with another one, so a new
// tool changes no old one (tests/foundation.test.mjs). tools/build.mjs of the template builds one page only and is not used.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { plugin as bar } from '../kit/bar.mjs';
import { find } from '../kit/tools.mjs';
import { pairs } from '../kit/shown.ts';
import { buildApp, themed } from './apps.mjs';
import { pairPage } from './pairs.mjs';
import { PICTURE, robots, share, sitemap } from './share.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));
const walk = d => readdirSync(d).sort().flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);

/** The built files of each engine that a tool names in `load`: those with the bytes of a file in the folder of that engine, which lies in the tool or in kit/. An engine that is not found stops the build, for it would come with the first visit. */
function enginesOf(dir, tool, kit, load) {
  const built = walk(dir).map(f => [f, readFileSync(f)]);
  return Object.fromEntries(load.map(name => {
    const own = walk([tool, kit].map(d => join(d, name)).find(d => existsSync(d))).map(f => readFileSync(f)), files = built.filter(([, bytes]) => own.some(o => o.equals(bytes))).map(([f]) => f);
    if (!files.length) throw new Error(`${relative(here, tool)}: no file of the engine "${name}" is in the build as it is. Take it with ?url&no-inline`);
    return [name, files];
  }));
}
/** The offline shell of one page: it keeps the files of its own folder, and `more`: a tool reads the list of tools for its search and its menu. The files of an engine come later. `mark`: what is put behind the name of such a file when the name has no hash. The pictures of a link are for the machines of other sites, and no page shows them: a visitor does not load them. `used`: folders with so many files that each one is kept by itself, from its first use on; the list of them comes with the first visit. */
function shell(dir, engines = {}, more = [], mark = () => '', used = []) {
  const at = f => './' + relative(dir, f).split(sep).join('/');
  const files = walk(dir).filter(f => (!used.some(u => at(f).startsWith(`./${u}`)) || f.endsWith('manifest.json')) && !PICTURE.test(relative(dir, f))), hash = createHash('sha256');
  for (const f of files) hash.update(relative(dir, f)).update(readFileSync(f));
  const late = Object.values(engines).flat(), list = ['./', ...files.filter(f => !late.includes(f)).map(at), ...more];
  writeFileSync(join(dir, 'sw.js'), readFileSync(join(here, 'tools', 'sw.js'), 'utf8')
    .replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(list)).replace('__ENGINES__', JSON.stringify(Object.fromEntries(Object.entries(engines).map(([name, all]) => [name, all.map(f => at(f) + mark(f))])))).replace('__USED__', JSON.stringify(used)).replace('__FIRST__', 'network'));
}

/** An app of create/ in the look of hikite, with its offline shell. Its recordings are large, so they are kept from their first use on, as an engine is: `first` when it plays, `more` when the sounds open (create/escape/theme.ts). */
async function openApp(app, dir, root) {
  const { used } = await buildApp(app, dir, root);
  // what no page asks for: a mark for the host of esc, and the words about its parts. One file that a host does not give would keep the whole shell from standing
  for (const f of walk(dir)) if (/(^|[\\/])(\.[^\\/]+|README\.md|lock\.json|[^\\/]+\.guide\.json)$/.test(relative(dir, f))) rmSync(f);
  // The recordings that the app plays. Their names say nothing of what is in them, so the shell knows each by the hash of its bytes: a changed one is fetched again
  const list = join(dir, 'audio', 'files.json'), all = existsSync(list) ? Object.values(JSON.parse(readFileSync(list, 'utf8'))) : [], first = all.filter(f => /(rain|waves)\.mp3$/.test(f));
  if (all.length) for (const f of walk(join(dir, 'audio'))) if (f.endsWith('.mp3') && !all.includes(relative(join(dir, 'audio'), f).split(sep).join('/'))) rmSync(f); // one that the app does not play
  const files = names => names.map(f => join(dir, 'audio', f)), hash = f => `?h=${createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 12)}`;
  shell(dir, all.length ? { first: files(first), more: files(all.filter(f => !first.includes(f))) } : {}, [], hash, used);
}

/** The list of tools: tools.json for the tools, and tools.js for the homes. A script holds back the load of a page, so a home is never empty when it says that it is loaded. */
function listOf(dir, tools) {
  writeFileSync(join(dir, 'tools.json'), JSON.stringify(tools, null, 1) + '\n');
  writeFileSync(join(dir, 'tools.js'), `globalThis.hikiteTools = ${JSON.stringify(tools)};\n`);
}

/** Builds the tools of `root` into `out`. */
export async function buildTools(root, out) {
  const tools = find(root);
  mkdirSync(out, { recursive: true });
  for (const { part, id, name, load } of tools.filter(t => t.part !== 'create')) {
    await build({
      root: join(root, part, id), configFile: false, base: './', logLevel: 'warn', plugins: [bar, share({ part, id, name })],
      build: { outDir: join(out, id), emptyOutDir: true, modulePreload: { polyfill: false } },
    });
    // the pages of its pairs, before the shell: with no network they open too
    const html = readFileSync(join(out, id, 'index.html'), 'utf8');
    for (const pair of pairs(tools).filter(p => p.tool.id === id)) {
      mkdirSync(join(out, pair.path), { recursive: true });
      writeFileSync(join(out, pair.path, 'index.html'), pairPage(html, pair));
    }
    shell(join(out, id), enginesOf(join(out, id), join(root, part, id), join(root, 'kit'), load), ['../tools.json']);
  }
  // the apps of create/ that hikite shows in its own look, once Pedro has opened them
  for (const app of existsSync(join(root, 'create')) ? themed(root).filter(a => a.open) : []) await openApp(app, join(out, app.id), root);
  listOf(out, tools);
  return tools;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = join(here, 'dist');
  find(here); // a fault in a tool.json ends the build before it writes
  await build({ root: here, logLevel: 'warn' });
  cpSync(join(here, 'LICENSE'), join(dist, 'LICENSE.txt'));
  listOf(dist, find(here));
  shell(dist); // before the tools: the home keeps its own files only
  writeFileSync(join(dist, 'robots.txt'), robots()); writeFileSync(join(dist, 'sitemap.xml'), sitemap(find(here))); // after the shell: no visitor needs them
  const tools = await buildTools(here, dist);
  console.log(`build: dist/ (the home, ${tools.filter(t => t.part !== 'create').length} tools, ${tools.filter(t => t.part === 'create').length} addresses)`);
}
