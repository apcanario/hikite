// What a person reads: what comes out, what is lost, and why a file is not taken.
import type { Removed } from './clean.ts';
import { pagePoints, MOST_AREA, MOST_DRAWN, MOST_ELEMENTS, MOST_FILE, MOST_SIDE, type Size, type Why } from './file.ts';

export const GOALS = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'] as const;
export type Goal = typeof GOALS[number];
export const NAME: Record<Goal, string> = { 'image/png': 'PNG', 'image/jpeg': 'JPEG', 'image/webp': 'WebP', 'application/pdf': 'PDF' };
export const END: Record<Goal, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'application/pdf': 'pdf' };
export const GROUND = { White: '#ffffff', Black: '#000000' } as const;

export const count = (n: number) => Math.round(n).toLocaleString('en-US');
export const newName = (name: string, to: Goal) => `${name.replace(/\.svgz?$/i, '') || 'picture'}.${END[to]}`;

const WHY: Record<Why, string> = {
  empty: 'This file is empty.',
  file: `This file is larger than ${count(MOST_FILE / 1e6)} MB, so hikite does not open it.`,
  packed: 'This is a packed SVG (svgz). Unpack it first.',
  broken: 'This SVG is broken: the browser cannot read it.',
  other: 'This is not an SVG.',
  grow: 'This file has short names that grow without end. hikite does not open it.',
  entity: 'A part of this drawing is in another file, so hikite cannot draw it.',
  many: `This drawing has too many parts: more than ${count(MOST_ELEMENTS)} elements, or ${count(MOST_DRAWN)} with each copy.`,
  unseen: 'Nothing in this file can be seen.',
  size: 'The file says a size that no picture can have.',
};
export const refusal = (why: Why) => WHY[why];

const SAID: Record<string, string> = { mm: 'millimetres', cm: 'centimetres', in: 'inches', pt: 'points', pc: 'picas', q: 'quarter millimetres', em: 'em', rem: 'em', ex: 'ex' };
export interface Facts { size: Size; removed: Removed; clear: boolean; fonts: string[]; letters: string[] }

/** `wide` by `high`: the dots of the picture that comes out. `ground`: the colour under it, for a JPEG. */
export function about({ size, removed, clear, fonts, letters }: Facts, to: Goal, wide: number, high: number, ground: keyof typeof GROUND, asked: number | null = null): { good: string[]; lost: string[] } {
  const own = `${count(size.width)} by ${count(size.height)}`, limit = `hikite draws at most ${count(MOST_SIDE)} dots on a side and ${count(MOST_AREA / 1e6)} million in all`, good = [
    to === 'application/pdf' ? `One page, ${pagePoints(size).map(count).join(' by ')} points, with a picture of ${count(wide)} by ${count(high)} dots in it.`
      : `${count(wide)} by ${count(high)} dots, drawn at that size.`];
  if (size.from === 'share') good.push(`The file says its size as a share of the window: that is ${own}, as a browser takes it.`);
  if (size.from === 'box') good.push(`The file says no width and height. Its viewBox says ${own}.`);
  if (size.from === 'drawing') good.push(`The file says no size. What is drawn in it is ${own}.`);
  if (size.unit && SAID[size.unit]) good.push(`The file says its size in ${SAID[size.unit]}: here that is ${own} dots, 96 for an inch.`);
  if (size.width > MOST_SIDE || size.height > MOST_SIDE || size.width * size.height > MOST_AREA) good.push(`The file says ${own}. ${limit}, so the picture is smaller.`);
  if (asked !== null && asked > wide) good.push(`${limit}: the picture is ${count(wide)} wide.`);
  if (clear && to === 'image/jpeg') good.push(`A JPEG has no clear ground: it is ${ground.toLowerCase()} here.`);
  const lost: string[] = [];
  if (to === 'application/pdf') lost.push('Lines and words as such: the page holds a picture of them');
  if (to === 'image/jpeg' || to === 'image/webp') lost.push('A little detail');
  if (clear && to === 'image/jpeg') lost.push('The clear ground');
  if (removed.code) lost.push('Scripts and what a press does: nothing of the file is run');
  if (removed.outside) lost.push('What the file takes from other addresses, as a picture or a font: hikite does not fetch it');
  if (removed.inner) lost.push('A drawing inside the drawing (an SVG as a picture): hikite leaves it out');
  if (removed.page) lost.push('A part that is a web page inside the drawing (foreignObject)');
  if (removed.moving) lost.push('Movement: the picture stands still');
  if (removed.links) lost.push('Links');
  if (fonts.length) lost.push(`The font ${fonts.slice(0, 3).join(', ')}${fonts.length > 3 ? ' and more' : ''} is not on this device: another one stands in its place`);
  if (letters.length) lost.push(`No font on this device has these letters: ${letters.slice(0, 10).join(' ')}. An empty box stands in their place`);
  return { good, lost };
}
