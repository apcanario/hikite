import { expect, test } from 'vitest';
import { named, newName, numbered, pagesOf } from './pages-words.ts';

test('the bytes say what a file is', () => {
  const of = (words: string) => named(Uint8Array.from(words, c => c.charCodeAt(0)));
  expect(['\xff\xd8\xff\xe0', '\x89PNG\r\n\x1a\n', 'RIFF\0\0\0\0WEBPVP8 ', '%PDF-1.7', '\n\n%PDF-1.4', '\0\0\0\x18ftypheic\0\0\0\0mif1', 'GIF89a', 'PK\x03\x04', '<svg >', 'Dear', ''].map(of)).toEqual(['JPEG', 'PNG', 'WebP', 'PDF', 'PDF', 'HEIC', 'GIF', 'ZIP', 'SVG', '', '']);
});
test('names and numbers', () => {
  expect([newName('a.b.pdf', '-new', 'pdf'), newName('.pdf', '', 'jpg'), newName('letter', '-1', 'pdf')]).toEqual(['a.b-new.pdf', 'file.jpg', 'letter-1.pdf']);
  expect([numbered(7, 120), numbered(7, 9), pagesOf(1), pagesOf(1200)]).toEqual(['007', '7', '1 page', '1,200 pages']);
});
