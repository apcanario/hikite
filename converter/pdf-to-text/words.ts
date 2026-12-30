// What a person reads before the text of a PDF comes out.
import type { About, Leaf } from '../../kit/pages.ts';
import { pagesOf } from '../../kit/pages-words.ts';
import { DOCX, type Kind } from './write.ts';

export const NAME: Record<Kind, string> = { [DOCX]: 'DOCX', 'text/plain': 'TXT', 'text/markdown': 'Markdown' };
export const END: Record<Kind, string> = { [DOCX]: 'docx', 'text/plain': 'txt', 'text/markdown': 'md' };
const GOOD: Record<Kind, string> = { [DOCX]: 'For Word and other programs that write.', 'text/plain': 'Plain text: it opens everywhere.', 'text/markdown': 'Plain text, with the signs of Markdown kept as signs.' };

/** What was found on one page. `none`: no text at all. `unmapped`: letters that the file does not say. `signs`: some single signs are not known. */
export interface Found { none: boolean; unmapped: boolean; signs: boolean; form: boolean; /** Columns and a table could not be told apart. */ unsure?: boolean; /** A font may give wrong letters. */ doubted?: boolean; /** A note with words lies over the page. */ note?: boolean }
/** "Page 2", "Pages 2 and 4", "Pages 1, 2, 3, 4, 5 and 7 more". */
export function which(at: number[]): string {
  const all = at.length > 6 ? [...at.slice(0, 5), `${at.length - 5} more`] : at;
  return `${at.length === 1 ? 'Page' : 'Pages'} ${all.length === 1 ? all[0] : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`}`;
}
/** `leaves`: the pages as they stand, each with what was found on it. */
export function about(kind: Kind, leaves: (Pick<Leaf, 'ticked'> & Found)[]): About {
  const ticked = leaves.filter(l => l.ticked), on = ticked.length ? ticked : leaves, n = on.length, all = n === leaves.length;
  // the number is that of the page in the strip, as a person sees it there
  const at = (test: (l: Found) => boolean) => on.filter(test).map(l => leaves.indexOf(l as (typeof leaves)[number]) + 1);
  const none = at(l => l.none && !l.unmapped), unmapped = at(l => l.unmapped), signs = at(l => l.signs), doubted = at(l => !!l.doubted), unsure = at(l => !!l.unsure), note = at(l => !!l.note);
  const lost = [
    ...none.length ? [`${which(none)}: no text there (a scan, or an empty page), so nothing comes out of ${none.length === 1 ? 'it' : 'them'}`] : [],
    ...unmapped.length ? [`${which(unmapped)}: letters that cannot be read, for the PDF has no Unicode table for them. They are left out`] : [],
    ...signs.length ? [`${which(signs)}: some signs that the PDF does not name. Each shows as �`] : [],
    ...doubted.length ? [`${which(doubted)}: a font may have no Unicode table. Some words can be wrong letters: compare them with the PDF`] : [],
    ...unsure.length ? [`${which(unsure)}: columns and a table could not be told apart. Check the order of the lines`] : [],
    ...note.length ? [`${which(note)}: the words of a note on the page. They stay out`] : [],
    'The layout: columns, tables and where things stand', 'Pictures, letter types, sizes and colours', 'A hyphen where a line ends, when a word is joined again',
    ...on.some(l => l.form) ? ['What was typed into the fields of its form'] : [],
  ];
  const main = `Take the text ${all ? '' : `of ${pagesOf(n)} `}as ${NAME[kind]}`;
  if (on.every(l => l.none)) return { good: '', lost, main, no: unmapped.length ? 'The letters of this PDF cannot be read: it has no Unicode table for them. Nothing can come out.' : `${n === 1 ? 'This page has' : 'These pages have'} no text. A scan is a picture of words, and hikite cannot read a picture. Nothing can come out.` };
  return { good: `Only the text comes out, the layout is lost. ${GOOD[kind]} The text of ${all ? (n === 1 ? 'the page' : `all ${pagesOf(n)}`) : `the ${pagesOf(n)} that ${n === 1 ? 'is' : 'are'} ticked`} goes into one file.`, lost, main };
}
