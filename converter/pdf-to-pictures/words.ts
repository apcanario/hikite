// What a person reads before the pages of a PDF become pictures.
import type { About, Leaf } from '../../kit/pages.ts';
import { pagesOf } from '../../kit/pages-words.ts';

export type Kind = 'image/jpeg' | 'image/png' | 'image/webp';
export const NAME: Record<Kind, string> = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };
export const END: Record<Kind, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const GOOD: Record<Kind, string> = { 'image/jpeg': 'Small, and opens everywhere.', 'image/png': 'Every line is sharp. The file is often larger.', 'image/webp': 'Small, for web pages. Some old programs do not open it.' };

/** Dots for an inch, as a good print has them. A very large page gets fewer: a phone holds 16.7 million dots in one picture, and WebP 16,383 on a side. */
const FINE = 200 / 72, DOTS = 16_700_000, SIDE = 16_383;
export const scaleOf = ({ width, height }: { width: number; height: number }) => Math.min(FINE, Math.sqrt(DOTS / (width * height)), SIDE / Math.max(width, height));

/** The pages that go: those that are ticked, or all when none is. */
export const chosen = <T extends Pick<Leaf, 'ticked'>>(leaves: T[]): T[] => { const on = leaves.filter(l => l.ticked); return on.length ? on : leaves; };
export function about(kind: Kind, leaves: Pick<Leaf, 'ticked'>[]): About {
  const n = chosen(leaves).length, all = n === leaves.length;
  return {
    good: `${GOOD[kind]} ${n === 1 ? `${all ? 'The' : 'The ticked'} page becomes one picture.` : `${all ? `All ${pagesOf(n)}` : `The ${pagesOf(n)} that are ticked`} become ${pagesOf(n, 'picture')}, in one ZIP.`}`,
    lost: ['The words as text: they are a part of the picture', 'Links and fields', ...kind === 'image/png' ? [] : ['A little detail']],
    main: `Convert ${n === leaves.length ? '' : `${pagesOf(n)} `}to ${NAME[kind]}`,
  };
}
