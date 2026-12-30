// CSV in and out (RFC 4180). Its bytes say its letters and what splits its columns.
import { LIMIT, noHas, asNumber, type Book, type Cell, type Sheet } from './table.ts';
import { Refused } from './zip-read.ts';

export function decode(bytes: Uint8Array): { text: string; letters: NonNullable<Book['letters']> } {
  const bom = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : '';
  if (bom) return { text: new TextDecoder(bom).decode(bytes), letters: 'utf-16' };
  try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), letters: 'utf-8' }; }
  catch { return { text: new TextDecoder('windows-1252').decode(bytes), letters: 'windows-1252' }; }
}

/** What splits the columns: the one that gives the first lines the same number of columns, more than one. A comma when none does. */
export function splitOf(text: string): string {
  let best = ',', most = 0, semicolons = false;
  // a semicolon first: on a tie it wins, for a comma can be that of a number
  for (const split of [';', ',', '\t', '|']) {
    const counts: number[] = [];
    let n = 0, quoted = false;
    for (let i = 0; i < text.length && counts.length < 20 && i < 100_000; i++) {
      const c = text[i]!;
      if (c === '"') quoted = !quoted;
      else if (!quoted && c === split) n++;
      else if (!quoted && c === '\n') { counts.push(n); n = 0; }
    }
    if (n || !counts.length) counts.push(n);
    const first = counts[0]!, score = first ? first * counts.filter(c => c === first).length / counts.length : 0;
    if (split === ';') semicolons = first > 0 && counts.every(c => c === first);
    if (score > most) { most = score; best = split; }
  }
  // 12,50;3,20: each line has its semicolons, and each comma stands between two figures
  return best === ',' && semicolons && !/(^|\D),|,(\D|$)/m.test(text.slice(0, 100_000).replace(/"[^"]*"/g, '""')) ? ';' : best;
}

export function parse(text: string, split: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], at = 0, places = 0;
  const done = () => { if ((places += row.length) > LIMIT.places) throw new Refused('large'); rows.push(row); row = []; };
  while (at < text.length) {
    let value = '';
    if (text[at] === '"') {
      for (at++; ;) {
        const end = text.indexOf('"', at);
        if (end < 0) throw new Refused('quote');
        value += text.slice(at, end);
        if (text[end + 1] !== '"') { at = end + 1; break; }
        value += '"'; at = end + 2;
      }
    }
    let end = at;
    while (end < text.length && text[end] !== split && text[end] !== '\n' && text[end] !== '\r') end++;
    value += text.slice(at, end);
    row.push(value);
    if (row.length > 16_384) throw new Refused('large');
    at = end;
    if (text[at] === split) { at++; if (at >= text.length) row.push(''); continue; }
    if (text[at] === '\r') at++;
    if (text[at] === '\n') at++;
    done();
  }
  if (row.length) done();
  return rows;
}

export function readCsv(bytes: Uint8Array): Book {
  let { text, letters } = decode(bytes);
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  if (/\0/.test(text)) throw new Refused('notext');
  // a first line that only names the sign, as Excel writes it
  const said = /^sep=(.)\r?\n/i.exec(text);
  if (said) text = text.slice(said[0].length);
  const split = said?.[1] ?? splitOf(text), rows = parse(text, split);
  if (!rows.some(r => r.some(Boolean))) throw new Refused('empty');
  // all rows as wide as the widest, so each format gets a whole table
  const width = rows.reduce((w, r) => Math.max(w, r.length), 0);
  if (width * rows.length > LIMIT.places) throw new Refused('large');
  const sheet: Sheet = { name: 'Sheet1', rows: rows.map(r => Array.from({ length: width }, (_, i): Cell => ({ text: r[i] ?? '', ...asNumber(r[i] ?? '') }))) };
  return { sheets: [sheet], has: noHas(), split, letters };
}

// one number with its sign, or a telephone number: nothing that a table program works out. Each pattern is linear in the length of the cell
const oneNumber = /^[+\-][\s€$£]*(?:\d|[.,]\d)[\d\s.,]*(?:[%€$£]\s*)?$/, phone = (text: string) => /^\+[\d\s().\-]+$/.test(text) && text.replace(/\D/g, '').length >= 7;
/** A table program runs a cell as a formula when it begins with = or @ (also their wide forms), a tab or a return, or with + or - and then more than a number.
    Such a cell gets an apostrophe in front, which the program shows as words. A number or a telephone number (+351 912 345 678, -12,5 %) stays as it is. */
export const runs = (text: string) => /^[=@\t\r＝＠]/.test(text) || /^[+\-＋－]/.test(text) && !oneNumber.test(text) && !phone(text);

export function writeCsv(sheet: Sheet): { text: string; guarded: number } {
  let guarded = 0;
  const one = ({ text, number }: Cell) => {
    let v = text;
    if (number === undefined && runs(v)) { v = `'${v}`; guarded++; }
    return /[",\r\n]|^\s|\s$/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
  };
  // the mark at the start says UTF-8 to Excel, so letters with accents come out right
  return { text: '﻿' + sheet.rows.map(r => r.map(one).join(',') + '\r\n').join(''), guarded };
}
