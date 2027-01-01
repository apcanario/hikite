// The apps of create that hikite shows in its own look: one app, two themes. The app comes from its own repo, at the commit in package.json; here stands only the theme, in create/<id>/theme.ts and style.css.
//   node tools/apps.mjs                 builds each app with a theme into .apps/<id>/, to look at it and to test it
//   node tools/apps.mjs --take <repo> [commit]    a new commit of an app: package.json and the lock; without a commit, the newest of its main
// The site has an app only when its tool.json says "open": true (tools/site.mjs). Before that nobody sees it: Pedro says yes to the pictures of the built app first, as he did for escape on 30 December 2026.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import { tagged } from './share.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));
/** The apps with a theme: the repo is the word in the address, as "https://apcanario.github.io/esc/". */
export const themed = (root = here) => readdirSync(join(root, 'create'), { withFileTypes: true }).filter(e => e.isDirectory() && existsSync(join(root, 'create', e.name, 'theme.ts')))
  .map(e => { const tool = JSON.parse(readFileSync(join(root, 'create', e.name, 'tool.json'), 'utf8')); return { id: e.name, name: tool.name, does: tool.does, open: tool.open === true, repo: tool.address.split('/').at(-2) }; });

/** The names of the look of hikite for a page with no armory: each colour once for the light and the dark (front/design/tokens.css), then the two faces. */
export function names(tokens) {
  const [, day, night] = /:host \{([^]*?)\n\}\n:host\(\[data-mode="dark"\]\) \{([^]*?)\n\}/.exec(tokens), list = t => [...t.matchAll(/^\s*(--[\w-]+): (.*?);/gm)].map(m => [m[1], m[2]]), dark = new Map(list(night));
  return `:root {\n${list(day).map(([k, v]) => `  ${k}: ${dark.has(k) ? `light-dark(${v}, ${dark.get(k)})` : v};`).join('\n')}\n}\n`;
}
/** The sheet of an app: the frame of kit/app/ with the places that create/<id>/places.js names, then its own style.css. An app with no such file has its own sheet alone. */
export function sheet(from, root = here) {
  const own = readFileSync(join(from.dir, 'style.css'), 'utf8');
  if (!from.places) return own;
  const seen = new Set(), text = readFileSync(join(root, 'kit/app/frame.css'), 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/%([a-z][a-z-]*)/g, (_, name) => { if (!from.places[name]) throw new Error(`${from.dir}/places.js: no place "${name}"`); seen.add(name); return from.places[name]; });
  for (const name of Object.keys(from.places)) if (!seen.has(name)) throw new Error(`${from.dir}/places.js: the frame has no place "${name}"`);
  return `${text}\n${own}`;
}
const said = async file => existsSync(file) ? import(pathToFileURL(file).href) : {};
const face = (name, file, weight) => `@font-face { font-family: "${name}"; src: url(fonts/${file}) format("woff2"); font-weight: ${weight}; font-display: swap; }\n`;

/** Builds one app with its theme into `out`. create/<id>/build.js can say more: `tool`, the file of the app that builds it, `over` (the sheets of the app stay under those of the theme, for an app that can do that), `words` of the built app that are others here, files that go `out`, and what to `bring`. */
export async function buildApp({ id, repo, name, does }, out, root = here) {
  const app = join(here, 'node_modules', repo), from = join(root, 'create', id), theme = mkdtempSync(join(tmpdir(), `hikite-${id}-`)), more = await said(join(from, 'build.js')), { default: places } = await said(join(from, 'places.js'));
  try {
    mkdirSync(join(theme, 'front'));
    const made = await build({ root: from, configFile: false, logLevel: 'warn', build: { write: false, lib: { entry: join(from, 'theme.ts'), formats: ['es'], fileName: 'theme' }, rolldownOptions: { output: { codeSplitting: false } } } });
    writeFileSync(join(theme, 'front/theme.js'), (Array.isArray(made) ? made[0] : made).output.find(o => o.type === 'chunk').code);
    writeFileSync(join(theme, 'front/parts.css'), places ? ':root {}\n' : '');
    writeFileSync(join(theme, 'tokens.css'), face('hikite/DM Sans', 'dm-sans-latin-wght-normal.woff2', '100 1000') + face('hikite/Space Mono', 'space-mono-latin-400-normal.woff2', '400') + names(readFileSync(join(here, 'front/design/tokens.css'), 'utf8')));
    writeFileSync(join(theme, 'style.css'), sheet({ dir: from, places }, here));
    cpSync(join(here, 'front/fonts'), join(theme, 'fonts'), { recursive: true });
    execFileSync(process.execPath, [join(app, more.tool ?? 'tools/build.mjs'), '--theme', theme, '--out', out, '--name', name, ...(more.over ? ['--over'] : [])], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, NODE_ENV: 'production' } }); // vitest says `test`, and an app built so can lack its worker
    for (const [where, old, ours] of more.words ?? []) {
      const files = readdirSync(out, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => where.test(f)).map(f => [join(out, f), readFileSync(join(out, f), 'utf8')]), next = files.map(([f, t]) => [f, t.replaceAll(old, () => ours), t]).filter(([, a, b]) => a !== b);
      if (!next.length) throw new Error(`${id}: ${old} is not in the built app any more (create/${id}/build.js)`);
      for (const [f, t] of next) writeFileSync(f, t);
    }
    for (const f of more.out ?? []) rmSync(join(out, f));
    await more.bring?.({ app, to: out, cache: join(here, 'node_modules/.cache/hikite') });
    const page = join(out, 'index.html'), text = readFileSync(page, 'utf8'), own = `https://apcanario.github.io/${repo}/privacy.html`;
    if (!more.words && !text.includes(`href="${own}"`)) throw new Error(`${id}: no link to ${own}. The page about privacy is that of hikite here, for the app stands on its site`);
    // its line for a list, the tags of a link (tools/share.mjs), and its icon in the colour of create, as on the homes
    const sun = /--i-sun: (#\w+);/.exec(readFileSync(join(here, 'front/design/tokens.css'), 'utf8'))[1], icon = encodeURIComponent(readFileSync(join(here, `design/icons/line/${id}.svg`), 'utf8').trim().replaceAll('currentColor', sun)).replaceAll("'", '%27');
    writeFileSync(page, tagged(text.replace('</head>', () => `<meta name="description" content="${does}">\n<link rel="icon" href="data:image/svg+xml,${icon}">\n</head>`).replace(`href="${own}"`, 'href="../privacy.html"'), { part: 'create', path: `${id}/`, name }));
    return { used: more.used ?? [] };
  } finally { rmSync(theme, { recursive: true, force: true }); }
}

/** A new commit of an app. package.json is the one place that names it. */
function take(repo, commit) {
  if (!themed().some(a => a.repo === repo)) throw new Error(`${repo}: no app of create/ has a theme and this repo`);
  const to = commit ?? execFileSync('git', ['ls-remote', `https://github.com/apcanario/${repo}`, 'refs/heads/main'], { encoding: 'utf8' }).split('\t')[0];
  if (!/^[0-9a-f]{40}$/.test(to)) throw new Error(`${repo}: no commit found`);
  const file = join(here, 'package.json'), text = readFileSync(file, 'utf8'), next = text.replace(new RegExp(`("${repo}": "https://codeload.github.com/apcanario/${repo}/tar.gz/)[0-9a-f]{40}`), `$1${to}`);
  if (next === text) return console.log(`${repo}: already at ${to.slice(0, 7)}`);
  writeFileSync(file, next); execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: here, stdio: 'inherit' });
  console.log(`${repo}: now at ${to.slice(0, 7)}. Then: npm run apps, npm run page-create`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--take');
  if (at > 0) take(process.argv[at + 1], process.argv[at + 2]);
  else { rmSync(join(here, '.apps'), { recursive: true, force: true }); for (const a of themed()) { await buildApp(a, join(here, '.apps', a.id)); console.log(`apps: .apps/${a.id}/${a.open ? '' : ', closed: not on the site'}`); } }
}
