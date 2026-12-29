// A PDF that was made here is opened again by another engine (pdf.js) before a person hears "done".
import { lookOf, openPdf, small, some } from './pdf-read.ts';
import type { Size } from './pdf-read.ts';
import { isSame } from './pdf-same.ts';

/** What page `i` must be: its size in points, and the whole page as it must look, with `scale` dots for a point. Both pages are drawn at the same size, for a picture that is made larger in two ways has its edges in two places.
    `boxes`: the fields that were drawn anew, in points of the file. The original may show nothing there, so the page is compared without its fields (`plain`), and each box must have words. `far`: how far the colours may be apart, when two engines mix them in their own way. */
export interface Must extends Size { look(scale: number, plain: boolean): Promise<HTMLCanvasElement>; boxes?: number[][]; far?: number }
/** Does it open, with these pages and these sizes, and do some of them look as they must? */
export async function isRight(made: Blob, must: Must[], off: AbortSignal, most?: number): Promise<boolean> {
  const pdf = await openPdf(made, off).catch(e => { if (off.aborted) throw e; return null; });
  if (!pdf) return false;
  try {
    if (pdf.pages.length !== must.length || pdf.pages.some((p, i) => Math.abs(p.width - must[i]!.width) > 1 || Math.abs(p.height - must[i]!.height) > 1)) return false;
    for (const i of some(must.length, most)) {
      const page = pdf.pages[i]!, one = must[i]!, plain = !!one.boxes?.length, scale = lookOf(page), drawn = await pdf.draw(i, scale, 0, off, plain);
      if (!isSame(small(await one.look(scale, plain)), small(drawn), one.far)) return false;
      if (plain && !await pdf.isMarked(i, one.boxes!, off)) return false;
    }
    return true;
  } finally { pdf.close(); }
}
