// The new file is opened again before a person hears "done": by a reader that did not write it. All words must be there, and all pictures.
import { letters, missing } from './doc.ts';
import { openPdf } from './pdf-read.ts';
import { unzip } from './zip.ts';
import { markdownHolds, type Holds } from './doc-write.ts';

/** What the tools for documents can write. A tool offers all of these or some. */
export type Written = 'application/pdf' | 'text/html' | 'text/markdown' | 'text/plain' | 'application/epub+zip';
/** What the new file must hold. */
export interface Must { letters: Map<string, number>; pictures: number }

/** What a page of HTML shows, and only when nothing in it can start or load. */
function pageHolds(text: string, type: 'text/html' | 'application/xhtml+xml', src: (at: string) => boolean): Holds | null {
  const page = new DOMParser().parseFromString(text, type);
  if (page.querySelector('parsererror, script, iframe, object, embed, form, svg, base')) return null;
  for (const e of page.querySelectorAll('*')) for (const { name, value } of e.attributes) if (/^on/i.test(name) || /^(href|action|formaction|xlink:href)$/i.test(name) && !/^\s*(https?:\/\/|mailto:|tel:|#|style\.css$|text\.xhtml)/i.test(value)) return null;
  const pictures = [...page.images];
  return pictures.every(i => src(i.getAttribute('src') ?? '')) ? { words: page.body.textContent ?? '', pictures: pictures.length } : null;
}
async function holds(made: Blob, to: Written, off: AbortSignal): Promise<(Holds & { pages?: number }) | null> {
  if (to === 'text/plain') return { words: await made.text(), pictures: 0 };
  if (to === 'text/markdown') return markdownHolds(made);
  if (to === 'text/html') return pageHolds(await made.text(), to, at => /^data:image\/(png|jpeg);base64,./.test(at));
  if (to === 'application/epub+zip') {
    const all = unzip(new Uint8Array(await made.arrayBuffer())), text = (name: string) => new TextDecoder().decode(all.get(name));
    if (text('mimetype') !== to || [...all.keys()][0] !== 'mimetype' || !pageHolds(text('book/nav.xhtml'), 'application/xhtml+xml', () => false)) return null;
    return pageHolds(text('book/text.xhtml'), 'application/xhtml+xml', at => !!all.get(`book/${at}`)?.length);
  }
  const pdf = await openPdf(made, off);
  try { return { ...await pdf.holds(off), pages: pdf.pages.length }; } finally { pdf.close(); }
}
/** null: it is not right. `pages`: of a PDF. */
export async function check(made: Blob, to: Written, must: Must, off: AbortSignal): Promise<{ pages?: number } | null> {
  const is = await holds(made, to, off).catch(e => { if (off.aborted) throw e; return null; });
  return is && is.pictures >= must.pictures && !missing(must.letters, letters(is.words)) ? { pages: is.pages } : null;
}
