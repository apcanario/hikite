// Where a picture stands on its page. In points, 72 for an inch; a PDF counts from the foot.
export type Paper = 'own' | 'a4';
const SHORT = 595.28, LONG = 841.89;
export interface Place { width: number; height: number; x: number; y: number; w: number; h: number }

/** `width`, `height`: of the picture as one sees it. `own`: the page has the shape of the picture, and its longer side is that of A4. `a4`: the picture is as large as the paper lets it, in the middle. */
export function place(paper: Paper, width: number, height: number): Place {
  const wide = width > height;
  if (paper === 'own') { const s = LONG / Math.max(width, height), w = Math.max(3, width * s), h = Math.max(3, height * s); return { width: w, height: h, x: 0, y: 0, w, h }; }
  const pw = wide ? LONG : SHORT, ph = wide ? SHORT : LONG, s = Math.min(pw / width, ph / height), w = width * s, h = height * s;
  return { width: pw, height: ph, x: (pw - w) / 2, y: (ph - h) / 2, w, h };
}
/** The mark of a camera, 1 to 8, as a mirror and then quarters to the right. */
const MARKS: [boolean, number][] = [[false, 0], [true, 0], [false, 2], [true, 2], [true, 3], [false, 1], [true, 1], [false, 3]];
/** The six numbers that put a picture into its place, as the operator `cm` takes them. `turned`: 0, 90, 180 or 270 to the right, beside the mark. */
export function matrix({ x, y, w, h }: Place, mark: number, turned: number): number[] {
  const [mirror, quarters] = MARKS[mark - 1] ?? MARKS[0]!, q = (quarters + turned / 90) % 4;
  const [a, b, c, d, e, f] = [[w, 0, 0, h, x, y], [0, -h, w, 0, x, y + h], [-w, 0, 0, -h, x + w, y + h], [0, h, -w, 0, x + w, y]][q] as [number, number, number, number, number, number];
  return mirror ? [-a, -b, c, d, e + a, f + b] : [a, b, c, d, e, f];
}
