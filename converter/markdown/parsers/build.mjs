// Makes parsers.js again. Run in an empty folder that has this folder's entry.js and build.mjs, after:
//   npm i --ignore-scripts markdown-it@15.3.0 markdown-it-footnote@4.2.0 parse5@8.1.1 esbuild
import { build } from 'esbuild';

await build({
  entryPoints: ['entry.js'], bundle: true, format: 'esm', target: 'es2022', minify: true, outfile: 'parsers.js', legalComments: 'inline', charset: 'utf8',
  banner: { js: '// markdown-it 15.3.0, markdown-it-footnote 4.2.0 and parse5 8.1.1 (MIT), with what is inside them (MIT, BSD-2-Clause). Made by build.mjs; not changed by hand. README.md.' },
});
