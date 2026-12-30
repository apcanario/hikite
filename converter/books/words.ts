// What a person reads before the work: what each type is good for, and what this one book loses in it.
import type { Facts, From, Why } from './book.ts';

export type Goal = 'application/epub+zip' | 'application/pdf' | 'text/html' | 'text/markdown' | 'text/plain';
export const NAME: Record<Goal, string> = { 'application/epub+zip': 'EPUB', 'application/pdf': 'PDF', 'text/html': 'HTML', 'text/markdown': 'MD', 'text/plain': 'TXT' };
export const END: Record<Goal, string> = { 'application/epub+zip': 'epub', 'application/pdf': 'pdf', 'text/html': 'html', 'text/markdown': 'md', 'text/plain': 'txt' };
export const TYPE: Record<From, string> = { epub: 'application/epub+zip', mobi: 'application/x-mobipocket-ebook' };
export const FROM: Record<From, string> = { epub: 'EPUB', mobi: 'MOBI' };
/** All but the type of the file itself. Nothing writes MOBI. */
export const goals = (from: From) => (Object.keys(NAME) as Goal[]).filter(g => g !== TYPE[from]);

const GOOD: Record<Goal, string> = {
  'application/epub+zip': 'A book for a reader, a phone or a tablet. A Kindle takes EPUB too, so nothing here writes MOBI.',
  'application/pdf': 'To send and to print. Looks the same on every screen.',
  'text/html': 'One page for a browser, with its pictures in it.',
  'text/markdown': 'Markdown: plain words with small marks, for notes and for programs.',
  'text/plain': 'Only the words. Opens everywhere.',
};
export const count = (n: number) => n.toLocaleString('en');
const some = (n: number, one: string, more = `${one}s`) => n === 1 ? `1 ${one}` : `${count(n)} ${more}`;
const list = (letters: string[]) => letters.slice(0, 8).join(' ') + (letters.length > 8 ? ` and ${count(letters.length - 8)} more` : '');

/** Said when PDF is chosen, before a press: the engine would take the memory of the tab. */
export const HEAVY = 'This book is too long for a PDF: a phone cannot hold it. Choose another type.';
export function about(f: Facts, to: Goal): { good: string; lost: string[] } {
  const lost: string[] = [], pdf = to === 'application/pdf', text = to === 'text/plain', md = to === 'text/markdown';
  const away = () => { if (f.away) lost.push(`${some(f.away, 'picture')} that ${f.away === 1 ? 'is' : 'are'} not in the book, only an address, which hikite does not open: ${f.outside.join(', ')}${f.away > f.outside.length ? ' and more' : ''}`); };
  const taken = () => {
    if (f.frames) lost.push(`${some(f.frames, 'part')} with a frame, a film, a sound or a program`);
    if (f.scripts) lost.push('The scripts in the book: nothing of them runs or comes along');
  };
  // a new EPUB keeps the pages of the book: only what could run or call out goes
  if (to === 'application/epub+zip') {
    away(); taken();
    if (f.calls) lost.push(`${some(f.calls, 'address', 'addresses')} in its styles that hikite does not keep: an import, a set of pictures or a way out of the book`);
    lost.push('Small things of the old format: some spaces and indents can differ');
    return { good: GOOD[to], lost };
  }
  if (f.unread) lost.push(`${some(f.unread, 'chapter')} that could not be read: the file is not whole`);
  if (f.faulty) lost.push(`${some(f.faulty, 'chapter')} with mistakes in ${f.faulty === 1 ? 'its' : 'their'} code: read as a browser reads it, and words can be missing there`);
  if (f.letters) lost.push(`${some(f.letters, 'letter')} that could not be read: the file is not whole, or says the wrong encoding`);
  if (f.aside) lost.push(`${some(f.aside, 'page')} that ${f.aside === 1 ? 'stands' : 'stand'} in no order of the book`);
  if (f.editions) lost.push(`${some(f.editions, 'other edition')} in the same file: hikite reads the first`);
  away();
  if (text && f.pictures) lost.push(`${f.pictures === 1 ? 'The picture' : `The ${count(f.pictures)} pictures`}: a line says where ${f.pictures === 1 ? 'it' : 'each one'} stood`);
  for (const [kind, n] of Object.entries(f.kinds)) {
    const they = n === 1 ? 'is' : 'are';
    lost.push(kind === 'very large' ? `${some(n, 'picture')} that ${they} too large for a browser` : kind === 'broken' ? `${some(n, 'picture')} that ${they} broken or missing in the book` : kind === 'too many' ? `${some(n, 'picture')} after the first 2,000` : `${some(n, 'picture')} of the kind ${kind}: hikite does not draw ${n === 1 ? 'it' : 'them'}`);
  }
  if (f.broken) lost.push(`${some(f.broken, 'picture')} with no address that can be read`);
  if (f.drawings) lost.push(`${some(f.drawings, 'drawing')} in a page (SVG), with the words in ${f.drawings === 1 ? 'it' : 'them'}`);
  taken();
  if (f.sound) lost.push('The sound that reads the book along');
  if (f.fields) lost.push(`${some(f.fields, 'field')} of a form`);
  if (f.hidden) lost.push(`${some(f.hidden, 'part')} that the book hides`);
  if (f.links) lost.push(`${some(f.links, 'link')} that ${f.links === 1 ? 'leads' : 'lead'} to nothing in the book and to no address of the web: the words stay`);
  if (md && f.inner) lost.push('Links to a place in the book: the words stay');
  if (f.contents) lost.push('The list of chapters that a reading app shows at its side');
  if (f.fixed) lost.push('The fixed pages: this book puts words and pictures at set places, and here they follow each other');
  if (f.paged) lost.push(`${some(f.paged, 'page number')} of the printed book, which stood between the words`);
  if (f.ruby) lost.push('The small readings above words (ruby): each stands after its word, in brackets');
  if (f.numbers) lost.push(`The numbering of ${some(f.numbers, 'list')}: letters, Roman numbers or a count down become 1, 2, 3`);
  if (f.aligned) lost.push('The alignment of the columns of a table: their words stand at the start');
  if (f.inCode) lost.push(`${some(f.inCode, 'picture or link', 'pictures or links')} inside code: only words stay`);
  if (f.formulas) lost.push(`The form of ${some(f.formulas, 'formula')}: ${f.formulas === 1 ? 'it stands' : 'they stand'} in one line`);
  if (pdf && f.code) lost.push('The even width of the letters in code: signs under each other can move apart');
  if (pdf && f.missing.length) lost.push(`Letters that this device cannot draw: ${list(f.missing)}. A box stands in their place`);
  if (pdf && f.drawn.length > f.missing.length) lost.push(`Some letters are drawn as small pictures, for the typeface does not have them: ${list(f.drawn.filter(c => !f.missing.includes(c)))}`);
  if (md && f.under) lost.push('Lines under words');
  if (md && f.tables) lost.push('In a table: a list or code of more lines stands in one cell, and a table in a table comes apart');
  if (f.joined && (md || text)) lost.push('Joined cells of a table: they come apart');
  if (text && f.tables) lost.push('The lines of tables: a tab stands between the cells');
  lost.push(text ? 'The whole look: only words stay' : 'The look of the book: its style sheets, typefaces, colours and page breaks');
  if (pdf && f.heavy) return { good: HEAVY, lost };
  return { good: md && f.pictures ? `${GOOD[to]} With its pictures it comes as a ZIP.` : GOOD[to], lost };
}
/** Why a file is not taken, and the way on. */
export const REFUSED: Record<Why, string> = {
  empty: 'There is nothing in this file. Copy it again from where it came.',
  drm: 'This book has copy protection, so hikite does not open it. Ask the shop that sold it for a copy without it.',
  other: 'This is no EPUB and no MOBI book. This tool reads EPUB, MOBI and AZW3.',
  unsupported: 'This book is packed in a way that hikite does not read. Get it as an EPUB or a MOBI.',
  broken: 'This book is not whole, or not made as a book is made. Copy it again from where it came.',
  bare: 'There are no words and no pictures in this book.',
  large: 'This book is too large for this tool: up to 200 MB, with 30 MB of text.',
  parts: 'This book has too many parts for this tool: up to 600,000 tags in its code, and 10,000 files.',
  deep: 'A page of this book has too many parts inside one another.',
  table: 'A table in this book has too many cells.',
};
export const base = (name: string) => name.replace(/\.[\p{L}\p{N}]{1,8}$/u, '') || 'book';
