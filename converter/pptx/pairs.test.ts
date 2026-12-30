// The pages of the pairs (item 21) come from tool.json. Here: it says all that the code of this tool does, and no more.
import { expect, test } from 'vitest';
import { pairs } from '../../kit/shown.ts';
import tool from './tool.json';
import { GOALS, NAME, PPTX } from './words.ts';

test('a page for each pair that the code does, and none for another one', () => {
  expect(tool.takes).toEqual([PPTX]);
  expect(pairs([{ part: 'converter', address: 'pptx/', ...tool }]).map(p => `${p.from} to ${p.to}`).sort()).toEqual(GOALS.map(to => `PPTX to ${NAME[to]}`).sort());
});
