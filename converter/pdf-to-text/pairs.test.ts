// The pages of the pairs (item 21) come from tool.json. Here: it says all that the code of this tool does, and no more.
import { expect, test } from 'vitest';
import { pairs } from '../../kit/shown.ts';
import tool from './tool.json';
import { END } from './words.ts';

test('a page for each pair that the code does, and none for another one', () => {
  expect(pairs([{ part: 'converter', address: 'pdf-to-text/', ...tool }]).map(p => `${p.from} to ${p.to}`).sort()).toEqual(Object.values(END).map(to => `PDF to ${to.toUpperCase()}`).sort());
});
