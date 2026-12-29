import { expect, test } from 'vitest';
import { about, chosen, scaleOf } from './words.ts';

const page = (ticked = false) => ({ ticked });
test('ticked pages go alone; with none ticked all go, and that is said', () => {
  expect(chosen([page(), page(true)])).toEqual([page(true)]);
  expect(chosen([page(), page()])).toHaveLength(2);
  expect(about('image/png', [page()])).toMatchObject({ good: 'Every line is sharp. The file is often larger. The page becomes one picture.', main: 'Convert to PNG' });
  expect(about('image/jpeg', [page(), page(true), page(true)])).toMatchObject({ good: 'Small, and opens everywhere. The 2 pages that are ticked become 2 pictures, in one ZIP.', main: 'Convert 2 pages to JPEG' });
  expect(about('image/png', [page()]).lost).not.toContain('A little detail');
});
test('200 dots for an inch, and fewer for a page that no phone could hold', () => {
  expect(595 * scaleOf({ width: 595, height: 842 })).toBeCloseTo(1652.8, 0);
  const s = scaleOf({ width: 14_400, height: 14_400 }), long = scaleOf({ width: 14_400, height: 20 });
  expect((14_400 * s) ** 2).toBeLessThan(16_777_216); expect(14_400 * long).toBeLessThanOrEqual(16_383);
});
