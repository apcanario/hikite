// What a person reads before the work: what each type is good for, and what this one file loses in it.
import type { Facts, From, Why } from './read.ts';

export type Goal = 'application/pdf' | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' | 'text/html' | 'text/markdown' | 'application/epub+zip' | 'text/plain';
export const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const NAME: Record<Goal, string> = { 'application/pdf': 'PDF', [DOCX]: 'DOCX', 'text/html': 'HTML', 'text/markdown': 'MD', 'application/epub+zip': 'EPUB', 'text/plain': 'TXT' };
export const END: Record<Goal, string> = { 'application/pdf': 'pdf', [DOCX]: 'docx', 'text/html': 'html', 'text/markdown': 'md', 'application/epub+zip': 'epub', 'text/plain': 'txt' };
export const TYPE: Record<From, string> = { md: 'text/markdown', html: 'text/html' };
export const FROM: Record<From, string> = { md: 'MD', html: 'HTML' };
/** All but the type of the file itself. */
export const goals = (from: From) => (Object.keys(NAME) as Goal[]).filter(g => g !== TYPE[from]);

const GOOD: Record<Goal, string> = {
  'application/pdf': 'To send and to print. Looks the same on every screen.',
  [DOCX]: 'A document for Word, to change it there.',
  'text/html': 'One page for a browser, with its pictures in it.',
  'text/markdown': 'Markdown: plain words with small marks, for notes and for programs.',
  'application/epub+zip': 'A book for a reader, a phone or a tablet.',
  'text/plain': 'Only the words. Opens everywhere.',
};
export const count = (n: number) => n.toLocaleString('en');
const some = (n: number, one: string, more = `${one}s`) => n === 1 ? `1 ${one}` : `${count(n)} ${more}`;
const list = (letters: string[]) => letters.slice(0, 8).join(' ') + (letters.length > 8 ? ` and ${count(letters.length - 8)} more` : '');

export function about(f: Facts, to: Goal): { good: string; lost: string[] } {
  const lost: string[] = [], pdf = to === 'application/pdf', text = to === 'text/plain', md = to === 'text/markdown';
  if (f.letters) lost.push(`${some(f.letters, 'letter')} that could not be read: the file is not whole, or says the wrong encoding`);
  if (f.away) lost.push(`${some(f.away, 'picture')} that ${f.away === 1 ? 'is' : 'are'} not in the file, only an address, which hikite does not open: ${f.outside.join(', ')}${f.away > f.outside.length ? ' and more' : ''}`);
  if (text && f.pictures) lost.push(`${f.pictures === 1 ? 'The picture' : `The ${count(f.pictures)} pictures`}: a line says where ${f.pictures === 1 ? 'it' : 'each one'} stood`);
  for (const [kind, n] of Object.entries(f.kinds)) lost.push(kind === 'very large' ? `${some(n, 'picture')} that ${n === 1 ? 'is' : 'are'} too large for a browser` : kind === 'broken' ? `${some(n, 'picture')} that ${n === 1 ? 'is' : 'are'} broken in the file` : `${some(n, 'picture')} of the kind ${kind}: hikite does not draw ${n === 1 ? 'it' : 'them'}`);
  if (f.broken) lost.push(`${some(f.broken, 'picture')} with no address that can be read`);
  if (f.drawings) lost.push(`${some(f.drawings, 'drawing')} in the page itself (SVG), with the words in ${f.drawings === 1 ? 'it' : 'them'}`);
  if (f.frames) lost.push(`${some(f.frames, 'part')} with a frame, a film, a sound or a program`);
  if (f.fields) lost.push(`${some(f.fields, 'field')} of a form`);
  if (f.scripts) lost.push('The scripts in the file: nothing of them runs or comes along');
  if (f.hidden) lost.push(`${some(f.hidden, 'part')} that the file hides`);
  if (f.links) lost.push(`${some(f.links, 'link')} that ${f.links === 1 ? 'is' : 'are'} no full address of the web: the words stay`);
  if (md && f.inner) lost.push('Links to a place in the same text: the words stay');
  if (f.front) lost.push(text || md || to === DOCX ? 'The lines between --- at the top (front matter)' : 'The lines between --- at the top (front matter): only a title in them stays');
  if (f.numbers) lost.push(`The numbering of ${some(f.numbers, 'list')}: letters, Roman numbers or a count down become 1, 2, 3`);
  if (f.aligned) lost.push('The alignment of the columns of a table: their words stand at the start');
  if (f.inCode) lost.push(`${some(f.inCode, 'picture or link', 'pictures or links')} inside code: only words stay`);
  if (f.unused) lost.push(`${some(f.unused, 'footnote')} that no words point to`);
  if (f.formulas) lost.push(`The form of ${some(f.formulas, 'formula')}: ${f.formulas === 1 ? 'it stands' : 'they stand'} in one line`);
  if (pdf && f.code) lost.push('The even width of the letters in code: signs under each other can move apart');
  if (pdf && f.missing.length) lost.push(`Letters that this device cannot draw: ${list(f.missing)}. A box stands in their place`);
  if (pdf && f.drawn.length > f.missing.length) lost.push(`Some letters are drawn as small pictures, for the typeface does not have them: ${list(f.drawn.filter(c => !f.missing.includes(c)))}`);
  if (md && f.under) lost.push('Lines under words');
  if (md && f.tables) lost.push('In a table: a list or code of more lines stands in one cell, and a table in a table comes apart');
  if (f.joined && (md || text)) lost.push('Joined cells of a table: they come apart');
  if (text && f.tables) lost.push('The lines of tables: a tab stands between the cells');
  lost.push(text ? 'The whole look: only words stay' : f.from === 'html' ? 'The look of the page: its style sheets, colours, typefaces and where things stand' : 'The look that a program gave these words: typefaces and colours');
  return { good: md && f.pictures ? `${GOOD[to]} With its pictures it comes as a ZIP.` : GOOD[to], lost };
}
/** Why a file is not taken, and the way on. */
export const REFUSED: Record<Why, string> = {
  empty: 'There is nothing in this file. Copy it again from where it came.',
  bare: 'There are no words and no pictures in this file. A page that builds itself with a script has its words nowhere in the file.',
  binary: 'This is no text. This tool reads Markdown and HTML.',
  large: 'This file is too large for this tool: Markdown up to 4 MB, HTML up to 20 MB and 150,000 tags. Cut it into parts.',
  deep: 'This file has too many parts inside one another: lists, quotes or tags. Make it flatter.',
  table: 'A table in this file has too many cells. Cut it into smaller tables.',
};
export const base = (name: string) => name.replace(/\.[\p{L}\p{N}]{1,8}$/u, '') || 'document';
