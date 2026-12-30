// Makes vdo.js, fnt.js and rdr.js in this folder: the drawing code of the three apps as they stand, bundled and not changed.
// node design/tries/apps/engines/make.mjs <folder with the clones of vdo, fnt and rdr> <folder with node_modules/paper, the version of fnt>
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
const [, , from, pack] = process.argv; if (!from) throw new Error('give the folder with the clones');
const VDO = `import { THEMES } from '${from}/vdo/src/themes/index.ts'; import { GROUNDS } from '${from}/vdo/src/themes/grounds.ts'; import { EFFECTS, over } from '${from}/vdo/src/effects/index.ts';
import { picture, inkOf } from '${from}/vdo/src/engine/film.ts'; import { Walk } from '${from}/vdo/src/engine/walk.ts'; import { Past } from '${from}/vdo/src/engine/past.ts'; import { glassFor } from '${from}/vdo/src/engine/stream.ts';
import { start, dress, pick, visit, rules, beatOf, themeOf, paletteAt, palettesOf, plainOf } from '${from}/vdo/src/mirrors/vdo/types.ts';
export { THEMES, GROUNDS, EFFECTS, start, dress, pick, palettesOf, plainOf };
const glasses = new Map(), quiet = { bass: 0, high: 0 };
/** One film: draw(g, w, h, seconds since the last picture). The state is that of vdo. */
export class Film {
  constructor(s) { this.set(s, true); this.time = 0; }
  set(s, fresh) { const was = this.s; this.s = s; if (fresh || was.work.call !== s.work.call) { this.walk = new Walk(themeOf(s.work), () => rules(this.s), visit(s)); this.walk.go(5.3); this.past = null; } else this.past?.again(); }
  of(m, w, h) { const k = this.s.work; return picture(themeOf(k), m.piece, m.u, { density: k.density / 100, size: k.size / 100, trail: k.trail / 100, w, h, ears: quiet, long: beatOf(k), t: m.t }, inkOf(themeOf(k), paletteAt(k), k.drift / 100)); }
  draw(g, w, h, dt) { const k = this.s.work, t = themeOf(k), long = beatOf(k); this.time += dt; if (t.light && !this.past) this.past = new Past(t, this.walk.place, long, m => this.of(m, w, h).layers[0].numbers);
    if (this.past) this.past.go(this.walk, dt, long); else this.walk.go(dt / long);
    const f = this.of({ piece: this.walk.piece, u: this.walk.u, t: this.walk.t }, w, h); if (this.past) f.trail = this.past.trail();
    f.over = over(Object.fromEntries(Object.entries(k.over).map(([i, v]) => [i, v / 100])), { seed: k.seed, t: this.time, loop: 0, kick: 0 }, quiet, w, h);
    let glass = glasses.get(t.id); if (!glass) glasses.set(t.id, glass = glassFor(t)); glass.fit?.(w, h); return glass.copy(g, w, h, f); }
  get scene() { return themeOf(this.s.work).scenes[this.walk.piece.visit.scene].id; }
  next() { this.walk.next({}, () => 0); }
}`;
const FNT = `export { SLIDERS, MORE, START, STOPS, shown, inside, ends } from '${from}/fnt/src/engine/sliders.ts'; export { TEN, TESTS } from '${from}/fnt/src/engine/tests.ts'; export { load } from '${from}/fnt/src/engine/shape.ts'; export { STYLES, SHAPES, RULES } from '${from}/fnt/src/engine/styles.ts';
export { FAMILIES, FORMS, NAME } from '${from}/fnt/src/engine/deco.ts'; export { build } from '${from}/fnt/src/font/build.ts'; export { liveFont } from '${from}/fnt/src/ui/live-font.ts';`;
const RDR = `export * as melody from '${from}/rdr/engine.js'; export * as harmony from '${from}/rdr/harmony.js'; export * as bloom from '${from}/rdr/bloom.js';`;
for (const [id, code] of Object.entries({ vdo: VDO, fnt: FNT, rdr: RDR })) {
  const out = await build({ configFile: false, resolve: { alias: pack ? { paper: join(pack, 'node_modules/paper') } : {} }, logLevel: 'error', root: join(from, id), publicDir: false, plugins: [{ name: 'entry', resolveId: i => i === 'the-entry' ? '\0entry' : null, load: i => i === '\0entry' ? code : null }], build: { write: false, minify: true, modulePreload: false, rollupOptions: { input: 'the-entry', preserveEntrySignatures: 'strict', output: { format: 'es', inlineDynamicImports: true } } } });
  const js = (Array.isArray(out) ? out[0] : out).output.filter(o => o.type === 'chunk'), at = execFileSync('git', ['-C', join(from, id), 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  writeFileSync(join(import.meta.dirname, `${id}.js`), `// Made by make.mjs from apcanario/${id} at ${at}: the engine as it stands. Do not edit.\n${id === 'fnt' ? `/*! In it: paper, MIT\n${readFileSync(join(import.meta.dirname, 'LICENSE-paper.txt'), 'utf8')}*/\n` : ''}${js[0].code}`); console.log(id, js.length, Math.round(js[0].code.length / 1024), 'kB');
}
