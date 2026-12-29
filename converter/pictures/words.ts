// What a person reads before the work: what each type is good for, and what this one file loses in it.
import type { Facts, Goal, Kind } from './file.ts';

export const NAME: Record<Kind | Goal, string> = { 'image/heic': 'HEIC', 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP', 'image/tiff': 'TIFF', 'image/bmp': 'BMP', 'application/pdf': 'PDF' };
const END: Record<Goal, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/tiff': 'tiff', 'image/bmp': 'bmp', 'application/pdf': 'pdf' };
export const GOALS = Object.keys(END) as Goal[];
export const KINDS = (Object.keys(NAME) as (Kind | Goal)[]).filter(k => k !== 'application/pdf');
export const others = (type: Kind): Goal[] => GOALS.filter(k => k !== type);
/** `is`: the name that the bytes of a file give it. */
export const isRead = (is: string) => KINDS.some(k => NAME[k] === is);
/** What a person reads of all that goes in. */
const READS = 'HEIC, JPEG, PNG, WebP, TIFF and BMP';

const GOOD: Record<Goal, string> = {
  'image/jpeg': 'Small, and opens everywhere.',
  'image/png': 'Every detail stays. The file is often much larger.',
  'image/webp': 'Small, for web pages. Some old programs do not open it.',
  'image/tiff': 'For print. A very large file.',
  'image/bmp': 'For old Windows programs. A very large file.',
  'application/pdf': 'The picture on one page. Looks the same on every screen.',
};
/** What holds see-through parts, and what holds every detail. */
const CLEAR: Goal[] = ['image/png', 'image/webp', 'image/tiff'], EXACT: Goal[] = ['image/png', 'image/tiff', 'image/bmp'];
export const holdsClear = (to: Goal) => CLEAR.includes(to);
/** The longest side that the type can hold, and the most dots that a browser draws at one time: 16,384 by 16,384. */
const SIDE = 65_535, WEBP = 16_383;
export const MOST = 16_384 ** 2;
/** What the browser does not open is opened by this tool, and that needs more room: 128 million dots. Tried in Chromium with 126 million, a HEIC and a TIFF. */
export const OWN = 128_000_000;
/** What only this tool opens: a browser shows neither of them. */
export const isOwn = (type: string) => type === 'image/heic' || type === 'image/tiff';
export const isTooLarge = ({ type, width, height }: Pick<Facts, 'type' | 'width' | 'height'>) => width * height > (isOwn(type) ? OWN : MOST) || Math.max(width, height) > SIDE;

export const count = (n: number) => n.toLocaleString('en');
const list = (words: string[]) => words.length < 2 ? words.join() : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

export interface About { good: string; lost: string[]; /** why this pair does not go for this file */ no: string }
/** `clear`: there are see-through dots in it. */
export function about(f: Facts, clear: boolean, to: Goal): About {
  const most = Math.max(f.width, f.height), lost: string[] = [];
  if (to === 'image/webp' && most > WEBP) return { good: GOOD[to], lost, no: `${NAME[to]} holds ${count(WEBP)} dots on a side. This picture has ${count(most)}.` };
  if (f.moves) lost.push('The movement: only the first picture stays');
  if (f.pages > 1) lost.push(`The other ${f.pages > 2 ? `${count(f.pages - 1)} pictures` : 'picture'} in the file: only the first one stays`);
  if (f.live) lost.push('The short film in the photo');
  if (clear && !holdsClear(to)) lost.push('See-through parts: they turn white');
  if (!EXACT.includes(to)) lost.push('A little detail');
  if (f.hdr) lost.push('The extra brightness of HDR');
  if (f.shift) lost.push(f.shift === 'print' ? 'The colours of print: they can look different on a screen' : 'The profile of the colours: all of them can look paler');
  else if (f.wide) lost.push('The strongest colours: they get a little weaker');
  if (f.deep) lost.push('The finest steps between colours');
  const facts = [f.date && 'date', f.place && 'place', f.camera && 'camera', f.notes && 'notes'].filter(w => typeof w === 'string');
  if (facts.length) lost.push(`The ${list(facts)} in the file`);
  if (f.turn > 1) lost.push('The mark that turns it: the picture stays as you see it here');
  return { good: GOOD[to], lost, no: '' };
}

/** The name of the new file. It is never that of the original. */
export function newName(name: string, to: Goal): string {
  const base = name.replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'picture', made = `${base}.${END[to]}`;
  return made.toLowerCase() === name.toLowerCase() ? `${base}-new.${END[to]}` : made;
}
/** Why a file of a kind that this tool does not read is not taken. `not`: Facts.not */
export const unread = (not: string) => `This is ${not}, and hikite does not read that yet. Open it in the program that made it, and save it as PNG or JPEG.`;
/** Why a file is not taken, and the way on. `is`: what its bytes say, or nothing. */
export function refusal(is: string, size: number, large?: Pick<Facts, 'width' | 'height'>): string {
  if (!size) return 'This file is empty. Copy it again from where it came.';
  if (large) return `This picture is too large for a browser: ${count(large.width)} by ${count(large.height)} dots. Make it smaller in the program that made it.`;
  if (is && !isRead(is)) return `Inside, this file is ${is}. This tool reads ${READS}: save it as one of them in the program that opens it.`;
  if (is) return `This ${is} is broken, or a part of it is missing. Copy it again from where it came.`;
  return `This is no picture that hikite knows. This tool reads ${READS}.`;
}
