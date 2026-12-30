// The app installs, and the files from the toolkit are looked at. Yours: add your own tests of logic beside the code, as src/<name>.test.ts.
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const at = name => new URL(`../${name}`, import.meta.url);
const read = name => readFileSync(at(name), 'utf8');

test('the manifest can be installed', () => {
  const m = JSON.parse(read('public/manifest.webmanifest'));
  for (const key of ['name', 'short_name', 'start_url', 'display', 'theme_color', 'background_color']) expect(m[key], key).toBeTruthy();
  for (const size of ['192x192', '512x512']) expect(m.icons.some(i => i.sizes === size), size).toBe(true);
  for (const icon of m.icons) expect(existsSync(at(`public/${icon.src}`)), icon.src).toBe(true);
});

test('each home has the logo in every size, and the maskable one is a drawing of its own', () => {
  const m = JSON.parse(read('public/manifest.webmanifest'));
  expect(m.icons.filter(i => i.purpose === 'maskable').map(i => i.src)).toEqual(['icon-maskable-512.png']);
  for (const page of ['index.html', 'converter.html', 'editor.html', 'create.html', 'info.html', 'src/privacy.html'])
    for (const file of ['favicon.ico', 'icon.svg', 'apple-touch-icon.png']) {
      expect(read(page), page).toContain(`href="/${file}"`);
      expect(existsSync(at(`public/${file}`)), file).toBe(true);
    }
});

test('the page links the manifest and registers the offline shell', () => {
  expect(read('index.html')).toMatch(/rel="manifest"/);
  expect(read('src/main.ts')).toMatch(/^offline\(\);$/m);
  expect(read('kit/offline.ts')).toMatch(/serviceWorker\.register\('\.\/sw\.js'\)/);
});

test('npm test names each folder that came from the toolkit', () => {
  const words = JSON.parse(read('package.json')).scripts.test.split(' ');
  for (const folder of ['lib', 'engines', 'look']) if (existsSync(at(folder))) expect(words, `tools/taken.mjs ${folder}`).toContain(folder);
});
