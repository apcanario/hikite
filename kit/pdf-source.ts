// A PDF as a file of the page kit/pages.ts: its pages, and why one does not go.
import { Refused, type Source } from './pages.ts';
import { named } from './pages-words.ts';
import { NoPdf, openPdf, type Pdf } from './pdf-read.ts';

export interface PdfSource extends Source { pdf: Pdf }
/** `change`: the tool copies pages, which a file with a guard does not allow. */
export async function readPdf(file: File, off: AbortSignal, change = false): Promise<PdfSource> {
  const is = named(new Uint8Array(await file.slice(0, 1024).arrayBuffer()));
  if (is !== 'PDF') throw new Refused(is, is ? `Inside, this file is ${is}. This tool reads PDF.` : 'This is no PDF. This tool reads PDF alone.');
  const pdf = await openPdf(file, off).catch(e => {
    if (!(e instanceof NoPdf)) throw e;
    throw new Refused('PDF', {
      locked: 'This PDF is locked with a password, and hikite cannot unlock it yet. Open it in the program that you read it with, save or print it as a new PDF with no password, and give that one.',
      broken: 'This PDF is broken, or a part of it is missing. Copy it again from where it came.',
      slow: 'This PDF does not open in a minute, so hikite stopped. Print it as a new PDF in the program that you read it with, and give that one.',
    }[e.why]);
  });
  if (change && pdf.has.guarded) { pdf.close(); throw new Refused('PDF', 'This PDF opens, but it is protected against changes, and hikite cannot take its pages. "PDF to pictures" can read it. Or ask the person who made it for a copy with no protection.'); }
  return { file: new File([file], file.name, { type: 'application/pdf' }), pages: pdf.pages, pdf, close: pdf.close, draw: (at, side, off) => pdf.draw(at, side / Math.max(pdf.pages[at]!.width, pdf.pages[at]!.height), 0, off) };
}
