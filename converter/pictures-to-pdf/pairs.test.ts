// The pages of the pairs (item 21) come from tool.json. Here: it says all that the code of this tool does, and no more.
import { expect, test } from 'vitest';
import { pairs } from '../../kit/shown.ts';
import main from './main.ts?raw';
import tool from './tool.json';

test('a page for each pair that the code does, and none for another one', () => {
  // main.ts opens the window for these, and makes a PDF
  const taken = /accept: '([^']+)'/.exec(main)![1]!.split(',');
  const does = taken.map(type => `${({ 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' } as Record<string, string>)[type]} to PDF`);
  expect(pairs([{ part: 'converter', address: 'pictures-to-pdf/', ...tool }]).map(p => `${p.from} to ${p.to}`).sort()).toEqual(does.sort());
});
