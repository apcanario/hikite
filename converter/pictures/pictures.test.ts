import { expect, test } from 'vitest';
import movesPng from './samples/moves.png?inline';
import movesWebp from './samples/moves.webp?inline';
import photo from './samples/photo.jpg?inline';
import clear from './samples/see-through.png?inline';
import webp from './samples/picture.webp?inline';
import bmp from './samples/picture.bmp?inline';
import clearHeic from './samples/see-through.heic?inline';
import strong from './samples/strong.heic?inline';
import tiles from './samples/tiles.heic?inline';
import cmyk from './samples/cmyk.tif?inline';
import colours from './samples/colours.tif?inline';
import deep from './samples/deep.tif?inline';
import fax from './samples/fax.tif?inline';
import lzw from './samples/lzw.tif?inline';
import packbits from './samples/packbits.tif?inline';
import pages from './samples/pages.tif?inline';
import { named, read, type Facts } from './file.ts';
import { openTiff, writeTiff } from './tiff.ts';
import { about, isTooLarge, newName, others, refusal, unread } from './words.ts';
import { pictureOf, writeBmp, writePdf } from './write.ts';

const bytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
const letters = (words: string) => Uint8Array.from(words, c => c.charCodeAt(0));
const joined = (...all: Uint8Array[]) => Uint8Array.from(all.flatMap(a => [...a]));
const plain: Facts = { type: 'image/png', width: 10, height: 10, alpha: false, moves: false, live: false, hdr: false, date: false, place: false, camera: false, notes: false, turn: 1, wide: false, deep: false, p3: false, pages: 1, not: '' };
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
  for (const url of [photo, clear, webp, movesPng, movesWebp, tiles, clearHeic, lzw, deep, bmp]) { const b = bytes(url); for (let n = 0; n < Math.min(b.length, 900); n++) await read(b.slice(0, n)); }
  expect(await read(new Uint8Array(0))).toBe(null);
  expect(await read(letters('a letter'))).toBe(null);
  expect(['GIF89a', '%PDF-1.7', '\0\0\0\x18ftypheic', '\0\0\0\x18ftypavif', 'BM', 'II*\0', '8BPS', 'PK\x03\x04', '<?xml?><svg >', 'a letter'].map(w => named(letters(w)))).toEqual(['GIF', 'PDF', 'HEIC', 'AVIF', 'BMP', 'TIFF', 'PSD', 'ZIP', 'SVG', '']);
});

test('a HEIC says its size as it is seen, what a phone put in, and what is no picture of its own', async () => {
  // six tiles of 512 dots, on its side with the mark that turns it, as a phone writes it
  expect(await read(bytes(tiles))).toEqual({ ...plain, type: 'image/heic', width: 900, height: 1200, date: true, place: true, camera: true, turn: 6 });
  expect(await read(bytes(clearHeic))).toMatchObject({ type: 'image/heic', width: 320, height: 240, alpha: true, turn: 1, pages: 1 });
  expect(await read(bytes(strong))).toMatchObject({ p3: true, wide: true, deep: false });
  for (const url of [tiles, clearHeic]) for (const less of [1, 500, 3000]) expect(await read(bytes(url).slice(0, -less)), 'its last tiles are not there').toBe(null);
});

const at = ({ data, width }: { data: Uint8ClampedArray; width: number }, x: number, y: number) => [...data.slice((y * width + x) * 4, (y * width + x) * 4 + 4)];
const near = (a: number[], b: number[], by: number) => { for (const [i, v] of b.entries()) expect(Math.abs(a[i]! - v), `${a} is near ${b}`).toBeLessThanOrEqual(by); };
const SUN = [235, 98, 85, 255], HILL = [24, 40, 51, 255];
test('a TIFF is read in the ways that other programs write it', async () => {
  for (const [name, url, by] of [['LZW', lzw, 1], ['a list of colours', colours, 16], ['16 bits, in tiles, the other end first', deep, 1], ['the colours of print', cmyk, 2]] as const) {
    const says = await read(bytes(url)), dots = await openTiff(bytes(url));
    expect([says!.width, says!.height, dots.width, dots.height, says!.not], name).toEqual([160, 120, 160, 120, '']);
    near(at(dots, 48, 58), SUN, by); near(at(dots, 109, 70), HILL, by);
  }
  expect(at(await openTiff(bytes(deep)), 2, 2)[3], 'nothing is there').toBe(0);
  expect(new Set((await openTiff(bytes(packbits))).data)).toEqual(new Set([0, 255]));
  expect(await read(bytes(deep))).toMatchObject({ alpha: true, deep: true });
  expect(await read(bytes(cmyk))).toMatchObject({ wide: true });
  expect(await read(bytes(pages))).toMatchObject({ width: 64, height: 48, pages: 3 });
});
test('a TIFF of a kind that is not read is named, and a broken one ends and does not hang', async () => {
  const says = await read(bytes(fax));
  expect(says!.not).toBe('a TIFF that is packed as a fax');
  expect(unread(says!.not)).toMatch(/does not read that yet.*save it as PNG/);
  await expect(openTiff(bytes(fax))).rejects.toThrow();
  for (const url of [lzw, colours, deep, packbits]) {
    const b = bytes(url);
    // LZW and Deflate say that something is wrong; what is cut never gives a picture
    for (const n of [9, 200, b.length >> 1, b.length - 40]) await expect((async () => { const c = b.slice(0, n), f = await read(c); if (!f) throw new Error('not read'); return openTiff(c); })(), `${n} of ${b.length}`).rejects.toThrow();
    for (let i = 0; i < 300; i++) { const c = b.slice(); c[(i * 7919) % c.length] = i * 31 & 255; const f = await read(c); if (f && !f.not && f.width * f.height < 1e6) await openTiff(c).catch(() => {}); }
  }
  // a ring of pages
  const ring = bytes(lzw), v = new DataView(ring.buffer), first = v.getUint32(4, true);
  v.setUint32(first + 2 + v.getUint16(first, true) * 12, first, true);
  expect((await read(ring))!.pages).toBe(1);
});
test('a TIFF and a BMP hold each dot, and a PDF holds the picture where it says', async () => {
  const width = 301, height = 517, data = Uint8ClampedArray.from({ length: width * height * 4 }, (_, i) => i % 4 === 3 ? i % 251 : i * 7 % 256), take = (top: number, rows: number) => data.subarray(top * width * 4, (top + rows) * width * 4);
  for (const clear of [true, false]) {
    const file = new Uint8Array(await (await writeTiff(width, height, clear, take)).arrayBuffer()), back = await openTiff(file);
    expect(await read(file)).toEqual({ ...plain, type: 'image/tiff', width, height, alpha: clear });
    expect(back.data.every((x, i) => x === (i % 4 === 3 && !clear ? 255 : data[i]))).toBe(true);
  }
  const b = new Uint8Array(await writeBmp(width, height, take).arrayBuffer()), row = 904;
  expect(await read(b)).toEqual({ ...plain, type: 'image/bmp', width, height });
  expect(b.length).toBe(54 + row * height);
  for (const [x, y] of [[0, 0], [300, 0], [7, 300], [300, 516]] as const) { const o = 54 + (height - 1 - y) * row + x * 3, i = (y * width + x) * 4; expect([b[o + 2], b[o + 1], b[o]]).toEqual([...data.slice(i, i + 3)]); }
  const picture = new Blob([bytes(photo)]), pdf = await writePdf(picture, 480, 360), got = await pictureOf(pdf);
  expect([got!.width, got!.height]).toEqual([480, 360]);
  expect(new Uint8Array(await got!.picture.arrayBuffer())).toEqual(bytes(photo));
  expect(await pictureOf(pdf.slice(0, pdf.size - 9))).toBe(null);
  expect(await pictureOf(new Blob([pdf.slice(0, 400), 'x', pdf.slice(400)])), 'a table that points to a wrong place').toBe(null);
});
test('a BMP says its size, also with the first row first', async () => {
  expect(await read(bytes(bmp))).toEqual({ ...plain, type: 'image/bmp', width: 160, height: 120 });
  const up = bytes(bmp); new DataView(up.buffer).setInt32(22, -120, true);
  expect(await read(up)).toMatchObject({ height: 120 });
});

test('each type becomes all the others, and what is lost is said before', async () => {
  expect(others('image/png')).toEqual(['image/jpeg', 'image/webp', 'image/tiff', 'image/bmp', 'application/pdf']);
  expect(others('image/heic')).toEqual(['image/jpeg', 'image/png', 'image/webp', 'image/tiff', 'image/bmp', 'application/pdf']);
  expect(about((await read(bytes(clear)))!, true, 'image/bmp').lost).toEqual(['See-through parts: they turn white']);
  expect(about((await read(bytes(clear)))!, true, 'application/pdf').lost).toEqual(['See-through parts: they turn white', 'A little detail']);
  expect(about((await read(bytes(clear)))!, true, 'image/tiff').lost).toEqual([]);
  expect(about((await read(bytes(pages)))!, false, 'image/png').lost).toEqual(['The other 2 pictures in the file: only the first one stays']);
  expect(about({ ...plain, pages: 2 }, false, 'image/png').lost).toEqual(['The other picture in the file: only the first one stays']);
  expect(about((await read(bytes(photo)))!, false, 'image/png').lost).toEqual(['The date, place and camera in the file', 'The mark that turns it: the picture stays as you see it here']);
  expect(about((await read(bytes(clear)))!, true, 'image/jpeg').lost).toEqual(['See-through parts: they turn white', 'A little detail']);
  expect(about((await read(bytes(clear)))!, true, 'image/webp').lost).toEqual(['A little detail']);
  expect(about((await read(bytes(clear)))!, false, 'image/jpeg').lost, 'it could be see-through, and is not').toEqual(['A little detail']);
  expect(about((await read(bytes(movesWebp)))!, false, 'image/png').lost[0]).toMatch(/only the first picture stays/);
  expect(about(plain, false, 'image/png').lost).toEqual([]);
  expect(about({ ...plain, live: true, hdr: true, wide: true, deep: true }, false, 'image/png').lost).toHaveLength(4);
});

test('a picture that is too large is refused, with the numbers', async () => {
  expect(isTooLarge({ type: 'image/png', width: 12_000, height: 9_000 })).toBe(false);
  expect(isTooLarge({ type: 'image/png', width: 30_000, height: 30_000 })).toBe(true);
  expect(isTooLarge({ type: 'image/png', width: 70_000, height: 10 })).toBe(true);
  expect(isTooLarge({ type: 'image/heic', width: 12_000, height: 10_000 })).toBe(false);
  expect(isTooLarge({ type: 'image/heic', width: 16_384, height: 12_288 }), 'what the browser does not open needs more room').toBe(true);
  expect(about({ ...plain, width: 20_000 }, false, 'image/webp').no).toMatch(/16,383 .* 20,000/);
  expect(about({ ...plain, width: 20_000 }, false, 'image/jpeg').no).toBe('');
  expect(refusal('PNG', 9, { width: 30_000, height: 30_000 })).toMatch(/30,000 by 30,000/);
});

test('a refusal says what the file is and a way on', async () => {
  expect(refusal('', 0)).toMatch(/empty/);
  expect(refusal('GIF', 9)).toMatch(/is GIF.*HEIC, JPEG, PNG, WebP, TIFF and BMP/);
  expect(refusal('PDF', 9)).toMatch(/is PDF.*This tool reads HEIC/); // it comes out, and does not go in
  expect(refusal('HEIC', 9)).toMatch(/This HEIC is broken/);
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
