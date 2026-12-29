// What a person reads before the pages go into new files, and which page goes where.
import type { About, Leaf } from '../../kit/pages.ts';
import { pagesOf } from '../../kit/pages-words.ts';
import type { Pdf } from '../../kit/pdf-read.ts';

export type Goal = 'one' | 'ticked' | 'cut' | 'each';
export const GOALS: { value: Goal; name: string }[] = [{ value: 'one', name: 'One PDF' }, { value: 'ticked', name: 'Ticked pages' }, { value: 'cut', name: 'Cut at ticks' }, { value: 'each', name: 'Each page' }];

/** The new files, each with its pages. `cut`: a new one begins at each page that is ticked. */
export function outputs<T extends Pick<Leaf, 'ticked'>>(goal: Goal, leaves: T[]): T[][] {
  if (goal === 'each') return leaves.map(l => [l]);
  if (goal === 'ticked') { const on = leaves.filter(l => l.ticked); return on.length ? [on] : []; }
  if (goal === 'one') return leaves.length ? [leaves] : [];
  const all: T[][] = [];
  for (const [i, l] of leaves.entries()) if (!i || l.ticked) all.push([l]); else all.at(-1)!.push(l);
  return all;
}
type Has = Pdf['has'];
export function about(goal: Goal, leaves: Pick<Leaf, 'ticked'>[], has: Has[]): About {
  const files = outputs(goal, leaves), any = (key: keyof Has) => has.some(h => h[key]), main = { one: 'Make one PDF', ticked: 'Take these pages', cut: 'Split', each: 'Split' }[goal];
  if (goal === 'ticked' && !files.length) return { good: '', lost: [], main, no: 'Tick the pages that you want in the new PDF.' };
  if (goal === 'cut' && files.length < 2) return { good: '', lost: [], main, no: 'Tick each page where a new PDF begins.' };
  const lost = [
    any('signature') && 'The signature: a new file is not signed',
    any('form') && 'The form: what is filled in stays to be read, and nobody can change it',
    any('outline') && 'The list of chapters', any('links') && 'Links from page to page', any('files') && 'The files in it', any('answers') && 'Which comment answers which', any('tags') && 'The marks for a screen reader', any('acts') && 'What the file does by itself', 'The title and the author in the file',
  ].filter(w => typeof w === 'string');
  return { good: files.length > 1 ? `${pagesOf(files.length, 'PDF')}, in one ZIP.` : `One PDF with ${pagesOf(files[0]?.length ?? 0)}.`, lost, main };
}
