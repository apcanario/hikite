// Makes psd.js again. Run in an empty folder that has this folder's entry.js, pako.js, jpeg.js and build.mjs, after:
//   npm i --ignore-scripts ag-psd@34.4.2 base64-js@1.5.1 fflate@0.8.4 esbuild
import { build } from 'esbuild';
import { resolve } from 'node:path';

await build({
  entryPoints: ['entry.js'], bundle: true, format: 'esm', target: 'es2022', outfile: 'psd.js', legalComments: 'inline', charset: 'utf8',
  banner: { js: '// ag-psd 34.4.2 (MIT), its reader only, with base64-js 1.5.1 (MIT) and fflate 0.8.4 (MIT). Made by build.mjs; not changed by hand. README.md.' },
  plugins: [{ name: 'own', setup(b) {
    b.onResolve({ filter: /^pako$/ }, () => ({ path: resolve('pako.js') }));
    b.onResolve({ filter: /^\.\/jpeg$/ }, () => ({ path: resolve('jpeg.js') }));
  } }],
});
