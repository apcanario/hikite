// The pages of the pairs (item 21) come from tool.json. Here: it says all that the code of this tool does, and no more.
import { expect, test } from 'vitest';
import { pairs } from '../../kit/shown.ts';
import tool from './tool.json';
import { KINDS, NAME, others } from './words.ts';

test('a page for each pair that the code does, and none for another one', () => {
  const does = KINDS.flatMap(from => others(from).map(to => `${from === 'image/heic' ? 'HEIC' : NAME[from]} to ${NAME[to]}`));
  expect(pairs([{ part: 'converter', address: 'pictures/', ...tool }]).map(p => `${p.from} to ${p.to}`).sort()).toEqual(does.sort());
});
