// What a person reads before the work: what each type is good for, and what this one file loses in it.
import type { Facts, Kind } from './file.ts';

export const NAME: Record<Kind, string> = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };
const END: Record<Kind, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const KINDS = Object.keys(NAME) as Kind[];
export const others = (type: Kind): Kind[] => KINDS.filter(k => k !== type);

const GOOD: Record<Kind, string> = {
  'image/jpeg': 'Small, and opens everywhere.',
  'image/png': 'Every detail stays. The file is often much larger.',
  'image/webp': 'Small, for web pages. Some old programs do not open it.',
};
/** The longest side that the type can hold, and the most dots that a browser draws at one time: 16,384 by 16,384. */
const SIDE: Record<Kind, number> = { 'image/jpeg': 65_535, 'image/png': 65_535, 'image/webp': 16_383 };
export const MOST = 16_384 ** 2;
export const isTooLarge = ({ width, height }: Pick<Facts, 'width' | 'height'>) => width * height > MOST || Math.max(width, height) > 65_535;

export const count = (n: number) => n.toLocaleString('en');
const list = (words: string[]) => words.length < 2 ? words.join() : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

export interface About { good: string; lost: string[]; /** why this pair does not go for this file */ no: string }
/** `clear`: there are see-through dots in it. */
export function about(f: Facts, clear: boolean, to: Kind): About {
  const most = Math.max(f.width, f.height), lost: string[] = [];
  if (most > SIDE[to]) return { good: GOOD[to], lost, no: `${NAME[to]} holds ${count(SIDE[to])} dots on a side. This picture has ${count(most)}.` };
  if (f.moves) lost.push('The movement: only the first picture stays');
  if (f.live) lost.push('The short film in the photo');
  if (clear && to === 'image/jpeg') lost.push('See-through parts: they turn white');
  if (to !== 'image/png') lost.push('A little detail');
  if (f.hdr) lost.push('The extra brightness of HDR');
  if (f.wide) lost.push('The strongest colours: they get a little weaker');
  if (f.deep) lost.push('The finest steps between colours');
  const facts = [f.date && 'date', f.place && 'place', f.camera && 'camera', f.notes && 'notes'].filter(w => typeof w === 'string');
  if (facts.length) lost.push(`The ${list(facts)} in the file`);
  if (f.turn > 1) lost.push('The mark that turns it: the picture stays as you see it here');
  return { good: GOOD[to], lost, no: '' };
}

/** The name of the new file. It is never that of the original. */
export function newName(name: string, to: Kind): string {
  const base = name.replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'picture', made = `${base}.${END[to]}`;
  return made.toLowerCase() === name.toLowerCase() ? `${base}-new.${END[to]}` : made;
}
/** Why a file is not taken, and the way on. `is`: what its bytes say, or nothing. */
export function refusal(is: string, size: number, large?: Pick<Facts, 'width' | 'height'>): string {
  if (!size) return 'This file is empty. Copy it again from where it came.';
  if (large) return `This picture is too large for a browser: ${count(large.width)} by ${count(large.height)} dots. Make it smaller in the program that made it.`;
  if (is && !Object.values(NAME).includes(is)) return `Inside, this file is ${is}. This tool reads JPEG, PNG and WebP: save it as one of them in the program that opens it.`;
  if (is) return `This ${is} is broken, or a part of it is missing. Copy it again from where it came.`;
  return 'This is no picture that hikite knows. This tool reads JPEG, PNG and WebP.';
}
