// What a person reads before the work: what each type is good for, and what this one file loses in it.
import type { Facts, Why } from './read.ts';

export type Goal = 'application/pdf' | 'text/html' | 'text/markdown' | 'text/plain' | 'application/epub+zip';
export const NAME: Record<Goal, string> = { 'application/pdf': 'PDF', 'text/html': 'HTML', 'text/markdown': 'MD', 'text/plain': 'TXT', 'application/epub+zip': 'EPUB' };
export const END: Record<Goal, string> = { 'application/pdf': 'pdf', 'text/html': 'html', 'text/markdown': 'md', 'text/plain': 'txt', 'application/epub+zip': 'epub' };
export const GOALS = Object.keys(NAME) as Goal[];
export const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const GOOD: Record<Goal, string> = {
  'application/pdf': 'To send and to print. Looks the same on every screen.',
  'text/html': 'One page for a browser, with its pictures in it.',
  'text/markdown': 'Markdown: plain words with small marks, for notes and for programs.',
  'text/plain': 'Only the words. Opens everywhere.',
  'application/epub+zip': 'A book for a reader, a phone or a tablet.',
};
export const count = (n: number) => n.toLocaleString('en');
const some = (n: number, one: string, more = `${one}s`) => n === 1 ? `1 ${one}` : `${count(n)} ${more}`;
const list = (letters: string[]) => letters.slice(0, 8).join(' ') + (letters.length > 8 ? ` and ${count(letters.length - 8)} more` : '');

/** What gets lost, in the words that the result page says again. The first lines are of the words and the pictures: they count most. */
export function about(f: Facts, to: Goal): { good: string; lost: string[] } {
  const lost: string[] = [], pdf = to === 'application/pdf', text = to === 'text/plain', md = to === 'text/markdown';
  if (f.letters) lost.push(`About ${some(f.letters, 'letter')} that hikite cannot read in this file`);
  if (text && f.pictures) lost.push(`${f.pictures === 1 ? 'The picture' : `The ${count(f.pictures)} pictures`}: a line says where ${f.pictures === 1 ? 'it' : 'each one'} stood`);
  for (const [kind, n] of Object.entries(f.kinds)) lost.push(kind === 'very large' ? `${some(n, 'picture')} that ${n === 1 ? 'is' : 'are'} too large for a browser` : `${some(n, 'picture')} of the kind ${kind}: no browser draws ${n === 1 ? 'it' : 'them'}`);
  if (f.broken) lost.push(`${some(f.broken, 'picture')} that ${f.broken === 1 ? 'is' : 'are'} broken in the file`);
  if (f.away) lost.push(`${some(f.away, 'picture')} that ${f.away === 1 ? 'is' : 'are'} not in the file, only an address`);
  if (f.charts) lost.push(`${some(f.charts, 'chart')}, with the words in ${f.charts === 1 ? 'it' : 'them'}`);
  if (f.diagrams) lost.push(`${some(f.diagrams, 'diagram')}, with the words in ${f.diagrams === 1 ? 'it' : 'them'}`);
  if (f.shapes) lost.push(`${some(f.shapes, 'drawn shape')}, as a line or an arrow`);
  if (f.signs) lost.push(`${some(f.signs, 'sign')} of a typeface of signs that hikite does not know`);
  if (f.parts) lost.push(`${some(f.parts, 'other file')} that this one takes in`);
  if (pdf && f.missing.length) lost.push(`Letters that this device cannot draw: ${list(f.missing)}. A box stands in their place`);
  if (f.comments) lost.push(`${some(f.comments, 'comment')} beside the text`);
  if (f.struck) lost.push(`${some(f.struck, 'piece')} that ${f.struck === 1 ? 'was' : 'were'} struck out while changes were kept`);
  if (f.hidden) lost.push(`${some(f.hidden, 'piece')} of hidden text`);
  if (f.files) lost.push(`${some(f.files, 'file')} inside the document: only ${f.files === 1 ? 'its picture stays' : 'their pictures stay'}`);
  if (f.links) lost.push(`${some(f.links, 'link')} that ${f.links === 1 ? 'is' : 'are'} no address of the web: the words stay`);
  if (f.edge) lost.push('The header and the footer of each page: they stand one time, before the text and after it');
  if (f.unshown) lost.push('A header or a footer that is in the file and that Word does not show: it stays out');
  if (f.formulas) lost.push(`The form of ${some(f.formulas, 'formula')}: ${f.formulas === 1 ? 'it stands' : 'they stand'} in one line`);
  if (pdf && f.drawn.length > f.missing.length) lost.push(`Some letters are drawn as small pictures, for the typeface does not have them: ${list(f.drawn.filter(c => !f.missing.includes(c)))}`);
  if (f.joined && (md || text)) lost.push('Joined cells of a table: they come apart');
  if (text && f.tables) lost.push('The lines of tables: a tab stands between the cells');
  if (f.numbers) lost.push('The numbers of lists and headings: each list counts 1, 2, 3');
  if (f.labels) lost.push('Words in the labels of lists, as “Article” before a number');
  if (f.turned) lost.push('A table from right to left: its columns stand from left to right');
  if (f.macros) lost.push('The small programs (macros) in the file');
  lost.push(text ? 'The whole look: only words stay' : 'The look: typefaces, colours, columns and where each page ends');
  return { good: md && f.pictures ? `${GOOD[to]} With its pictures it comes as a ZIP.` : GOOD[to], lost };
}
/** Why a file is not taken, and the way on. */
export const REFUSED: Record<Why, string> = {
  empty: 'There is nothing in this file. Copy it again from where it came.',
  locked: 'This document asks for a password. Open it in the program that made it, and save it without one.',
  broken: 'This DOCX is broken, or a part of it is missing. Copy it again from where it came.',
  large: 'This document is too large for a browser when it is unpacked. Make it smaller in the program that made it.',
  old: 'This is a document of the old Word (DOC). Open it in the program that made it, and save it as DOCX.',
  other: 'Inside, this file is no text document of Word. This tool reads DOCX.',
  none: 'This is no DOCX. This tool reads DOCX: save the document as one in the program that opens it.',
};
/** The name of the new file, with no end. */
export const base = (name: string) => name.replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'document';
