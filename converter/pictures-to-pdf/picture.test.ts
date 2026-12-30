import { expect, test } from 'vitest';
import { matrix, place } from './paper.ts';
import { jpeg, read } from './picture.ts';
import photo from './samples/photo.jpg?inline';
import webp from './samples/picture.webp?inline';
import print from './samples/print.jpg?inline';
import clear from './samples/see-through.png?inline';
import { about, refusal } from './words.ts';

const bytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0));
const letters = (words: string) => Uint8Array.from(words, c => c.charCodeAt(0));
const joined = (...all: Uint8Array[]) => Uint8Array.from(all.flatMap(a => [...a]));

test('the bytes say the size and what would be lost', () => {
  expect(read(bytes(photo))).toMatchObject({ type: 'image/jpeg', width: 480, height: 360, notes: true, behind: false, print: false });
  expect(read(bytes(print))).toMatchObject({ width: 200, height: 100, print: true });
  expect(read(bytes(clear))).toMatchObject({ type: 'image/png', width: 320, height: 240, notes: false, deep: false });
  expect(read(bytes(webp))).toMatchObject({ type: 'image/webp', width: 320, height: 240, photo: true });
  expect([read(new Uint8Array(0)), read(letters('Dear'))]).toEqual([null, null]);
});
test('a JPEG keeps its picture, and loses its notes and what a phone put behind it', () => {
  const b = bytes(photo), own = jpeg(b)!, all = joined(...own.bytes), text = String.fromCharCode(...all);
  expect([own.turn, own.colours, own.profile]).toEqual([6, 3, null]);
  expect(text).not.toMatch(/Exif/); expect(text.endsWith('\xff\xd9')).toBe(true);
  expect(all.length).toBeLessThan(b.length);
  const film = joined(b, letters('ftypmp42'.repeat(300))), facts = read(film)!;
  expect(facts.behind).toBe(true); expect(joined(...jpeg(film)!.bytes)).toEqual(all);
  // the colours of a phone go with it; those of sRGB are what a reader takes anyway
  const icc = (words: string) => { const data = joined(letters('ICC_PROFILE\0\x01\x01'), letters(words)), size = data.length + 2; return joined(b.subarray(0, 2), new Uint8Array([0xff, 0xe2, size >> 8, size & 255]), data, b.subarray(2)); };
  expect(String.fromCharCode(...jpeg(icc('D\0i\0s\0p\0l\0a\0y\0 \0P\x003'))!.profile!)).toContain('P\x003'); expect(jpeg(icc('sRGB'))!.profile).toBe(null);
});
test('a cut file gives no error', () => {
  for (const url of [photo, clear, webp, print]) { const b = bytes(url); for (let n = 0; n < Math.min(b.length, 900); n++) read(b.slice(0, n)); }
  const b = bytes(photo);
  expect(jpeg(b.slice(0, b.length - 40)), 'with no end it does not go in as it is').toBe(null);
});
test('the page has the shape of the picture, or the picture stands whole on A4', () => {
  expect(place('own', 4000, 3000)).toMatchObject({ width: 841.89, x: 0, y: 0 }); expect(place('own', 4000, 3000).height).toBeCloseTo(631.4, 1);
  expect(place('own', 30_000, 10).height).toBe(3);
  const p = place('a4', 1000, 1000); expect([p.width, p.height, p.w]).toEqual([595.28, 841.89, 595.28]); expect(p.y).toBeCloseTo(123.3, 1);
});
test('each of the eight marks, and each turn: the corner that is up at the left comes to its place', () => {
  const p = { width: 20, height: 10, x: 0, y: 0, w: 20, h: 10 }, at = (m: number[], x: number, y: number) => [m[0]! * x + m[2]! * y + m[4]!, m[1]! * x + m[3]! * y + m[5]!];
  // in the file (0, 1) is up at the left, for a PDF counts from the foot
  const up = (mark: number, turned = 0) => at(matrix(p, mark, turned), 0, 1), right = (mark: number) => at(matrix(p, mark, 0), 1, 1);
  expect([1, 2, 3, 4, 5, 6, 7, 8].map(m => up(m))).toEqual([[0, 10], [20, 10], [20, 0], [0, 0], [0, 10], [20, 10], [20, 0], [0, 0]]);
  expect([1, 2, 3, 4, 5, 6, 7, 8].map(m => right(m))).toEqual([[20, 10], [0, 10], [0, 0], [20, 0], [0, 0], [20, 0], [20, 10], [0, 10]]);
  expect([90, 180, 270].map(t => up(1, t))).toEqual([[20, 10], [20, 0], [0, 0]]);
});
test('what is lost is said, and why a file does not go', () => {
  const facts = read(bytes(clear))!;
  expect(about('own', [{ facts, clear: false }])).toEqual({ good: 'One PDF with 1 page. The page has the shape of its picture.', lost: [], main: 'Make one PDF' });
  expect(about('a4', [{ facts, clear: true }, { facts: read(bytes(webp))!, clear: false }]).lost).toEqual(['See-through parts: they turn white', 'A little detail of the WebP']);
  expect([refusal('PNG'), refusal('PDF'), refusal('TIFF'), refusal('')].every(w => w.length > 20)).toBe(true);
});
