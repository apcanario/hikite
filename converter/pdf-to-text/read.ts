// The pieces of text of a PDF, by pdf.js (kit/pdfjs/), in its own worker. kit/pdf-read.ts gives pages and pictures and no text, so the file is opened here once more.
// Nothing in the file is run, and no address in it is asked. The maps of Adobe come for letters of East Asia that are not in the file.
import cmapsAt from '../../kit/pdfjs/cmaps.zip?url';
import engineAt from '../../kit/pdfjs/pdf.min.mjs?url&no-inline';
import workerAt from '../../kit/pdfjs/pdf.worker.min.mjs?url&no-inline';
import { unzip } from '../../kit/zip.ts';
import { placed, type Item, type Piece } from './text.ts';

/** As many signs as a very thick book has: more than this is not taken. A sign in a piece of its own counts too, so a file cannot grow without end. */
export const MOST_SIGNS = 2_000_000, MOST_PIECES = 500_000;
const TIME = 60_000;
export class TooMuch extends Error {}
export class TooSlow extends Error {}

const there = (at: string) => new URL(at, document.baseURI).href;
let cmaps: Promise<Map<string, Uint8Array<ArrayBuffer>>> | undefined;
class Beside {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    const one = filename.endsWith('.bcmap') ? (await (cmaps ??= fetch(there(cmapsAt)).then(async r => { if (!r.ok) throw new Error('no maps'); return unzip(new Uint8Array(await r.arrayBuffer())); }))).get(filename) : undefined;
    if (one) return one.slice();
    throw new Error(`hikite has no ${filename}`);
  }
}
interface Glyph { unicode: string; originalCharCode: number }
interface Page {
  getViewport(o: { scale: number }): { transform: number[] }; streamTextContent(): ReadableStream<{ items: Piece[] }>; cleanup(): void;
  getAnnotations(): Promise<{ subtype: string; contentsObj?: { str: string } }[]>; getOperatorList(): Promise<{ fnArray: number[]; argsArray: unknown[][] }>;
  commonObjs: { get(id: string): { composite?: boolean } };
}
/** The numbers of pdf.js for: keep the state, take it back, choose a font, write letters. */
const SAVE = 10, RESTORE = 11, FONT = 37, SHOW = 44;

/** A font of two bytes whose every letter is the number of its drawing: it has no table of Unicode, or one that may be wrong. */
async function judge(page: Page, fonts: Set<string>, judged: Set<string>, doubted: Set<string>): Promise<void> {
  const { fnArray, argsArray } = await page.getOperatorList(), seen = new Map<string, boolean>(), before: string[] = [];
  let font = '';
  for (const [i, fn] of fnArray.entries()) {
    if (fn === SAVE) before.push(font);
    else if (fn === RESTORE) font = before.pop() ?? font;
    else if (fn === FONT) font = argsArray[i]![0] as string;
    else if (fn === SHOW && fonts.has(font)) for (const g of argsArray[i]![0] as (Glyph | number)[]) if (typeof g !== 'number' && g.unicode !== ' ') seen.set(font, (seen.get(font) ?? true) && g.unicode === String.fromCharCode(g.originalCharCode));
  }
  for (const [id, same] of seen) { judged.add(id); if (same && page.commonObjs.get(id).composite) doubted.add(id); }
}
/** `items`: of each page. `notes`: the pages with words in a note that lies over them. `doubted`: fonts that may give wrong letters. */
export interface Read { items: Item[][]; notes: boolean[]; doubted: Set<string> }

export async function textOf(file: Blob, off: AbortSignal): Promise<Read> {
  const lib = await import(/* @vite-ignore */ there(engineAt)) as typeof import('../../kit/pdfjs/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = there(workerAt);
  const data = new Uint8Array(await file.arrayBuffer());
  off.throwIfAborted();
  // fontExtraProperties: pdf.js says of a font whether it has two bytes for a sign
  const options = { data, BinaryDataFactory: Beside, useWorkerFetch: false, cMapPacked: true, fontExtraProperties: true, verbosity: 0 }, loading = lib.getDocument(options);
  let clock = 0;
  const stopped = new Promise<never>((_, no) => { clock = window.setTimeout(() => no(new TooSlow()), TIME); off.addEventListener('abort', () => no(off.reason), { once: true }); });
  stopped.catch(() => {});
  const all = async (): Promise<Read> => {
    const doc = await loading.promise, pages: Item[][] = [], notes: boolean[] = [], judged = new Set<string>(), doubted = new Set<string>();
    let signs = 0, pieces = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n) as unknown as Page, { transform } = page.getViewport({ scale: 1 }), reader = page.streamTextContent().getReader(), items: Item[] = [];
      // piece by piece, so that a page that says more than any page has ends here and not when the memory is full
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        for (const piece of part.value.items) {
          if (piece.str === undefined) continue;
          signs += piece.str.length; pieces++;
          if (signs > MOST_SIGNS || pieces > MOST_PIECES) throw new TooMuch();
          items.push(placed(piece, transform));
        }
      }
      // a font is looked at one time, on the first page that writes with it
      const fonts = new Set(items.filter(i => i.s.trim() && !judged.has(i.f)).map(i => i.f));
      if (fonts.size) await judge(page, fonts, judged, doubted);
      notes.push((await page.getAnnotations().catch(() => [])).some(a => a.subtype === 'FreeText' && !!a.contentsObj?.str.trim()));
      page.cleanup();
      pages.push(items);
    }
    return { items: pages, notes, doubted };
  };
  try { return await Promise.race([stopped, all()]); }
  finally { clearTimeout(clock); void loading.destroy().catch(() => {}); }
}
