// A PDF that was made here is opened again by another engine (pdf.js) before a person hears "done".
import { LOOK, openPdf, small, some } from './pdf-read.ts';
import type { Size } from './pdf-read.ts';
import { isSame } from './pdf-same.ts';

/** What page `i` must be: its size in points, and how it looks, by small() of a picture with LOOK dots on its longer side. `part`: where on the page that stands, from 0 to 1. `far`: how far the colours may be apart, when two engines mix them in their own way. */
export interface Must extends Size { look(): Promise<Uint8ClampedArray>; part?: { x: number; y: number; width: number; height: number }; far?: number }
/** Does it open, with these pages and these sizes, and do some of them look as they must? */
export async function isRight(made: Blob, must: Must[], off: AbortSignal, most?: number): Promise<boolean> {
  const pdf = await openPdf(made, off).catch(e => { if (off.aborted) throw e; return null; });
  if (!pdf) return false;
  try {
    if (pdf.pages.length !== must.length || pdf.pages.some((p, i) => Math.abs(p.width - must[i]!.width) > 1 || Math.abs(p.height - must[i]!.height) > 1)) return false;
    for (const i of some(must.length, most)) {
      const page = pdf.pages[i]!, one = must[i]!, drawn = await pdf.draw(i, LOOK / Math.max(page.width, page.height), 0, off);
      if (!isSame(await one.look(), small(drawn, 0, one.part), one.far)) return false;
    }
    return true;
  } finally { pdf.close(); }
}
