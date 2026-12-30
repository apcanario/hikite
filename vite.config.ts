// The build (tools/build.mjs) and the unit tests. From the template; `include` and the homes are ours.
import { defineConfig } from 'vitest/config';
import { plugin as bar } from './kit/bar.mjs';
import { plugin as licences } from './tools/licences.mjs';
import { plugin as noindex } from './tools/noindex.mjs';
import { input, plugins } from './tools/privacy.mjs';
import { share } from './tools/share.mjs';

// hikiteOS, the three homes and the page info stand beside each other, so that all of them find tools.json and the tools by the same way
const homes = ['converter', 'editor', 'create', 'info'].map(id => new URL(`./${id}.html`, import.meta.url).pathname);

export default defineConfig({
  base: './', // the same files work at the root, in a folder of GitHub Pages and in the Android app
  plugins: [...plugins, bar, licences, noindex, share()],
  assetsInclude: ['**/*.heic', '**/*.tif', '**/*.psd'], // samples of the tests
  build: { modulePreload: { polyfill: false }, rolldownOptions: { input: [input, homes].flat() } },
  test: { include: ['{src,kit,converter,editor}/**/*.test.ts', 'tests/**/*.test.mjs'] },
});
