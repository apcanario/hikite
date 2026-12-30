// What a person reads: what each type is good for, what this one file loses in it, why a file is refused, and the name of the new one.
import { CELL } from './write.ts';

export const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export type Kind = typeof XLSX | 'text/csv';
export type Goal = Kind | 'text/html' | 'text/markdown';
export const KINDS: Kind[] = [XLSX, 'text/csv'];
export const NAME: Record<Goal, string> = { [XLSX]: 'XLSX', 'text/csv': 'CSV', 'text/html': 'HTML', 'text/markdown': 'Markdown' };
const END: Record<Goal, string> = { [XLSX]: 'xlsx', 'text/csv': 'csv', 'text/html': 'html', 'text/markdown': 'md' };
export const others = (kind: Kind): Goal[] => (Object.keys(END) as Goal[]).filter(k => k !== kind);

/** What the worker says of a file before the work. */
export interface Look {
  kind: Kind;
  sheets: { name: string; rows: number; columns: number; hidden: boolean }[];
  has: { formulas: number; empty: number; formats: number; styles: boolean; merged: boolean; drawings: boolean; comments: boolean; macros: boolean; badLinks: number; hiddenRows: boolean };
  split?: string;
  letters?: string;
  links: number;
  /** Cells that get an apostrophe in a CSV. */
  guarded: number;
  /** Words of a CSV that are numbers with a decimal comma. */
  commas: number;
  longest: number;
  /** A cell has spaces at its start or end. */
  spaces: boolean;
  /** The first rows of the first sheet, to see. */
  peek: string[][];
}

export const count = (n: number) => n.toLocaleString('en');
const some = (n: number, one: string, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;
const SPLIT: Record<string, string> = { ',': 'a comma', ';': 'a semicolon', '\t': 'a tab', '|': 'a bar' };

/** What is in the file, in one line. */
export function holds({ sheets, split }: Look): string {
  const rows = sheets.reduce((n, s) => n + s.rows, 0);
  if (split) return `${some(rows, 'row')}, ${some(sheets[0]!.columns, 'column')}. The columns are split at ${SPLIT[split] ?? `"${split}"`}.`;
  return `${some(sheets.length, 'sheet')}, ${some(rows, 'row')}.`;
}

export interface About { good: string; lost: string[]; no: string }
export function about(f: Look, to: Goal): About {
  const lost: string[] = [], many = f.sheets.length > 1, hidden = f.sheets.filter(s => s.hidden).length;
  if (to === XLSX && f.longest > CELL) return { good: '', lost, no: `A cell has ${count(f.longest)} letters. A cell of XLSX holds ${count(CELL)}.` };
  if (to === XLSX && f.sheets[0]!.rows > 1_048_576) return { good: '', lost, no: `This file has ${count(f.sheets[0]!.rows)} rows. A sheet of XLSX holds 1,048,576.` };
  let good = {
    [XLSX]: 'For Excel and other table programs. A code such as 00123 keeps its zeros, and a date stays as it is written.',
    'text/csv': many ? `One CSV for each sheet, ${count(f.sheets.length)} in one ZIP. A comma splits the columns.` : 'Words and commas. Each table program opens it.',
    'text/html': 'A page that each browser shows. It has no script.',
    'text/markdown': 'A table for notes and for GitHub. The first row becomes its head.',
  }[to];
  if (f.letters === 'windows-1252') good += ' Its letters are read as Windows-1252: look at the accents.';
  if (hidden) good += ` ${some(hidden, 'hidden sheet')} ${hidden === 1 ? 'is' : 'are'} in it too.`;
  if (f.has.hiddenRows) good += ' Hidden rows and columns are in it too.';
  const { has } = f;
  if (f.kind === XLSX) {
    if (has.formulas) lost.push(`${some(has.formulas, 'formula')}: only the last saved ${has.formulas === 1 ? 'value stays' : 'values stay'}`);
    if (has.empty) lost.push(`${some(has.empty, 'formula')} ${has.empty === 1 ? 'has' : 'have'} no saved value: ${has.empty === 1 ? 'that cell is' : 'those cells are'} empty`);
    if (has.styles) lost.push('Colours, letters and widths');
    if (has.formats) lost.push(`${some(has.formats, 'number')} ${has.formats === 1 ? 'has' : 'have'} a format that is not taken, such as a currency sign: the stored number stays`);
    if (has.merged) lost.push('Joined cells: the value stays in the first one');
    if (has.drawings) lost.push('Charts and pictures');
    if (has.comments) lost.push('Notes on cells');
    if (has.macros) lost.push('Macros. They are not run');
    if (has.badLinks) lost.push(`${some(has.badLinks, 'link')} to something that is no web page or mail`);
    if (f.links && to === 'text/csv') lost.push('The links: their words stay');
    if (to === 'text/csv' && f.guarded) lost.push(`${some(f.guarded, 'cell')} that a table program could run ${f.guarded === 1 ? 'gets' : 'get'} an ' in front`);
  }
  if (to === XLSX && f.commas) lost.push(`${some(f.commas, 'number')} with a decimal comma ${f.commas === 1 ? 'stays' : 'stay'} words: a table program does not add ${f.commas === 1 ? 'it' : 'them'} up`);
  if (to === 'text/markdown' && f.spaces) lost.push('Spaces at the start and the end of a cell');
  return { good, lost, no: '' };
}

export function newName(name: string, to: Goal, zip = false): string {
  const base = name.slice(0, 200).replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'table', end = zip ? 'zip' : END[to], made = `${base}.${end}`;
  return made.toLowerCase() === name.toLowerCase() ? `${base}-new.${end}` : made;
}
/** A name in the ZIP for the CSV of each sheet. No two are the same, and none leaves the folder. */
export function sheetFiles(names: string[]): string[] {
  const used = new Set<string>();
  return names.map((name, i) => {
    const base = name.replace(/[\x00-\x1f\/\\:*?"<>|]/g, ' ').slice(0, 60).replace(/^[. ]+|[. ]+$/g, '') || `Sheet${i + 1}`;
    let made = `${base}.csv`;
    for (let n = 2; used.has(made.toLowerCase()); n++) made = `${base} (${n}).csv`;
    used.add(made.toLowerCase());
    return made;
  });
}

const READS = 'This tool reads XLSX and CSV';
export const WHY: Record<string, string> = {
  empty: 'This file is empty, or its table has no value. Copy it again from where it came.',
  broken: 'This file is broken, or a part of it is missing. Copy it again from where it came.',
  large: 'This table is too large for a browser: more than 50 MB, 2 million cells or 50 million letters. Cut it into parts in the program that made it.',
  locked: 'This file is locked with a password. Open it in your table program, save a copy with no password, and give that one.',
  old: `This is an old Excel file (XLS), or another old Office file. ${READS}: save it as XLSX.`,
  binary: `This is an Excel file of the binary kind (XLSB). ${READS}: save it as XLSX.`,
  ods: `This is an OpenDocument file (ODS). ${READS}: save it as XLSX.`,
  office: `This is a Word or a PowerPoint file. ${READS}.`,
  zip: `This is a ZIP with no table in it. ${READS}.`,
  quote: 'This CSV is broken: a quotation mark opens a cell and nothing closes it.',
  notext: `This is no table that hikite knows. ${READS}.`,
  unread: 'The browser could not read this file. Try it again, or copy it to this device first.',
  off: 'A part of hikite did not load. Look at your connection, open this page again, and give the file again.',
  wrong: 'The new file was not right when it was opened again, so it is not kept.',
};

/** What the first bytes say, before the file is read: which of the two, or why not. */
export function named(head: Uint8Array): { kind: Kind } | { no: 'empty' | 'zip' | 'old' | 'notext' } {
  const start = String.fromCharCode(...head.subarray(0, 512));
  if (!head.length) return { no: 'empty' };
  if (start.startsWith('PK\x03\x04')) return { kind: XLSX };
  // a ZIP with no part in it, or a part of a ZIP; "PK,name" is a CSV
  if (start.startsWith('PK\x05\x06') || start.startsWith('PK\x07\x08')) return { no: 'zip' };
  if (start.startsWith('\xd0\xcf\x11\xe0')) return { no: 'old' };
  if (/^(%PDF|\x89PNG|\xff\xd8\xff|GIF8|Rar!|7z\xbc\xaf|\x1f\x8b)/.test(start) || /^(\xef\xbb\xbf)?\s*<(!doctype|html|\?xml|svg)/i.test(start)) return { no: 'notext' };
  return { kind: 'text/csv' };
}
