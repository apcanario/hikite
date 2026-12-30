// The work, beside the page: reads the book, and writes it as what a person chose. The text stays here between the two.
import readerAt from './reader/reader.js?url&no-inline';
import { everything, letters, missing, wordsOf } from '../../kit/doc.ts';
import { lookAt } from '../../kit/doc-picture.ts';
import { html, markdownFile, picturesIn, plain } from '../../kit/doc-write.ts';
import { PDF_MOST, weight } from '../../kit/html-read.ts';
import { devicePen, loadPdfEngine, normalFace } from '../../kit/pdf-engine.ts';
import { foreign, writePdf } from '../../kit/pdf-write.ts';
import { readBook, why, zipSource, type Book, type Facts, type From, type Why } from './book.ts';
import { epubOf, mobiSource, type Reader } from './mobi.ts';
import type { Goal } from './words.ts';

export type Ask = { do: 'read'; file: Blob } | { do: 'make'; to: Goal; name: string };
/** `checked`: the worker has opened the new file again itself. */
export type Answer = { used: string } | { facts: Facts } | { step: number } | { done: Blob; must: { letters: Map<string, number>; pictures: number }; checked?: boolean } | { bad: Why | 'unread' | 'off' | 'failed' | 'heavy' | 'wrong' };

const tell = (answer: Answer) => postMessage(answer);
/** An engine that did not come, for there is no network. */
class Off extends Error {}
const off = () => { throw new Off(); };
const pen = devicePen();
let now: { book: Book; file: Blob; reader: Reader } | null = null;

/** By the first bytes, never by the name. */
async function kindOf(file: Blob): Promise<From | Why> {
  if (!file.size) return 'empty';
  const start = String.fromCharCode(...new Uint8Array(await file.slice(0, 68).arrayBuffer()));
  if (start.startsWith('PK\x03\x04')) return 'epub';
  if (start.slice(60) === 'BOOKMOBI') return 'mobi';
  // the newest books of a Kindle shop, locked
  if (start.startsWith('\xeaDRMION\xee')) return 'drm';
  return start.slice(60) === 'TEXtREAd' ? 'unsupported' : 'other';
}
async function read(file: Blob): Promise<void> {
  now = null;
  if (file.size > 200 * 2 ** 20) return tell({ bad: 'large' });
  const kind = await kindOf(file).catch(() => 'unread' as const);
  if (kind !== 'epub' && kind !== 'mobi') return tell({ bad: kind });
  // the typeface of a PDF says which letters it lacks. With no network it can be missing: then a PDF is not made, and all else is
  const [face, reader] = await Promise.all([normalFace().catch(() => null), import(/* @vite-ignore */ new URL(readerAt, self.location.href).href).catch(off)]) as [Uint8Array<ArrayBuffer> | null, Reader];
  tell({ used: 'reader' });
  const source = kind === 'epub' ? await zipSource(file) : await mobiSource(file, reader);
  const book = await readBook(source, kind, reader, lookAt);
  book.facts.drawn = face ? foreign(book.doc, face) : [];
  book.facts.missing = book.facts.drawn.filter(c => !pen.has(c));
  book.facts.heavy = weight(book.doc) > PDF_MOST;
  now = { book, file, reader };
  tell({ facts: book.facts });
}
async function make(to: Goal, name: string): Promise<void> {
  const { book: { doc }, file, reader } = now!, must = { letters: letters(wordsOf(everything(doc))), pictures: picturesIn(doc) };
  tell({ step: 1 });
  let done: Blob;
  if (to === 'application/epub+zip') {
    done = await epubOf(file, reader);
    tell({ step: 2 });
    // opened again, as a reader of books opens it: all words and all pictures must be there
    const again = await readBook(await zipSource(done), 'epub', reader, lookAt);
    if (picturesIn(again.doc) < must.pictures || missing(must.letters, letters(wordsOf(everything(again.doc))))) return tell({ bad: 'wrong' });
    return tell({ done, must, checked: true });
  }
  if (to === 'application/pdf') {
    // said at once: the engine would take the memory of the tab, and the page with it
    if (weight(doc) > PDF_MOST) return tell({ bad: 'heavy' });
    const engine = await loadPdfEngine().catch(off);
    const { bytes, pictures } = await writePdf(doc, engine, pen);
    done = new Blob([bytes], { type: to }); must.pictures = pictures;
    tell({ used: 'pdfmake' });
  } else {
    done = to === 'text/html' ? await html(doc, name) : to === 'text/markdown' ? await markdownFile(doc, name) : new Blob([plain(doc)], { type: to });
    if (to === 'text/plain') must.pictures = 0;
  }
  tell({ step: 2 });
  tell({ done, must });
}
onmessage = ({ data }: MessageEvent<Ask>) => void (data.do === 'read' ? read(data.file) : make(data.to, data.name)).catch((e: unknown) => tell({ bad: why(e) ?? (e instanceof Off ? 'off' : 'failed') }));
