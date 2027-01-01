import { expect, test } from 'vitest';
import { LINES } from './planned.ts';
import { accept, front, others, packer, search, shown, toolFor, toolsFor, typeByEnd, ways, type Tool } from './shown.ts';

const tool = (part: string, id: string, more: Partial<Tool> = {}): Tool => ({ part, id, name: id, does: `does ${id}`, words: [id], address: `${id}/`, ...more });
const pictures = tool('converter', 'pictures', { takes: ['image/jpeg', 'image/png'], gives: ['image/jpeg', 'image/png'] });

test('with no tool all that is planned is there, and off', () => {
  for (const part of ['converter', 'editor', 'create']) {
    expect(shown(part, []).map(l => l.id)).toEqual(LINES[part].map(l => l.id));
    expect(shown(part, []).filter(l => l.address)).toEqual([]);
  }
  expect(ways([]).length).toBe(22);
  expect(ways([]).filter(w => w.tool || w.now.length)).toEqual([]);
});

test('a tool takes the place of the line with its id, or of the pair that it does; any other one stands before what is off', () => {
  expect(shown('create', [tool('create', 'poster')]).filter(l => l.address).map(l => l.id)).toEqual(['poster']);
  expect(shown('create', [tool('create', 'poster')])[3].id).toBe('poster');
  const heic = tool('converter', 'heic', { takes: ['image/heic'], gives: ['image/jpeg'] });
  expect(shown('converter', [heic]).map(l => [l.name, l.address])).toEqual([['HEIC to JPEG', 'heic/heic-to-jpg/'], ['heic', 'heic/'], ['Word to PDF', undefined], ['PDF to pictures', undefined]]);
  expect(shown('converter', [tool('converter', 'pages', { takes: ['application/pdf'], gives: ['image/png'] })]).find(l => l.name === 'PDF to pictures')?.address).toBe('pages/');
  expect(shown('converter', [pictures])[0].id).toBe('pictures');
  const join = tool('converter', 'join-pdf', { takes: ['application/pdf'], gives: ['application/pdf'] });
  expect(shown('editor', [join]).filter(l => l.address).map(l => [l.id, l.door, l.address]), 'a line of the editor that a converter does').toEqual([['join-pdf', 'pdf', 'join-pdf/']]);
  expect(shown('converter', [join])[0].address).toBe('join-pdf/');
});

test('a tool that does a second line turns it on and keeps its own; a tool with the id of the line comes first', () => {
  const fill = tool('editor', 'fill-pdf', { takes: ['application/pdf'], gives: ['application/pdf'], lines: ['sign-pdf'] });
  expect(shown('editor', [fill]).filter(l => l.address).map(l => [l.id, l.name, l.door, l.address])).toEqual([['fill-pdf', 'fill-pdf', 'pdf', 'fill-pdf/'], ['sign-pdf', 'Sign a PDF', 'pdf', 'fill-pdf/']]);
  expect(search([fill], 'sign a pdf')).toEqual([{ name: 'Sign a PDF', does: 'does fill-pdf', address: 'fill-pdf/' }]);
  const sign = tool('editor', 'sign-pdf', { name: 'Sign a PDF' });
  expect(shown('editor', [fill, sign]).find(l => l.id === 'sign-pdf')?.address).toBe('sign-pdf/');
  expect(search([fill, sign], 'sign a pdf').map(f => f.address), 'one time').toEqual(['sign-pdf/']);
});

test('the door of the converter in hikiteOS: only the lines of its list that have a tool, at most seven with "All formats"; the other doors as before', () => {
  const heic = tool('converter', 'heic', { takes: ['image/heic'], gives: ['image/jpeg'] }), many = Array.from({ length: 12 }, (_, i) => tool('converter', `t${i}`, { takes: ['image/bmp'], gives: ['image/png'] }));
  expect(LINES.converter.length).toBeLessThan(7);
  expect(front('converter', [])).toEqual([]);
  expect(front('converter', many)).toEqual([]);
  expect(front('converter', [...many, heic]).map(l => [l.name, l.address])).toEqual([['HEIC to JPEG', 'heic/heic-to-jpg/']]);
  expect(front('create', []).length).toBe(6);
  expect(front('editor', []).map(l => [l.name, l.address])).toEqual([['Text', undefined], ['PDF', undefined]]);
  expect(front('editor', [tool('editor', 'rows', { takes: ['text/csv'], gives: ['text/csv'] })]).map(l => [l.name, l.address])).toEqual([['Text', undefined], ['PDF', undefined], ['sheets', 'editor.html#sheets']]);
});

test('a tool that no format of the converter leads to has a line of its own there: the second one for a file, and one that keeps the format', () => {
  const join = tool('converter', 'join-pdf', { takes: ['application/pdf'], gives: ['application/pdf'] }), second = tool('converter', 'second', { takes: ['image/png'], gives: ['application/pdf'] });
  expect(others([join, pictures, second, tool('editor', 'draw', { takes: ['image/png'], gives: ['image/png'] })]).map(l => [l.id, l.door, l.address])).toEqual([['join-pdf', 'documents', 'join-pdf/'], ['second', 'pictures', 'second/']]);
  expect(others([pictures])).toEqual([]);
});

test('a format is on for what a tool makes of it, and says what comes later; to itself does not count', () => {
  const of = (tools: Tool[], name: string) => ways(tools).find(w => w.name === name)!;
  expect(of([pictures], 'JPEG')).toMatchObject({ now: ['PNG'], later: ['WebP', 'TIFF', 'BMP', 'PDF'], tool: { id: 'pictures' } });
  expect(of([tool('converter', 'same', { takes: ['image/png'], gives: ['image/png'] })], 'PNG').tool).toBeUndefined();
  expect(of([tool('editor', 'draw', { takes: ['image/png'], gives: ['image/jpeg'] })], 'PNG').tool, 'only a converter').toBeUndefined();
  expect(of([tool('converter', 'raw', { takes: ['image/x-canon-cr2'], gives: ['image/jpeg'] })], 'CANON-CR2'), 'a format that no list knows').toMatchObject({ door: 'pictures', now: ['JPEG'], later: [] });
  expect(of([tool('converter', 'txt', { takes: ['text/plain'], gives: ['application/pdf'] })], 'TXT')).toMatchObject({ door: 'documents', now: ['PDF'] });
});

test('a file finds its tool by its type, and by the end of its name when it has none', () => {
  const any = tool('converter', 'any', { takes: ['image/*'], gives: ['application/pdf'] });
  expect(toolFor({ name: 'a.JPG', type: '' }, [pictures])?.id).toBe('pictures');
  expect(toolFor({ name: 'a', type: 'image/png' }, [pictures])?.id).toBe('pictures');
  expect(toolFor({ name: 'a.bmp', type: 'image/bmp' }, [pictures, any])?.id).toBe('any');
  expect(toolFor({ name: 'a.zip', type: 'application/zip' }, [pictures, any])).toBeUndefined();
  expect(toolFor({ name: 'a.png', type: 'image/png' }, [tool('converter', 'smaller', { takes: ['image/png'], gives: ['image/png'] }), pictures])?.id, 'the same format does not count').toBe('pictures');
  expect(accept([pictures])).toBe('image/jpeg,image/png,.jpg,.jpeg,.png');
});

test('each tool that takes a file is found, also one that keeps the format', () => {
  const pages = tool('converter', 'pictures-to-pdf', { takes: ['image/jpeg', 'image/png'], gives: ['application/pdf'] });
  const join = tool('converter', 'join-pdf', { takes: ['application/pdf'], gives: ['application/pdf'] });
  const fill = tool('editor', 'fill-pdf', { takes: ['application/pdf'], gives: ['application/pdf'] });
  expect(toolsFor({ name: 'a.jpg', type: 'image/jpeg' }, [pictures, pages]).map(t => t.id)).toEqual(['pictures', 'pictures-to-pdf']);
  expect(toolsFor({ name: 'a.pdf', type: 'application/pdf' }, [join, fill, pictures]).map(t => t.id)).toEqual(['join-pdf', 'fill-pdf']);
  expect(toolsFor({ name: 'a.JPG', type: '' }, [pictures, pages]).map(t => t.id)).toEqual(['pictures', 'pictures-to-pdf']);
  expect(toolsFor({ name: 'a.jpg', type: 'image/jpeg' }, [pictures, pages], 'JPEG').map(t => t.id)).toEqual(['pictures', 'pictures-to-pdf']);
  expect(toolsFor({ name: 'a.heic', type: 'image/heic' }, [tool('converter', 'pictures', { takes: ['image/heic', 'image/jpeg'], gives: ['image/jpeg'] }), pages], 'HEIC').map(t => t.id)).toEqual(['pictures']);
  expect(toolFor({ name: 'a.pdf', type: 'application/pdf' }, [join, fill])?.id, 'toolFor still skips a converter that keeps the format').toBe('fill-pdf');
});

test('a question finds by name, line and words, and each word counts; what is on comes first', () => {
  const all = [tool('converter', 'heic', { does: 'Photos', words: ['iphone'], takes: ['image/heic'], gives: ['image/jpeg'] })];
  expect(search(all, 'iphone jpeg').map(f => [f.name, f.address])).toEqual([['HEIC to JPEG', 'heic/heic-to-jpg/']]);
  expect(search(all, 'heic')[0].address).toBe('heic/');
  expect(search([], 'word pdf').map(f => f.name)).toContain('DOCX to PDF');
  expect(search([], 'sign')).toEqual([{ name: 'Sign a PDF', does: undefined, address: undefined }]);
  expect(search(all, 'sign iphone')).toEqual([]);
  expect(search([pictures], 'png to jpeg')[0].name, 'the way round that was asked').toBe('PNG to JPEG');
  expect(search([], 'word to pdf')[0].name).toBe('DOCX to PDF');
  expect(search([], 'pdf to pictures').slice(0, 3).map(f => f.name)).toEqual(['PDF to JPEG', 'PDF to PNG', 'PDF to WebP']);
});

test('a tool that packs any file: first in its door, and found by the search for each format, but not for an archive', () => {
  const zip = tool('converter', 'zip', { takes: ['application/zip'], gives: ['application/octet-stream'], packs: ['application/zip', 'application/x-7z-compressed'] });
  expect(packer([pictures])).toBeUndefined();
  expect(packer([pictures, zip])).toMatchObject({ tool: { id: 'zip' }, into: ['ZIP', '7Z'] });
  expect(ways([pictures, zip])[0]).toMatchObject({ name: 'Any file', door: 'archives', now: ['ZIP', '7Z'], later: [], any: true });
  expect(ways([pictures, zip]).filter(w => w.name !== 'Any file').length, 'the formats are as before').toBe(ways([]).length);
  expect(search([pictures, zip], 'word to 7z', 1)).toEqual([{ name: 'Any file to 7Z', address: 'zip/#to=7z' }]);
  expect(search([pictures, zip], 'rar to zip')[0]!.name).toBe('RAR to ZIP');
  expect(typeByEnd('IMG_1.HEIC')).toBe('image/heic');
});
