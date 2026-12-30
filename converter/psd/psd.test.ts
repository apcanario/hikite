import { expect, test } from 'vitest';
import * as ag from './ag-psd/psd.js';
import cmyk from './samples/cmyk.psd?inline';
import deep from './samples/deep.psd?inline';
import grey from './samples/grey.psd?inline';
import layers from './samples/layers.psd?inline';
import twins from './samples/twins.psd?inline';
import clear from './samples/see-through.psd?inline';
import { LIMIT, read, Refused } from './file.ts';
import { png } from './png.ts';
import { open } from './psd.ts';
import { about, layerNames, newName, safe } from './words.ts';

const bytes = (url: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
const dot = ({ width, data }: { width: number; data: Uint8ClampedArray }, x: number, y: number) => [...data.slice((y * width + x) * 4, (y * width + x) * 4 + 4)];
const near = (is: number[], should: number[]) => is.forEach((v, i) => expect(Math.abs(v - should[i]!), `${is} and ${should}`).toBeLessThan(5));
const why = (b: Uint8Array<ArrayBuffer>) => { try { open(ag, b); } catch (e) { if (e instanceof Refused) return e.why; throw e; } return ''; };
/** Where the section of the resources ends its length, and the sections after it. */
const sections = (b: Uint8Array) => { const v = new DataView(b.buffer), colours = 26, resources = colours + 4 + v.getUint32(colours), layer = resources + 4 + v.getUint32(resources); return { v, resources, layer }; };

test('the flat picture at full size, and each layer with its name, its size and its dots', () => {
  const psd = open(ag, bytes(layers)), flat = psd.flat();
  expect([flat.width, flat.height]).toEqual([64, 48]);
  near(dot(flat, 1, 1), [220, 60, 40, 255]);
  expect(psd.layers.map(l => [l.name, l.width, l.height, l.hidden])).toEqual([
    ['not seen', 12, 12, true],
    ['signs - ../..\\up/and out', 8, 8, false],
    ['signs - <script>alert(1)</script>', 10, 10, false],
    ['twin #1', 16, 12, false],
    ['twin', 20, 20, false],
    ['ground', 64, 48, false],
  ]);
  near(dot(psd.layers.at(-2)!.dots(), 0, 0), [30, 90, 200, 255]);
  expect(psd.differs).toMatchObject({ groups: 1, hidden: 1, masks: 1, blend: 1, see: 1 });
});
test('names with a path or the same name do not leave the ZIP or overwrite each other', () => {
  const names = layerNames(open(ag, bytes(layers)).layers);
  for (const n of names) { expect(n).not.toMatch(/[/\\<>]|\.\./); }
  expect(new Set(names.map(n => n.toLowerCase())).size).toBe(names.length);
  expect(layerNames([{ name: 'a', hidden: false }, { name: 'a', hidden: false }])).toEqual(['01 a.png', '02 a.png']);
  expect([safe('..'), safe('/'), safe('a\u202egnp.exe'), safe('x'.repeat(99)).length]).toEqual(['layer', 'layer', 'agnp.exe', 60]);
});
test('two layers with one name become two files', () => {
  const psd = open(ag, bytes(twins));
  expect(psd.layers.map(l => l.name)).toEqual(['twin', 'twin']);
  expect(layerNames(psd.layers)).toEqual(['01 twin.png', '02 twin.png']);
  expect(dot(psd.layers[0]!.dots(), 0, 0)).not.toEqual(dot(psd.layers[1]!.dots(), 0, 0));
});
test('grey, CMYK, 16 bits and see-through dots come out as they look', () => {
  near(dot(open(ag, bytes(grey)).flat(), 3, 3), [128, 128, 128, 255]);
  const print = open(ag, bytes(cmyk)), [r, g, b] = dot(print.flat(), 5, 5);
  expect(print.head.mode).toBe('cmyk');
  expect(b! > g! && g! > r!, `${[r, g, b]} is still a blue`).toBe(true);
  const wide = open(ag, bytes(deep));
  expect(wide.head.depth).toBe(16);
  near(dot(wide.flat(), 0, 0), [255, 0, 0, 255]); near(dot(wide.flat(), 0, 29), [0, 0, 255, 255]);
  const through = open(ag, bytes(clear)).flat();
  expect(dot(through, 0, 0)[3]).toBe(0);
  near(dot(through, 10, 10), [0, 255, 0, 128]);
});
test('a PNG keeps each dot as it is, also a half see-through one', async () => {
  const data = new Uint8ClampedArray([10, 200, 30, 40, 1, 2, 3, 255, 250, 251, 252, 0, 9, 8, 7, 6]);
  const made = new Uint8Array(await (await png({ width: 2, height: 2, data })).arrayBuffer());
  const start = 33, size = new DataView(made.buffer).getUint32(start), rows = new Uint8Array(await new Response(new Blob([made.slice(start + 8, start + 8 + size)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const out = new Uint8Array(16);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 8; x++) out[y * 8 + x] = rows[y * 9 + 1 + x]! + (y ? out[x]! : 0);
  expect([...out]).toEqual([...data]);
});
test('a PSD that was saved without its flat picture says so, and its layers still come', () => {
  const b = bytes(layers), { v, resources } = sections(b);
  // the resource 1057, "version info", with "no real flat picture": as Photoshop writes it without "Maximize compatibility"
  const mark = [56, 66, 73, 77, 4, 33, 0, 0, 0, 0, 0, 6, 0, 0, 0, 1, 0, 0];
  const made = Uint8Array.from([...b.subarray(0, resources + 4), ...mark, ...b.subarray(resources + 4)]);
  new DataView(made.buffer).setUint32(resources, v.getUint32(resources) + mark.length);
  const psd = open(ag, made);
  expect(psd.head.flat).toBe('none');
  expect(psd.layers).toHaveLength(6);
  const facts = { head: psd.head, differs: psd.differs, layers: psd.layers };
  expect(about(facts, 'picture').no).toContain('no flat picture');
  expect(about(facts, 'layers').no).toBe('');
});
test('an empty file, another kind, a broken one, and one that says it is huge', () => {
  expect(why(new Uint8Array(0))).toBe('empty');
  expect(why(new TextEncoder().encode('\x89PNG'))).toBe('other');
  const whole = bytes(layers);
  for (const at of [5, 20, 30, 200, whole.length - 40]) expect(why(whole.slice(0, at)), `cut at ${at}`).toBe('broken');
  const huge = whole.slice(), v = new DataView(huge.buffer);
  v.setUint32(14, 30_000); v.setUint32(18, 30_000);
  expect(why(huge)).toBe('large');
  v.setUint32(14, 4_000_000_000);
  expect(why(huge)).toBe('large');
});
test('too many layers are refused from the count in the head, before a layer is read', () => {
  const b = bytes(layers), { v, layer } = sections(b);
  v.setInt16(layer + 8, -(LIMIT.layers + 1));
  expect(() => read(b)).toThrow(expect.objectContaining({ why: 'layers' }));
});
test('a layer that says it is very large in a small file is not unpacked', () => {
  const b = bytes(layers), { v, layer } = sections(b);
  // the box of the first layer record: bottom and right
  v.setInt32(layer + 18, 29_000); v.setInt32(layer + 22, 29_000);
  expect(why(b)).toBe('large');
});
test('the new file never has the name of the original', () => {
  expect([newName('a.psd', 'picture'), newName('a.psd', 'layers'), newName('a.png', 'picture')]).toEqual(['a.png', 'a-layers.zip', 'a-new.png']);
});
