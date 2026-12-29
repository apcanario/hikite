// The build (tools/build.mjs) and the unit tests. From the template; `include` and the homes are ours.
import { defineConfig } from 'vitest/config';
import { input, plugins } from './tools/privacy.mjs';

// hikiteOS and the three homes stand beside each other, so that all of them find tools.json and the tools by the same way
const homes = ['converter', 'editor', 'create'].map(id => new URL(`./${id}.html`, import.meta.url).pathname);

export default defineConfig({
  base: './', // the same files work at the root, in a folder of GitHub Pages and in the Android app
  plugins,
  build: { modulePreload: { polyfill: false }, rolldownOptions: { input: [input, homes].flat() } },
  test: { include: ['{src,kit,converter,editor}/**/*.test.ts', 'tests/**/*.test.mjs'] },
});
