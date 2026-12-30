// The promise of this repo: a new tool changes no old one. The sample tools are made here and never published.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, expect, test } from 'vitest';
import { faults, find } from '../kit/tools.mjs';
import { names, sheet, themed } from '../tools/apps.mjs';
import { faces } from '../create/poster/build.js';
import { buildTools } from '../tools/site.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const box = mkdtempSync(join(root, 'node_modules', '.sample-'));
afterAll(() => rmSync(box, { recursive: true, force: true }));

const files = d => readdirSync(d, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name));
const prints = d => Object.fromEntries(files(d).map(f => [relative(d, f), createHash('sha256').update(readFileSync(f)).digest('hex')]));

function tool(id, more = {}, part = 'converter') {
  const dir = join(box, part, id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'tool.json'), JSON.stringify({ id, name: id, does: `does ${id}`, words: [id], takes: ['image/png'], gives: ['image/jpeg'], load: [], ...more }));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><title>${id}</title><script type="module" src="./main.ts"></script>`);
  writeFileSync(join(dir, 'main.ts'), `import { same } from '../../kit/same.ts';\ndocument.title = same('${id}');\n`);
}

test('a new tool changes no file of an old one', async () => {
  mkdirSync(join(box, 'kit'));
  writeFileSync(join(box, 'kit', 'same.ts'), 'export const same = (s: string) => s + new Date(0).toISOString();\n');
  tool('one'); tool('two');
  const out = join(box, 'out');
  await buildTools(box, out);
  const before = prints(out);
  expect(Object.keys(before).filter(f => f.startsWith('one')).length, 'the page, its code and its offline shell').toBeGreaterThan(2);
  tool('three');
  await buildTools(box, out);
  const after = prints(out);
  for (const [file, print] of Object.entries(before)) if (!/^tools\.js(on)?$/.test(file)) expect(after[file], file).toBe(print);
  expect(JSON.parse(readFileSync(join(out, 'tools.json'), 'utf8')).map(t => t.id)).toEqual(['one', 'three', 'two']);
});

test('a tool.json with a fault stops the build and says what is wrong', () => {
  tool('bad', { takes: ['png'], words: [] });
  expect(() => find(box)).toThrow(/takes: a list of file types[^]*|words: what people type/);
  rmSync(join(box, 'converter', 'bad'), { recursive: true });
  tool('last');
  expect(() => find(box)).toThrow(/"last" is a name of hikite itself/);
  rmSync(join(box, 'converter', 'last'), { recursive: true });
  tool('two', { lines: ['sing-pdf'] });
  expect(() => find(box)).toThrow(/lines: ids of other lines in kit\/planned\.ts/);
  tool('two', { lines: ['sign-pdf'] });
  expect(() => find(box)).not.toThrow();
  rmSync(join(box, 'converter', 'two'), { recursive: true });
  tool('one', {}, 'editor');
  expect(() => find(box)).toThrow(/the id "one" is taken/);
  rmSync(join(box, 'editor'), { recursive: true });
});

test('an engine that `load` names stands in no list of the first visit, and what belongs to it stands together; a name with no folder stops the build', async () => {
  const one = join(box, 'engines'), dir = join(one, 'converter', 'big');
  mkdirSync(join(dir, 'motor'), { recursive: true });
  writeFileSync(join(dir, 'tool.json'), JSON.stringify({ id: 'big', name: 'big', does: 'x', words: ['x'], takes: ['image/png'], gives: ['image/jpeg'], load: ['motor'] }));
  writeFileSync(join(dir, 'index.html'), '<!doctype html><title>big</title><script type="module" src="./main.ts"></script>');
  writeFileSync(join(dir, 'main.ts'), "const w = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });\nw.postMessage(1);\n");
  writeFileSync(join(dir, 'work.ts'), "import js from './motor/motor.js?url&no-inline';\nimport wasm from './motor/motor.wasm?url&no-inline';\nimport other from './other.bin?url&no-inline';\nonmessage = () => { void fetch(js); void fetch(wasm); void fetch(other); };\n");
  writeFileSync(join(dir, 'motor', 'motor.js'), 'export default 1;\n'); writeFileSync(join(dir, 'motor', 'motor.wasm'), 'wasm'); writeFileSync(join(dir, 'other.bin'), 'no engine');
  await buildTools(one, join(one, 'out'));
  const sw = readFileSync(join(one, 'out', 'big', 'sw.js'), 'utf8'), first = JSON.parse(/const FILES = (.*);/.exec(sw)[1]), later = JSON.parse(/const ENGINES = (.*);/.exec(sw)[1]);
  expect(first.filter(f => /motor/.test(f))).toEqual([]);
  expect(first.filter(f => /other|work/.test(f))).toHaveLength(2);
  expect(Object.keys(later)).toEqual(['motor']);
  expect(later.motor.map(f => f.replace(/-[\w-]{8}\./, '.')).sort()).toEqual(['./assets/motor.js', './assets/motor.wasm']);
  writeFileSync(join(dir, 'tool.json'), readFileSync(join(dir, 'tool.json'), 'utf8').replace('"motor"', '"lost"'));
  expect(() => find(one)).toThrow(/load: "lost" is no folder of this tool, nor of kit\//);
});

/** The imports of one tool that leave its folder for something else than kit/ and lib/. */
function leaks(base, dir) {
  return files(dir).filter(f => /\.(ts|mjs|js|css|html)$/.test(f)).flatMap(f => [...readFileSync(f, 'utf8').matchAll(/(?:from|import|@import|import\()\s*(?:url\()?['"](\.[^'"]+)['"]|(?:src|href)="(\.[^"]+)"/g)]
    .filter(m => !/\shref="[^"]*(\/|\.html)"/.test(` ${m[0]}`)).map(m => resolve(f, '..', m[1] ?? m[2]))
    .filter(to => ![dir, join(base, 'kit'), join(base, 'lib')].some(ok => to === ok || to.startsWith(ok + '/')))
    .map(to => `${relative(base, f)} takes ${relative(base, to)}`));
}

test('a tool imports from itself, kit/ and lib/ only', () => {
  tool('four');
  const dir = join(box, 'converter', 'four');
  expect(leaks(box, dir)).toEqual([]);
  writeFileSync(join(dir, 'more.ts'), "import '../one/main.ts';\n");
  expect(leaks(box, dir)).toEqual(['converter/four/more.ts takes converter/one/main.ts']);
  for (const t of find(root).filter(t => t.part !== 'create')) expect(leaks(root, join(root, t.part, t.id))).toEqual([]);
});

test('each folder of a part is a tool, and create/ holds addresses, and code only as the theme of an app', () => {
  expect(find(root).filter(t => t.part === 'create').map(t => t.address).sort()).toEqual(['chords/', 'escape/', 'fonts/', 'poster/', 'video/', ...['groovebox'].map(repo => `https://apcanario.github.io/${repo}/`)].sort());
  // from the root of an address of its own, https://hikite.org/, a way beside the site leads nowhere
  for (const [address, wrong] of [['../esc/', 1], ['esc/', 1], ['https://hikite.org/esc/', 1], ['https://apcanario.github.io/esc', 1], ['https://apcanario.github.io/esc/', 0]]) expect(faults({ id: 'x', name: 'x', does: 'x', words: ['x'], address }, 'create', 'x'), address).toHaveLength(wrong);
  // an app with a theme (tools/apps.mjs) has the theme beside its address and nothing of the app itself; it takes only from its folder, kit/ and lib/
  const all = themed(root).map(a => join(root, 'create', a.id));
  expect(all.map(d => relative(join(root, 'create'), d))).toEqual(['chords', 'escape', 'fonts', 'poster', 'video']);
  for (const f of files(join(root, 'create'))) expect(f).toMatch(all.some(d => f.startsWith(d + '/')) ? /(\.ts|\.js|\.page\.mjs|style\.css|tool\.json|README\.md)$/ : /(tool\.json|README\.md)$/);
  for (const d of all) expect(leaks(root, d)).toEqual([]);
});

test('an app with a theme is on the site only when its tool.json says open', () => {
  const dir = join(box, 'create', 'later'), say = more => writeFileSync(join(dir, 'tool.json'), JSON.stringify({ id: 'later', name: 'later', does: 'waits', words: ['later'], address: 'https://apcanario.github.io/far/', ...more }));
  mkdirSync(dir, { recursive: true });
  try {
    say({ open: false }); expect(() => find(box)).toThrow(/create\/later: open, but it has no theme\.ts/);
    writeFileSync(join(dir, 'theme.ts'), 'export default {};\n');
    expect([find(box).find(t => t.id === 'later').address, themed(box)]).toEqual(['https://apcanario.github.io/far/', [{ id: 'later', name: 'later', does: 'waits', open: false, repo: 'far' }]]);
    say({ open: true }); expect(find(box).find(t => t.id === 'later').address).toBe('later/');
    say({ open: 'yes' }); expect(() => find(box)).toThrow(/open: true or false/);
  } finally { rmSync(join(box, 'create'), { recursive: true, force: true }); }
});

test('the look of hikite as names for an app with no armory: each colour once, light and dark', () => {
  const css = names(readFileSync(join(root, 'front/design/tokens.css'), 'utf8'));
  expect(css).toMatch(/--big: light-dark\(#efeeeb, #000000\);/);
  expect(css).toMatch(/--letter: #161614;/);
  expect(css).not.toMatch(/:host|\/\*/);
});

test('the frame of the apps gets the places of an app, and a place that is missing or not known stops the build', async () => {
  const dir = join(root, 'create/poster'), { default: places } = await import('../create/poster/places.js');
  const css = sheet({ dir, places });
  expect(css).not.toMatch(/%[a-z]/); expect(css).toContain('.app {'); expect(css.indexOf('.keptgrid')).toBeGreaterThan(css.indexOf('.actions'));
  const { foot, ...less } = places; expect(foot).toBe('.actions'); expect(() => sheet({ dir, places: less })).toThrow(/no place "foot"/);
  expect(() => sheet({ dir, places: { ...places, roof: '.x' } })).toThrow(/the frame has no place "roof"/);
  expect(sheet({ dir: join(root, 'create/escape') })).toBe(readFileSync(join(root, 'create/escape/style.css'), 'utf8'));
});

test('the fonts of poster: each face that the app can ask for is looked for', () => {
  const f = (family, weight, italic) => ({ family, weight, ...(italic ? { italic } : {}) });
  const all = faces({ weights: { One: [400, 900] }, japanese: { voices: { heavy: { family: 'Ja', weights: [700] } } }, pairings: { swiss: [{ id: 'a', display: f('One', 700), serif: f('Two', 400, true) }], punk: [{ id: 'b', display: f('Three', 400), cut: [f('Four', 800)] }] } });
  expect([...all.keys()].sort()).toEqual(['Four|800|false', 'Ja|700|false', 'One|400|false', 'One|700|false', 'One|900|false', 'Three|400|false', 'Two|400|true']);
  expect(faces(JSON.parse(readFileSync(join(root, 'node_modules/rstr/src/data/pairings.json'), 'utf8'))).size).toBeGreaterThan(300);
});

test('the real build puts escape on the site, open to search machines, with the way back', async () => {
  const one = join(box, 'opened'), dir = join(one, 'create', 'escape');
  for (const d of ['create/escape', 'kit/scenes', 'kit/offline.ts', 'kit/app/signs.ts']) cpSync(join(root, d), join(one, d), { recursive: true });
  await buildTools(one, join(one, 'out'));
  const page = readFileSync(join(one, 'out/escape/index.html'), 'utf8');
  expect(page).toMatch(/<title>escape<\/title>/); expect(page).not.toMatch(/noindex/); expect(page).toMatch(/name="tdm-reservation"/); expect(page).not.toMatch(/ks esc/);
  expect(page).toMatch(/<link rel="icon" href="data:image\/svg\+xml,/); expect(page).toContain('<meta name="description" content="Sound and moving pictures to calm down with">');
  // each file that the shell asks for is there, with no hidden one, and a recording is known by its bytes: a changed one has another name for the shell
  const sw = readFileSync(join(one, 'out/escape/sw.js'), 'utf8'), kept = JSON.parse(/const FILES = (.*);/.exec(sw)[1]), late = Object.values(JSON.parse(/const ENGINES = (.*);/.exec(sw)[1])).flat();
  expect(late).toHaveLength(5);
  for (const f of late) { const [path, hash] = f.split('?h='); expect(createHash('sha256').update(readFileSync(join(one, 'out/escape', path))).digest('hex').slice(0, 12), f).toBe(hash); }
  expect(kept.filter(f => /\/\.|\.mp3/.test(f.slice(1)))).toEqual([]);
  expect(readFileSync(join(one, 'out/escape/front/theme.js'), 'utf8')).toContain('../#create');
  expect(JSON.parse(readFileSync(join(one, 'out/tools.json'), 'utf8')).map(t => t.address)).toEqual(['escape/']);
}, 20000);
