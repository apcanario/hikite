import { expect, test } from 'vitest';
import { isSame, type Dots } from './pdf-same.ts';

/** A white page of 340 by 480 dots, and what is drawn on it: how dark a dot is, from its place. */
const page = (dark: (x: number, y: number) => number = () => 0): Dots => { const width = 340, height = 480, data = new Uint8ClampedArray(width * height * 4); for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.fill(255 - dark(x, y), (y * width + x) * 4, (y * width + x) * 4 + 4); return { data, width, height }; };
/** Words: strokes of a dot with two dots between them, four dots high, in lines. */
const words = (lines: number[], ink = 200, more = 0) => (x: number, y: number) => lines.some(l => y >= l + more && y < l + 4 + more) && x > 40 && x < 100 && x % 3 === 0 ? ink : 0;
/** Squares of 11.7 dots, black or white, as a code that a phone reads, with white around it. */
const code = (move: number, turned = false) => (x: number, y: number) => { const [u, v] = turned ? [339 - x, 479 - y] : [x + move, y + move]; if (u < 20 || v < 20 || u > 319 || v > 459) return 0; const cx = Math.floor(u / 11.7), cy = Math.floor(v / 11.7); return (cx * 7919 + cy * 104_729 + cx * cy * 31) % 5 > 1 ? 255 : 0; };
test('the same page, also when its edges stand a dot away', () => {
  expect([isSame(page(), page()), isSame(page(words([90])), page(words([90]))), isSame(page(words([90])), page(words([90], 200, 1))), isSame(page(code(0)), page(code(1)))]).toEqual([true, true, true, true]);
});
test('a line that is not there, a weak one, one too many, and a page upside down', () => {
  expect([isSame(page(words([90])), page()), isSame(page(words([90], 30)), page()), isSame(page(words([90, 300])), page(words([90]))), isSame(page(words([90])), page(words([90, 300]))), isSame(page(code(0)), page(code(0, true)))]).toEqual([false, false, false, false, false]);
});
test('pictures of two sizes are not the same', () => { expect(isSame(page(), { data: new Uint8ClampedArray(4), width: 1, height: 1 })).toBe(false); });
