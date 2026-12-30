// The work itself, with no page and no worker, so a unit test runs it: read a file, say what it is, write the new one and open it again.
import { parse, readCsv, runs, writeCsv } from './csv.ts';
import { LIMIT, type Book, type Sheet } from './table.ts';
import { named, newName, sheetFiles, XLSX, type Goal, type Kind, type Look } from './words.ts';
import { writeHtml, writeMarkdown, writeXlsx } from './write.ts';
import { readXlsx } from './xlsx.ts';
import { Refused } from './zip-read.ts';
import { zip } from '../../kit/zip.ts';

export async function open(bytes: Uint8Array<ArrayBuffer>): Promise<{ kind: Kind; book: Book }> {
  if (bytes.length > LIMIT.file) throw new Refused('large');
  const is = named(bytes);
  if ('no' in is) {
    // a locked XLSX is stored in the frame of an old Office file, under this name
    if (is.no === 'old' && new TextDecoder('utf-16le').decode(bytes.subarray(0, bytes.length & ~1)).includes('EncryptedPackage')) throw new Refused('locked');
    throw new Refused(is.no);
  }
  return { kind: is.kind, book: is.kind === XLSX ? await readXlsx(bytes) : readCsv(bytes) };
}

export function lookAt(kind: Kind, { sheets, has, split, letters }: Book): Look {
  let links = 0, guarded = 0, longest = 0, commas = 0, spaces = false;
  for (const s of sheets) for (const row of s.rows) for (const c of row) {
    if (c.link) links++;
    if (kind === 'text/csv' && /^-?\d+(\.\d{3})*,\d+$/.test(c.text)) commas++;
    if (c.text.startsWith(' ') || c.text.endsWith(' ')) spaces = true;
    if (c.number === undefined && runs(c.text)) guarded++;
    if (c.text.length > longest) longest = c.text.length;
  }
  return {
    kind, has, split, letters, links, guarded, commas, longest, spaces,
    sheets: sheets.map(s => ({ name: s.name, rows: s.rows.length, columns: s.rows[0]?.length ?? 0, hidden: !!s.hidden })),
    peek: sheets[0]!.rows.slice(0, 40).map(r => r.slice(0, 8).map(c => c.text.slice(0, 40))),
  };
}

const wrong = () => { throw new Refused('wrong'); };
/** A CSV is opened again, and each cell is compared with what it should say. */
function checkCsv(sheet: Sheet, text: string): void {
  const rows = parse(text.replace(/^﻿/, ''), ',');
  if (rows.length !== sheet.rows.length) wrong();
  for (const [r, row] of sheet.rows.entries()) {
    if (rows[r]!.length !== row.length) wrong();
    for (const [c, cell] of row.entries()) if (rows[r]![c] !== (cell.number === undefined && runs(cell.text) ? `'${cell.text}` : cell.text)) wrong();
  }
}

/** The new file. It is opened again before it is given: an XLSX and a CSV cell by cell, HTML and Markdown by their rows. */
export async function turn(book: Book, name: string, to: Goal): Promise<File> {
  const { sheets } = book;
  if (to === 'text/csv') {
    const made = sheets.map(s => { const { text } = writeCsv(s); checkCsv(s, text); return text; });
    if (made.length === 1) return new File([made[0]!], newName(name, to), { type: to });
    const files = sheetFiles(sheets.map(s => s.name));
    return new File([await zip(made.map((text, i) => ({ name: files[i]!, data: new Blob([text]) })))], newName(name, to, true), { type: 'application/zip' });
  }
  if (to === XLSX) {
    const made = await writeXlsx(sheets), again = await readXlsx(new Uint8Array(await made.arrayBuffer())).catch(wrong);
    for (const [i, s] of sheets.entries()) {
      const rows = again.sheets[i]!.rows;
      // the reader gives the rectangle of the cells that hold something
      if (rows.length > s.rows.length || (rows[0]?.length ?? 0) > (s.rows[0]?.length ?? 0)) wrong();
      for (const [r, row] of s.rows.entries()) for (const [c, cell] of row.entries()) if ((rows[r]?.[c]?.text ?? '') !== cell.text) wrong();
    }
    return new File([made], newName(name, to), { type: to });
  }
  const rows = sheets.reduce((n, s) => n + s.rows.length, 0);
  if (to === 'text/html') {
    const text = writeHtml(sheets, name);
    if (text.split('<tr>').length - 1 !== rows || text.split(/<td[ >]/).length - 1 !== sheets.reduce((n, s) => n + s.rows.length * (s.rows[0]?.length ?? 0), 0)) wrong();
    return new File([text], newName(name, to), { type: to });
  }
  const text = writeMarkdown(sheets);
  if (text.split('\n').filter(l => l.startsWith('|')).length !== rows + sheets.filter(s => s.rows.length).length) wrong();
  return new File([text], newName(name, to), { type: to });
}
