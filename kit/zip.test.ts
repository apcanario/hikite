import { expect, test } from 'vitest';
import { sumOf, unzip, zip } from './zip.ts';

const letters = (words: string) => new TextEncoder().encode(words);
test('the sum is that of ZIP', () => { expect(sumOf(letters('123456789'))).toBe(0xcbf43926); });
test('what goes in comes out, with its name', async () => {
  const made = await zip([{ name: 'página 1.pdf', data: new Blob(['one']) }, { name: 'b.pdf', data: new Blob([]) }], new Date(2026, 11, 29, 21, 30, 10)), b = new Uint8Array(await made.arrayBuffer()), v = new DataView(b.buffer);
  expect([...unzip(b)].map(([name, data]) => [name, new TextDecoder().decode(data)])).toEqual([['página 1.pdf', 'one'], ['b.pdf', '']]);
  expect(made.type).toBe('application/zip');
  // the end names the list, and the list names the first file
  const end = b.length - 22, list = v.getUint32(end + 16, true);
  expect([v.getUint32(end, true), v.getUint16(end + 10, true), v.getUint32(end + 12, true), v.getUint32(list, true), v.getUint32(list + 42, true)]).toEqual([0x06054b50, 2, end - list, 0x02014b50, 0]);
});
