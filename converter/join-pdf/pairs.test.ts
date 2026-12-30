// The pages of the pairs (item 21) come from tool.json. This tool makes a PDF of a PDF: the same format is no pair.
import { expect, test } from 'vitest';
import { pairs } from '../../kit/shown.ts';
import tool from './tool.json';

test('no page of a pair', () => {
  expect(pairs([{ part: 'converter', address: 'join-pdf/', ...tool }])).toEqual([]);
});
