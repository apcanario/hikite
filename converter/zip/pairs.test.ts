// The pages of the pairs (item 21) come from tool.json. This tool takes files out of a ZIP. A ZIP made of files has no page of a pair: it takes a file of any type.
import { expect, test } from 'vitest';
import { pairs, toolFor } from '../../kit/shown.ts';
import tool from './tool.json';

test('one page: ZIP to files', () => {
  expect(pairs([{ part: 'converter', address: 'zip/', ...tool }]).map(p => `${p.from} to ${p.to}`)).toEqual(['ZIP to files']);
});

test('a ZIP that a home gets goes to this tool', () => {
  const all = [{ part: 'converter', address: 'zip/', ...tool }];
  expect(['application/zip', 'application/x-zip-compressed', ''].map(type => toolFor({ name: 'a.zip', type }, all)?.id)).toEqual(['zip', 'zip', 'zip']);
});
