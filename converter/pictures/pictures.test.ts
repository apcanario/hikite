import { expect, test } from 'vitest';
import movesPng from './samples/moves.png?inline';
import movesWebp from './samples/moves.webp?inline';
import photo from './samples/photo.jpg?inline';
import clear from './samples/see-through.png?inline';
import webp from './samples/picture.webp?inline';
import { named, read, type Facts } from './file.ts';
import { about, isTooLarge, newName, others, refusal } from './words.ts';

const bytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
const letters = (words: string) => Uint8Array.from(words, c => c.charCodeAt(0));
const joined = (...all: Uint8Array[]) => Uint8Array.from(all.flatMap(a => [...a]));
const plain: Facts = { type: 'image/png', width: 10, height: 10, alpha: false, moves: false, live: false, hdr: false, date: false, place: false, camera: false, notes: false, turn: 1, wide: false, deep: false };
/** A piece of a PNG with no right sum: this reader does not look at it. */
const piece = (name: string, data: Uint8Array) => joined(new Uint8Array([data.length >>> 24, data.length >>> 16, data.length >>> 8, data.length]), letters(name), data, new Uint8Array(4));
const png = (depth: number, ...more: Uint8Array[]) => joined(letters('\x89PNG\r\n\x1a\n'), piece('IHDR', new Uint8Array([0, 0, 0, 7, 0, 0, 0, 5, depth, 2, 0, 0, 0])), ...more, piece('IEND', new Uint8Array(0)));
const jpegWith = (mark: number, data: Uint8Array) => { const b = bytes(photo), size = data.length + 2; return joined(b.slice(0, 2), new Uint8Array([0xff, mark, size >> 8, size & 255]), data, b.slice(2)); };

test('the bytes say the type, the size and what is in the file', async () => {
  expect(await read(bytes(photo))).toEqual({ ...plain, type: 'image/jpeg', width: 480, height: 360, date: true, place: true, camera: true, turn: 6 });
  expect(await read(bytes(clear))).toMatchObject({ type: 'image/png', width: 320, height: 240, alpha: true, moves: false, date: false });
  expect(await read(bytes(webp))).toMatchObject({ type: 'image/webp', width: 320, height: 240, alpha: false, moves: false });
  expect(await read(bytes(movesPng))).toMatchObject({ type: 'image/png', width: 160, height: 120, moves: true });
  expect(await read(bytes(movesWebp))).toMatchObject({ type: 'image/webp', width: 160, height: 120, moves: true });
});

test('what a phone or a camera adds is found', async () => {
  expect(await read(png(16))).toMatchObject({ width: 7, height: 5, deep: true, wide: false });
  // the free name of a profile says nothing: the profile itself does, and it is packed
  const packed = async (words: string) => piece('iCCP', joined(letters('ICC Profile\0\0'), new Uint8Array(await new Response(new Blob([letters(words)]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())));
  expect((await read(png(8, await packed('....desc Display P3'))))!.wide).toBe(true);
  expect((await read(png(8, await packed('....desc sRGB IEC61966-2.1'))))!.wide).toBe(false);
  expect((await read(png(8, piece('iCCP', letters('sRGB\0\0broken')))))!.wide, 'not known: it is said').toBe(true);
  expect(await read(jpegWith(0xe1, letters('http://ns.adobe.com/xap/1.0/\0<x exif:GPSLatitude="38" exif:DateTimeOriginal="2026" tiff:Model="x">')))).toMatchObject({ place: true, date: true, camera: true });
  // a small EXIF with tags in its own part alone: a lens, a serial number and words of the person
  const own = (...tags: number[]) => new Uint8Array([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x87, 0x69, 0, 4, 0, 0, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, tags.length, ...tags.flatMap(t => [t >> 8, t & 255, 0, 2, 0, 0, 0, 4, 65, 65, 65, 0])]);
  expect(await read(png(8, piece('eXIf', own(0xa434))))).toMatchObject({ camera: true, notes: false });
  expect(await read(png(8, piece('eXIf', own(0x9286))))).toMatchObject({ camera: false, notes: true });
  expect(await read(png(8, piece('eXIf', own(0x9000, 0xa001, 0xa002))))).toMatchObject({ camera: false, notes: false, date: false });
  expect((await read(png(8, piece('tEXt', letters('Title\0A boat')))))!.notes).toBe(true);
  expect(await read(jpegWith(0xe1, letters('http://ns.adobe.com/xap/1.0/\0<x GCamera:MotionPhoto="1" hdrgm:Version="1.0">')))).toMatchObject({ live: true, hdr: true, notes: true });
  expect((await read(jpegWith(0xe2, letters('ICC_PROFILE\0\x01\x01....\0D\0i\0s\0p\0l\0a\0y\0 \0P\x003'))))!.wide).toBe(true);
  expect((await read(jpegWith(0xe2, letters('ICC_PROFILE\0\x01\x01....\0s\0R\0G\0B'))))!.wide).toBe(false);
});

test('a cut or strange file gives no error: it is not read, or it says what it is', async () => {
  for (const url of [photo, clear, webp, movesPng, movesWebp]) { const b = bytes(url); for (let n = 0; n < Math.min(b.length, 900); n++) await read(b.slice(0, n)); }
  expect(await read(new Uint8Array(0))).toBe(null);
  expect(await read(letters('a letter'))).toBe(null);
  expect(['GIF89a', '%PDF-1.7', '\0\0\0\x18ftypheic', '\0\0\0\x18ftypavif', 'BM', 'II*\0', '8BPS', 'PK\x03\x04', '<?xml?><svg >', 'a letter'].map(w => named(letters(w)))).toEqual(['GIF', 'PDF', 'HEIC', 'AVIF', 'BMP', 'TIFF', 'PSD', 'ZIP', 'SVG', '']);
});

test('each type becomes the two others, and what is lost is said before', async () => {
  expect(others('image/png')).toEqual(['image/jpeg', 'image/webp']);
  expect(about((await read(bytes(photo)))!, false, 'image/png').lost).toEqual(['The date, place and camera in the file', 'The mark that turns it: the picture stays as you see it here']);
  expect(about((await read(bytes(clear)))!, true, 'image/jpeg').lost).toEqual(['See-through parts: they turn white', 'A little detail']);
  expect(about((await read(bytes(clear)))!, true, 'image/webp').lost).toEqual(['A little detail']);
  expect(about((await read(bytes(clear)))!, false, 'image/jpeg').lost, 'it could be see-through, and is not').toEqual(['A little detail']);
  expect(about((await read(bytes(movesWebp)))!, false, 'image/png').lost[0]).toMatch(/only the first picture stays/);
  expect(about(plain, false, 'image/png').lost).toEqual([]);
  expect(about({ ...plain, live: true, hdr: true, wide: true, deep: true }, false, 'image/png').lost).toHaveLength(4);
});

test('a picture that is too large is refused, with the numbers', async () => {
  expect(isTooLarge({ width: 12_000, height: 9_000 })).toBe(false);
  expect(isTooLarge({ width: 30_000, height: 30_000 })).toBe(true);
  expect(isTooLarge({ width: 70_000, height: 10 })).toBe(true);
  expect(about({ ...plain, width: 20_000 }, false, 'image/webp').no).toMatch(/16,383 .* 20,000/);
  expect(about({ ...plain, width: 20_000 }, false, 'image/jpeg').no).toBe('');
  expect(refusal('PNG', 9, { width: 30_000, height: 30_000 })).toMatch(/30,000 by 30,000/);
});

test('a refusal says what the file is and a way on', async () => {
  expect(refusal('', 0)).toMatch(/empty/);
  expect(refusal('HEIC', 9)).toMatch(/is HEIC.*JPEG, PNG and WebP/);
  expect(refusal('JPEG', 9)).toMatch(/broken/);
  expect(refusal('', 9)).toMatch(/no picture/);
});

test('the new file never has the name of the original', async () => {
  expect(newName('IMG_1.HEIC.jpg', 'image/png')).toBe('IMG_1.HEIC.png');
  expect(newName('boat.png', 'image/webp')).toBe('boat.webp');
  expect(newName('it is a PNG.jpg', 'image/jpeg')).toBe('it is a PNG-new.jpg');
  expect(newName('it is a PNG.JPG', 'image/jpeg')).toBe('it is a PNG-new.jpg');
  expect(newName('no end', 'image/jpeg')).toBe('no end.jpg');
  expect(newName('.png', 'image/jpeg')).toBe('picture.jpg');
});
