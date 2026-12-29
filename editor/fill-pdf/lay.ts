// Where each line of a text stands in its box, in points from the left upper corner. The page draws with it, and the file is written with it.
import { DOWN, LINE, UP, type Face } from './face.ts';

export interface Box {
  wide: number; high: number;
  /** More than one line. */
  many?: boolean;
  /** So many cells of the same width, one letter in each. */
  cells?: number;
  /** 0 left, 1 in the middle, 2 right. */
  align?: number;
  /** The size that the form asks for. 0: as large as the box lets it be. */
  size?: number;
  /** px that stay free at each side. */
  air?: number;
}
export interface Line { text: string; x: number; y: number }
/** `cut`: also with the smallest letters it is longer than the box. */
export interface Laid { size: number; lines: Line[]; cut: boolean }

const LEAST = 5, MOST = 12; // points: smaller nobody can read; larger looks wrong in a form when the form asks for no size

/** The text in lines of this width. A word that is wider than a line is broken. */
export function lines(own: Face, text: string, size: number, wide: number): string[] {
  const most = wide * 1000 / size + .01, out: string[] = [];
  for (const part of text.split(/\r\n|\r|\n/)) {
    let line = '';
    for (let word of part.split(/(?<= )/)) {
      if (line && own.wide((line + word).trimEnd()) > most) { out.push(line.trimEnd()); line = ''; }
      while (own.wide(word.trimEnd()) > most && [...word].length > 1) {
        let n = 1;
        const letters = [...word];
        while (n < letters.length && own.wide(letters.slice(0, n + 1).join('')) <= most) n++;
        out.push(letters.slice(0, n).join('')); word = letters.slice(n).join('');
      }
      line += word;
    }
    out.push(line.trimEnd());
  }
  return out;
}

export function lay(own: Face, text: string, box: Box): Laid {
  const air = box.air ?? 2, wide = Math.max(1, box.wide - 2 * air), high = Math.max(1, box.high - 2 * Math.min(air, 1)), align = box.align ?? 0, x = (w: number) => air + (wide - w) * align / 2;
  const width = (t: string, size: number) => own.wide(t) * size / 1000;
  if (box.many) {
    const fits = (size: number) => lines(own, text, size, wide).length * size * LINE <= high + .01;
    let size = box.size || MOST;
    while (size > LEAST && !fits(size)) size = Math.max(LEAST, size - .5);
    return { size, cut: !fits(size), lines: lines(own, text, size, wide).map((t, i) => ({ text: t, x: x(width(t, size)), y: Math.min(air, 1) + (i * LINE + UP) * size })) };
  }
  const line = text.replace(/\s*[\r\n]+\s*/g, ' '), foot = (size: number) => (box.high + (UP - DOWN) * size) / 2;
  if (box.cells) {
    const step = box.wide / box.cells, size = Math.min(box.size || MOST, high / LINE, step * 1.2), letters = [...line];
    return { size, cut: letters.length > box.cells, lines: letters.slice(0, box.cells).map((t, i) => ({ text: t, x: i * step + (step - width(t, size)) / 2, y: foot(size) })).filter(l => l.text !== ' ') };
  }
  const free = Math.min(box.size || MOST, Math.max(LEAST - 1, high / (UP + DOWN))), size = Math.max(Math.min(LEAST, free), Math.min(free, wide * 1000 / Math.max(1, own.wide(line))));
  return { size, cut: width(line, size) > wide + .1, lines: [{ text: line, x: x(Math.min(wide, width(line, size))), y: foot(size) }] };
}

/** The two marks for a box, on a square of 1 by 1: the points of each stroke, and how thick it is. */
export const SHAPES = {
  tick: { thick: .11, strokes: [[[.14, .54], [.4, .8], [.88, .2]]] },
  cross: { thick: .11, strokes: [[[.18, .18], [.82, .82]], [[.82, .18], [.18, .82]]] },
};
