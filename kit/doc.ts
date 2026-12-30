// A text with its headings, lists, tables and pictures, as the tools for documents pass it on: one reads a file into it, others write it. No page in here.
export interface Look { bold?: boolean; italic?: boolean; under?: boolean; strike?: boolean; sup?: boolean; sub?: boolean; code?: boolean; /** An address that is safe to press, or #id of an `anchor`. */ link?: string }
export type Inline = ({ is: 'text'; text: string } & Look) | { is: 'break' } | { is: 'picture'; at: number; alt: string; link?: string; /** As wide as the file wants it here, in points. */ wide?: number } | { is: 'note'; at: number } | { is: 'anchor'; id: string };
/** `cols`, `rows`: how many cells of the grid it takes. */
export interface Cell { blocks: Block[]; cols: number; rows: number }
export type Block =
  | { is: 'heading'; level: number; text: Inline[] } | { is: 'text'; text: Inline[]; /** Code as it stands: each space and each line counts. */ pre?: true; lang?: string } | { is: 'quote'; blocks: Block[] }
  | { is: 'list'; ordered: boolean; start?: number; items: Block[][] } | { is: 'table'; head: number; rows: Cell[][] } | { is: 'rule' };
/** `width`, `height`: dots. */
export interface Picture { data: Blob; type: 'image/jpeg' | 'image/png'; width: number; height: number }
export interface Doc { title: string; blocks: Block[]; /** Each stands where a `note` with its place points, from 0. */ notes: Block[][]; pictures: Picture[]; /** In points. */ paper?: { width: number; height: number } }

/** Each piece of the text in its order, also in the cells and the notes. */
export function* inlines(blocks: Block[]): Generator<Inline> {
  for (const b of blocks) {
    if (b.is === 'heading' || b.is === 'text') yield* b.text;
    else if (b.is === 'quote') yield* inlines(b.blocks);
    else if (b.is === 'list') for (const item of b.items) yield* inlines(item);
    else if (b.is === 'table') for (const row of b.rows) for (const cell of row) yield* inlines(cell.blocks);
  }
}
export function* everything(doc: Doc): Generator<Inline> { yield* inlines(doc.blocks); for (const n of doc.notes) yield* inlines(n); }
export const wordsOf = (text: Iterable<Inline>) => { let all = ''; for (const i of text) all += i.is === 'text' ? i.text : ''; return all; };
/** Only an address of the web, of a mail or of a phone, or a place in the file. Any other can start something. */
export function safeLink(to: string): string | undefined {
  const link = to.replace(/[\0-\x20\x7f]/g, '');
  return /^(?:https?:\/\/|mailto:|tel:|#.)/i.test(link) ? link : undefined;
}
/** How often each letter stands in a text. Spaces, and signs that nobody sees, do not count; é in one piece or in two is the same. */
export function letters(text: string, only = /[^\p{Z}\p{C}]/u): Map<string, number> {
  const sum = new Map<string, number>();
  for (const c of text.normalize('NFKC')) if (only.test(c)) sum.set(c, (sum.get(c) ?? 0) + 1);
  return sum;
}
/** How many letters of `must` are not in `is`. */
export const missing = (must: Map<string, number>, is: Map<string, number>) => [...must].reduce((n, [c, many]) => n + Math.max(0, many - (is.get(c) ?? 0)), 0);
/** The most places of a grid. A small file can claim billions of them; a real table of 5,000 rows and 30 columns has 150,000. */
const PLACES = 400_000;
/** A table as a full grid: of a cell that takes more places, the others say so. A RangeError: it is too large. */
export function grid(rows: Cell[][]): ({ cell: Cell; first: boolean } | null)[][] {
  let taken = 0;
  const out: ({ cell: Cell; first: boolean } | null)[][] = rows.map(() => []);
  for (const [y, row] of rows.entries()) {
    let x = 0;
    for (const cell of row) {
      while (out[y]![x]) x++;
      const end = Math.min(rows.length, y + cell.rows);
      if ((taken += (end - y) * cell.cols) > PLACES) throw new RangeError('a table too large');
      for (let v = y; v < end; v++) for (let u = x; u < x + cell.cols; u++) out[v]![u] ??= { cell, first: v === y && u === x };
      x += cell.cols;
    }
  }
  const wide = out.reduce((most, r) => Math.max(most, r.length), 0);
  if (wide * rows.length > PLACES) throw new RangeError('a table too large');
  return out.map(r => Array.from({ length: wide }, (_, i) => r[i] ?? null));
}
