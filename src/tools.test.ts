import { expect, test } from 'vitest';
import { search, type Tool } from './tools.ts';

const tool = (id: string, does: string, words: string[]): Tool => ({ part: 'converter', id, name: id, does, words, address: `${id}/` });
const all = [tool('one', 'HEIC to JPG', ['iphone photo']), tool('two', 'Sign a PDF', ['form'])];

test('a question finds by name, line and words, and each word counts', () => {
  expect(search(all, '').length).toBe(2);
  expect(search(all, 'iphone JPG').map(t => t.id)).toEqual(['one']);
  expect(search(all, 'sign iphone')).toEqual([]);
});
