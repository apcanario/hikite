// What all four formats share: the table in memory, the limits, and what a cell may hold.
export interface Cell {
  /** As a person sees it, and as it goes into CSV, HTML and Markdown. */
  text: string;
  /** A number stays a number in an XLSX only when nothing of it is lost. `decimals`: as "1.50" has two. */
  number?: number;
  decimals?: number;
  /** A link of the cell, only http, https or mailto. */
  link?: string;
  /** Its format shows it in another way, which is not taken. */
  changed?: boolean;
}
export interface Sheet { name: string; rows: Cell[][]; hidden?: boolean }
export interface Book {
  sheets: Sheet[];
  /** What the file has that no other format here takes. */
  has: { formulas: number; empty: number; formats: number; styles: boolean; merged: boolean; drawings: boolean; comments: boolean; macros: boolean; badLinks: number; hiddenRows: boolean };
  /** Of a CSV: what splits its columns, and how its letters were read. */
  split?: string;
  letters?: 'utf-8' | 'utf-16' | 'windows-1252';
}
export const noHas = (): Book['has'] => ({ formulas: 0, empty: 0, formats: 0, styles: false, merged: false, drawings: false, comments: false, macros: false, badLinks: 0, hiddenRows: false });

/** The limits. A file over one of them is refused with a sentence, never cut. */
export const LIMIT = {
  file: 50_000_000, // bytes of the file
  unpacked: 200_000_000, // bytes that come out of an XLSX, all parts that are read
  places: 2_000_000, // cells of the rectangles of all sheets, also the empty ones
  letters: 50_000_000, // letters of all cells: one long text that is used a million times counts a million times
  sheets: 200,
};

/** A link that a person can press without harm. */
export const safeLink = (url: string) => /^(https?:\/\/|mailto:)[^\s\x00-\x1f]*$/i.test(url.trim()) ? url.trim() : undefined;

/** A number in the file only when it comes back the same: 00123, +5, 1e3 and a long code stay words. */
export function asNumber(text: string): { number: number; decimals: number } | null {
  const m = /^-?(?:0|[1-9]\d*)(?:\.(\d+))?$/.exec(text);
  if (!m || text === '-0' || text.replace(/[-.]/g, '').replace(/^0+/, '').length > 15) return null;
  const number = Number(text), decimals = m[1]?.length ?? 0;
  return decimals <= 15 && number.toFixed(decimals) === text ? { number, decimals } : null;
}
