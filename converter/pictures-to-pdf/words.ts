// What a person reads before pictures become a PDF.
import type { About } from '../../kit/pages.ts';
import { pagesOf } from '../../kit/pages-words.ts';
import type { Facts } from './picture.ts';
import type { Paper } from './paper.ts';

export const PAPERS: { value: Paper; name: string }[] = [{ value: 'own', name: 'Its own shape' }, { value: 'a4', name: 'A4 paper' }];
export interface Seen { facts: Facts; /** There are see-through dots in it. */ clear: boolean }
export function about(paper: Paper, pages: Seen[]): About {
  const any = (is: (s: Seen) => boolean) => pages.some(is);
  const lost = [
    any(s => s.facts.moves) && 'The movement: only the first picture stays', any(s => s.facts.behind) && 'What a phone puts behind a photo, as a short film or the brightness of HDR',
    any(s => s.clear) && 'See-through parts: they turn white', any(s => s.facts.photo) && 'A little detail of the WebP',
    any(s => s.facts.wide) && 'The strongest colours: they can get a little weaker', any(s => s.facts.deep) && 'The finest steps between colours',
    any(s => s.facts.notes) && 'The notes in the files, as a date and a place',
  ].filter(w => typeof w === 'string');
  return { good: `One PDF with ${pagesOf(pages.length)}. ${paper === 'own' ? `${pages.length === 1 ? 'The page has' : 'Each page has'} the shape of its picture.` : 'Each picture stands whole on A4, with white around it.'}`, lost, main: 'Make one PDF' };
}
const count = (n: number) => n.toLocaleString('en');
/** Why a file is not taken, and the way on. `is`: what its bytes say, or nothing. */
export function refusal(is: string, large?: { width: number; height: number }): string {
  if (large) return `This picture is too large for a browser: ${count(large.width)} by ${count(large.height)} dots. Make it smaller in the program that made it.`;
  if (['JPEG', 'PNG', 'WebP'].includes(is)) return `This ${is} is broken, or a part of it is missing. Copy it again from where it came.`;
  return is === 'PDF' ? 'This is a PDF already. "Join and split" takes its pages.' : is ? `Inside, this file is ${is}. This tool reads JPEG, PNG and WebP: save it as one of them in the program that opens it.` : 'This is no picture that hikite knows. This tool reads JPEG, PNG and WebP.';
}
