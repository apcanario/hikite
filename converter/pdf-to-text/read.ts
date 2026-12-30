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
interface Page { getViewport(o: { scale: number }): { transform: number[] }; streamTextContent(): ReadableStream<{ items: Piece[] }>; cleanup(): void }

export async function textOf(file: Blob, off: AbortSignal): Promise<Item[][]> {
  const lib = await import(/* @vite-ignore */ there(engineAt)) as typeof import('../../kit/pdfjs/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = there(workerAt);
  const data = new Uint8Array(await file.arrayBuffer());
  off.throwIfAborted();
  const loading = lib.getDocument({ data, BinaryDataFactory: Beside, useWorkerFetch: false, cMapPacked: true, verbosity: 0 });
  let clock = 0;
  const stopped = new Promise<never>((_, no) => { clock = window.setTimeout(() => no(new TooSlow()), TIME); off.addEventListener('abort', () => no(off.reason), { once: true }); });
  stopped.catch(() => {});
  const all = async (): Promise<Item[][]> => {
    const doc = await loading.promise, pages: Item[][] = [];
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
      page.cleanup();
      pages.push(items);
    }
    return pages;
  };
  try { return await Promise.race([stopped, all()]); }
  finally { clearTimeout(clock); void loading.destroy().catch(() => {}); }
}
