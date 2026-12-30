// What one reads: why a file is not taken, what it loses, what is good to know, and the name of the new one.
import type { Field } from './pdf.ts';

const many = (n: number, one: string, more = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`;

export type No = 'empty' | 'other' | 'broken' | 'password' | 'locked' | 'xfa' | 'engine';
const WHY: Record<No, string> = {
  empty: 'This file is empty. Copy it again from where it came.',
  other: 'Inside, this file is no PDF. Save it as a PDF in the program that opens it, and give that one.',
  broken: 'This PDF is broken, or a part of it is missing. Copy it again from where it came.',
  password: 'This PDF opens only with a password, and hikite cannot open it. Save it with no password in the program that opens it, and give that one.',
  locked: 'This PDF is locked against changes, and hikite cannot write in it. Ask who made it for one with no lock.',
  xfa: 'This form is of a kind that only Adobe Reader shows (XFA). Fill it in there, or ask for a plain PDF.',
  engine: 'The part of hikite that reads a PDF did not load. Look at your connection, and give the file again.',
};
export const refusal = (why: No) => WHY[why];

/** Does it begin as a PDF does? Some have a few bytes before. */
export const isPdf = (head: Uint8Array) => new TextDecoder('latin1').decode(head).includes('%PDF-');

export interface About { pages: number; fields: Field[]; signed: boolean; second: boolean; sums: boolean; signs: number; unseen: number }
/** What the new file has no more. */
export function lost({ signed, second, unseen }: Pick<About, 'signed' | 'second' | 'unseen'>): string[] {
  return [...signed ? ['The digital signature in it: it holds only for the file as it is now'] : [], ...second ? ['The second form inside it (XFA): programs read the first one, which stays'] : [], ...unseen ? [`The words of ${many(unseen, 'field')} in letters that hikite has not: some programs show them empty`] : []];
}
/** How much there is, and what a person must know before the work. */
export function facts({ pages, fields }: Pick<About, 'pages' | 'fields'>): string {
  const n = new Set(fields.filter(f => !f.locked).map(f => f.kind === 'tick' && !f.radio ? f.id : f.name)).size;
  return `${many(pages, 'page')}, ${n ? many(n, 'field') : 'no fields'}`;
}
export function notes(about: About): string[] {
  const free = about.fields.some(f => !f.locked);
  return [
    ...lost(about).map(l => `Lost: ${l[0]!.toLowerCase()}${l.slice(1)}.`),
    ...free ? [] : ['Put a text, a tick, the date or your signature where you want it.'],
    ...about.sums && free ? ['What the form works out by itself, as a sum, you write here yourself.'] : [],
    ...about.signs ? ['The place for a certified signature stays empty. Sign puts a picture there.'] : [],
  ];
}

/** The name of the new file. It is never that of the original. */
export const newName = (name: string) => `${name.replace(/\.pdf$/i, '') || 'form'}-filled.pdf`;
export const pagesOf = (n: number) => many(n, 'page');

/** The date as this field can hold it: whole, or with its numbers alone when it has a cell for each. '' when neither goes in. */
export function dateFor(date: string, { most, cells, locked }: Pick<Field, 'most' | 'cells' | 'locked'>): string {
  const room = cells || most || Infinity, short = date.replace(/\D/g, '');
  return locked ? '' : cells && short.length === cells ? short : date.length <= room ? date : short.length <= room ? short : '';
}
