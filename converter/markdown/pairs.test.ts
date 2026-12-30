// The pages of the pairs (item 21) come from tool.json. Here: it says all that the code of this tool does, and no more.
import { expect, test } from 'vitest';
import { pairs } from '../../kit/shown.ts';
import tool from './tool.json';
import { FROM, goals, NAME, TYPE } from './words.ts';

test('a page for each pair that the code does, and none for another one', () => {
  const does = (['md', 'html'] as const).flatMap(from => goals(from).map(to => `${FROM[from]} to ${NAME[to]}`));
  expect(tool.takes).toEqual(Object.values(TYPE));
  expect(pairs([{ part: 'converter', address: 'markdown/', ...tool }]).map(p => `${p.from} to ${p.to}`).sort()).toEqual(does.sort());
});
