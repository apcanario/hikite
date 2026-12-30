// Makes reader.js again. Run in an empty folder that has this folder's entry.js and build.mjs, after:
//   npm i --ignore-scripts @prose-reader/mobi-to-epub@53.0.0 parse5@8.1.1 esbuild
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

/** The one change to the code of another: the reader of HUFF/CDIC has no limit, so a small book of a stranger could fill all memory.
    A record of text or a phrase of its list is never over 64 KB, and all of them together never over 512 MB. */
const limit = {
  name: 'limit',
  setup: b => b.onLoad({ filter: /mobi-to-epub[\\/]dist[\\/]index\.js$/ }, ({ path }) => {
    const code = readFileSync(path, 'utf8'), at = 'n.push(m.data);', from = 'u = (t) => {\n\t\tlet n = [], s = t.length * 8;';
    if (code.split(at).length !== 2 || code.split(from).length !== 2) throw new Error('the reader of HUFF/CDIC is not as it was: look at it again');
    return { contents: code.replace(from, 'spent = 0, u = (t) => {\n\t\tlet n = [], s = t.length * 8, own = 0;').replace(at, 'n.push(m.data); own += m.data.length; if (own > 65536 || (spent += m.data.length) > 536870912) throw new e("large", "The text is too large");'), loader: 'js' };
  }),
};
await build({
  entryPoints: ['entry.js'], bundle: true, format: 'esm', target: 'es2022', minify: true, outfile: 'reader.js', legalComments: 'inline', charset: 'utf8', plugins: [limit],
  banner: { js: '// @prose-reader/mobi-to-epub 53.0.0 (MIT, its reading follows foliate-js, MIT) and parse5 8.1.1 (MIT), with entities (BSD-2-Clause). Made by build.mjs; not changed by hand. README.md.' },
});
