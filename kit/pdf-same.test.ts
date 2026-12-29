import { expect, test } from 'vitest';
import { isSame } from './pdf-same.ts';

/** 64 by 64 cells, white, and what is drawn on them: [x, y, how dark]. */
const page = (...cells: [number, number, number][]) => { const a = new Uint8ClampedArray(64 * 64 * 4).fill(255); for (const [x, y, v] of cells) a.set([v, v, v], (y * 64 + x) * 4); return a; };
const line = (y: number, v: number, x = 5) => Array.from({ length: 12 }, (_, i): [number, number, number] => [x + i, y, v]);
test('the same page, also a cell away', () => {
  expect([isSame(page(), page()), isSame(page(...line(9, 150)), page(...line(9, 150))), isSame(page(...line(9, 150)), page(...line(10, 150)))]).toEqual([true, true, true]);
});
test('a line that is not there, a weak one, and one too many', () => {
  const two = page(...line(9, 150), ...line(40, 150));
  expect([isSame(page(...line(9, 150)), page()), isSame(page(...line(9, 240)), page()), isSame(two, page(...line(9, 150))), isSame(page(...line(9, 150)), two)]).toEqual([false, false, false, false]);
});
