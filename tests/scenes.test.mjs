// The eleven scenes (design/tries/scenes/): one drawer for all, one small interface, and nothing of the page around them.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NAMES, SCENES, STILL } from '../design/tries/scenes/index.js';

globalThis.ImageData ??= class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
const DAY = { big: '#f0f0f0', T: ['#d0d0d0', '#a0a0a0', '#808080', '#101010'], sun: '#ff8800' }, W = 195, H = 300, folder = new URL('../design/tries/scenes/', import.meta.url);
// a canvas that keeps the pixels that are put on it, one number for each
function canvas(w = W, h = H, k = 1) {
  const px = new Int32Array(w * k * h * k), g = { fillStyle: '#000000', getTransform: () => ({ a: k, d: k, e: 0, f: 0 }), beginPath() {}, arc() {}, fill() {}, stroke() {},
    putImageData({ data, width }, x, y, left, top, wide, high) { const from = new Int32Array(data.buffer, data.byteOffset); for (let j = 0; j < high; j++) px.set(from.subarray((top + j) * width + left, (top + j) * width + left + wide), (y + top + j) * w * k + x + left); } };
  return { g, px };
}
const draw = (id, f = {}, k = 1) => { const c = canvas(f.w, f.h, k); SCENES[id](c.g, { w: W, h: H, t: STILL, ...DAY, ...f }); return c.px; };
const tone = css => { const v = parseInt(css.slice(1), 16); return (255 << 24 | (v & 255) << 16 | v & 0xff00 | v >> 16) | 0; };

describe('the folder', () => {
  it('has eleven scenes, each with a name for people', () => { expect(Object.keys(SCENES)).toEqual(['tide', 'rings', 'light', 'wind', 'ink', 'drift', 'wave', 'aurora', 'mountain', 'river', 'whirl']); expect(Object.keys(NAMES)).toEqual(Object.keys(SCENES)); });
  it('goes to another app as it is: it imports only from itself and knows no page', () => {
    for (const f of readdirSync(folder).filter(f => f.endsWith('.js'))) { const code = readFileSync(new URL(f, folder), 'utf8').replace(/(^|\s)\/\/.*$/gm, ''); expect([f, code.match(/\b(document|window|location|getComputedStyle|matchMedia|requestAnimationFrame)\b/)]).toEqual([f, null]); for (const [, from] of code.matchAll(/from '([^']+)'/g)) expect(from).toMatch(/^\.\/\w+\.js$/); }
  });
  it('has one drawer: no scene puts pixels on a canvas by itself', () => { for (const f of ['six.js', 'five.js', 'index.js']) expect(readFileSync(new URL(f, folder), 'utf8')).not.toMatch(/ImageData|Int32Array/); });
});

describe.each(Object.keys(SCENES))('%s', id => {
  it('takes its colours from the look: the ground, tones and the strong colour, each somewhere pure', () => { const seen = new Set(draw(id)); for (const c of [DAY.sun, DAY.T[3]]) expect(seen.has(tone(c))).toBe(true); expect(DAY.T.slice(0, 3).filter(c => seen.has(tone(c))).length).toBeGreaterThan(0); expect(seen.has(tone(DAY.big))).toBe(true); });
  it('gives the same picture for the same moment, and another one a second later', () => { const a = draw(id); draw(id, { t: 77 }); expect(draw(id)).toEqual(a); expect(draw(id, { t: STILL + 1 })).not.toEqual(a); });
  it('a part is the same picture, cut out', () => {
    const whole = draw(id), x0 = 41, y0 = 57, part = draw(id, { part: { x: x0, y: y0, w: 90, h: 171 } }); let far = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = part[y * W + x], b = whole[y * W + x]; if (x < x0 || x >= x0 + 90 || y < y0 || y >= y0 + 171) { if (a !== 0) far += 1000; } else for (const s of [0, 8, 16]) if (Math.abs((a >> s & 255) - (b >> s & 255)) > 24) { far++; break; } }
    expect(far).toBeLessThan(8); // where the ends of two pieces meet, a cut can move a soft pixel
  });
  it('fills a strip, a wide window and one that is a pixel high', () => { for (const [w, h] of [[90, 640], [700, 220], [40, 1]]) { const px = draw(id, { w, h }); expect(px.every(p => p >>> 24 === 255)).toBe(true); } });
});

describe('a colour', () => {
  // a canvas writes each colour back in one form
  const own = c => ({ '#000': '#000000', 'rgb(0, 0, 0)': '#000000', 'oklch(0.9 0.05 200)': 'oklch(0.9 0.05 200)' })[c] ?? c, night = big => { const c = canvas(100, 100); let v = '#000000'; Object.defineProperty(c.g, 'fillStyle', { get: () => v, set: x => { v = own(x); } }); SCENES.wave(c.g, { w: 100, h: 100, t: STILL, big, T: ['#202020', '#404040', '#606060', '#e0e0e0'], sun: '#ff8800' }); return c.px; };
  it('gives the same picture in each form', () => { expect(night('#000')).toEqual(night('#000000')); expect(night('rgb(0, 0, 0)')).toEqual(night('#000000')); });
  it('that the sheet cannot take is said, and not drawn as black', () => expect(() => night('oklch(0.9 0.05 200)')).toThrow('opaque colours'));
});
