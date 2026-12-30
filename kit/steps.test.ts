import { expect, test } from 'vitest';
import { FORMATS } from './planned.ts';
import { nameOf, steps, type Tool } from './steps.ts';
import { faults } from './tools.mjs';

const tool = (part: string, id: string, more: Partial<Tool> = {}): Tool => ({ part, id, name: id, address: `${id}/`, ...more });
const pictures = tool('converter', 'pictures', { takes: ['image/jpeg', 'image/png', 'image/webp'], gives: ['image/jpeg', 'image/png', 'image/webp'] });
const png = { type: 'image/png', was: 'image/jpeg', from: 'pictures' }, words = (tools: Tool[], of = png) => steps(tools, of).map(s => s.words);

test('a type has the same name here and in the homes', () => {
  for (const [name, { type, also = [] }] of Object.entries(FORMATS)) for (const t of [type, ...also]) expect(nameOf(t), t).toBe(name);
});

test('only what is there and takes the file is a step; a tool is no step of its own result, and an app that takes no file is none', () => {
  expect(steps([], png)).toEqual([]);
  expect(steps([pictures, tool('create', 'poster', { address: 'https://apcanario.github.io/poster/' }), tool('converter', 'word', { takes: ['text/plain'], gives: ['application/pdf'] })], png)).toEqual([]);
  expect(steps([pictures, tool('converter', 'pages', { takes: ['image/*'], gives: ['application/pdf'] })], png)).toEqual([{ words: 'Turn it into a PDF', name: 'pages', address: 'pages/' }]);
});

test('an app at another address is no step, also when it takes the file: the storage that passes a file belongs to one address', () => {
  expect(steps([pictures, tool('create', 'poster', { address: 'https://apcanario.github.io/rstr/', takes: ['image/*'], next: 'Put it on a poster' })], png)).toEqual([]);
});

test('at most three, the best first: what the tool itself cannot do, then what takes just this type', () => {
  const all = [
    pictures,
    tool('converter', 'other', { takes: ['image/png'], gives: ['image/webp'] }),
    tool('converter', 'pages', { takes: ['image/*'], gives: ['application/pdf'] }),
    tool('converter', 'lines', { takes: ['image/png'], gives: ['image/svg+xml'] }),
    tool('editor', 'draw', { takes: ['image/png'], gives: ['image/png'], next: 'Write on it' }),
  ];
  expect(words(all)).toEqual(['Turn it into an SVG', 'Write on it', 'Turn it into a PDF']);
  expect(words(all.slice(0, 3))).toEqual(['Turn it into a PDF', 'Turn it into a WebP']);
});

test('the way back to the original is no step, and the same words stand once', () => {
  expect(words([tool('converter', 'back', { takes: ['image/png'], gives: ['image/jpeg'] })])).toEqual([]);
  expect(words([tool('converter', 'a', { takes: ['image/png'], gives: ['application/pdf'] }), tool('converter', 'b', { takes: ['image/png'], gives: ['application/pdf'] })])).toEqual(['Turn it into a PDF']);
});

test('the words: more than one goal is said, and a tool can bring its own', () => {
  const to = (...gives: string[]) => words([tool('converter', 'x', { takes: ['image/png'], gives })])[0];
  expect(to('image/bmp', 'image/tiff')).toBe('Turn it into BMP or TIFF');
  expect(to('image/bmp', 'image/tiff', 'image/heic')).toBe('Turn it into BMP, TIFF or another');
  expect(['application/epub+zip', 'text/html', 'application/x-mobipocket-ebook', 'application/zip', 'application/vnd.rar', 'text/markdown', 'image/tiff'].map(t => to(t))).toEqual(['an EPUB', 'an HTML', 'a MOBI', 'a ZIP', 'a RAR', 'an MD', 'a TIFF'].map(w => `Turn it into ${w}`));
  expect(words([tool('editor', 'sign', { takes: ['image/png'] })])).toEqual(['Open it in sign']);
  const said = { id: 'x', name: 'x', does: 'x', words: ['x'], takes: ['image/png'], gives: ['image/png'], load: [] };
  expect(faults({ ...said, next: 'Sign it' }, 'editor', 'x')).toEqual([]);
  expect(faults({ ...said, address: 'https://apcanario.github.io/x/', next: 'Put it on a poster' }, 'create', 'x')).toEqual([]);
  expect(faults({ ...said, address: 'https://apcanario.github.io/x/', next: 1, takes: 'image/png' }, 'create', 'x')).toHaveLength(2);
  expect(faults({ ...said, next: ' ' }, 'editor', 'x')[0]).toContain('next: what a person reads');
});
