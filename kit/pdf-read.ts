// Reading a PDF, by pdf.js: how many pages, how large, what a new file would lose, a picture of a page, and the check of a PDF that was made here.
// The engine comes with the first file and never with the page. It has no fonts of its own but two for signs: a font that is not in the file is that of the device.
import cmapsAt from './pdfjs/cmaps.zip?url';
import dingbatsAt from './pdfjs/FoxitDingbats.pfb?url&no-inline';
import symbolAt from './pdfjs/FoxitSymbol.pfb?url&no-inline';
import jbig2At from './pdfjs/jbig2.wasm?url&no-inline';
import openjpegAt from './pdfjs/openjpeg.wasm?url&no-inline';
import engineAt from './pdfjs/pdf.min.mjs?url&no-inline';
import workerAt from './pdfjs/pdf.worker.min.mjs?url&no-inline';
import type { LoadingTask, PDFDocumentProxy } from './pdfjs/pdf.min.mjs';
import type { Dots } from './pdf-same.ts';
import { unzip } from './zip.ts';

/** Why a PDF does not open. `locked`: it asks for a password. `slow`: no answer in the time that it has. */
export class NoPdf extends Error { why: 'locked' | 'broken' | 'slow'; constructor(why: NoPdf['why']) { super(why); this.why = why; } }
export interface Size { width: number; height: number }
export interface Pdf {
  /** Of each page, as one sees it: a page that is turned in the file is upright here. In points, 72 for an inch. */
  pages: Size[];
  /** What a new file made from these pages does not have. `guarded`: it opens with no password, and its writer does not want it changed. */
  has: { outline: boolean; form: boolean; signature: boolean; files: boolean; links: boolean; answers: boolean; tags: boolean; acts: boolean; guarded: boolean };
  /** The pages, from 0, that were drawn with a hole: a picture in them is broken. */
  holes: Set<number>;
  /** A picture of page `at`, from 0, with white under it. `turned`: a turn beside that of the file. `off` ends the work. `plain`: without what lies over the page, as fields and notes. */
  draw(at: number, scale: number, turned?: number, off?: AbortSignal, plain?: boolean): Promise<HTMLCanvasElement>;
  /** Is something drawn in each of these boxes that is no part of the page itself, as the words of a field? In points of the file. */
  isMarked(at: number, boxes: number[][], off?: AbortSignal): Promise<boolean>;
  /** The words that stand inside the pages, and how many pictures are painted there: for the check of a file that was made here. */
  holds(off?: AbortSignal): Promise<{ words: string; pictures: number }>;
  close(): void;
}

const there = (at: string) => new URL(at, document.baseURI).href;
const load = async (at: string): Promise<Uint8Array<ArrayBuffer>> => { const r = await fetch(at); if (!r.ok) throw new Error(`${at}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };
const OWN: Record<string, string> = { 'openjpeg.wasm': openjpegAt, 'jbig2.wasm': jbig2At, 'FoxitSymbol.pfb': symbolAt, 'FoxitDingbats.pfb': dingbatsAt };
let cmaps: Promise<Map<string, Uint8Array<ArrayBuffer>>> | undefined;
/** What pdf.js asks for beside its code, only when a file needs it. */
class Beside {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    // a copy: pdf.js gives the bytes away to its worker
    if (filename.endsWith('.bcmap')) { const one = (await (cmaps ??= load(cmapsAt).then(unzip))).get(filename); if (one) return one.slice(); }
    if (OWN[filename]) return load(OWN[filename]);
    throw new Error(`hikite has no ${filename}`);
  }
}
let engine: Promise<typeof import('./pdfjs/pdf.min.mjs')> | undefined;
const start = () => engine ??= (import(/* @vite-ignore */ there(engineAt)) as Promise<typeof import('./pdfjs/pdf.min.mjs')>).then(lib => { lib.GlobalWorkerOptions.workerSrc = there(workerAt); return lib; }).catch(e => { engine = undefined; throw e; });

const OPEN = 60_000;
/** Opens a PDF. Each one has a worker of its own: a file that never ends takes no other with it. */
export async function openPdf(file: Blob, off?: AbortSignal, time = OPEN): Promise<Pdf> {
  const lib = await start(), data = new Uint8Array(await file.arrayBuffer());
  off?.throwIfAborted();
  const loading: LoadingTask = lib.getDocument({ data, BinaryDataFactory: Beside, useWorkerFetch: false, cMapPacked: true, verbosity: 0 });
  const close = () => { void loading.destroy().catch(() => {}); };
  let clock = 0;
  const stopped = new Promise<never>((_, no) => { clock = window.setTimeout(() => no(new NoPdf('slow')), time); off?.addEventListener('abort', () => no(off.reason), { once: true }); });
  stopped.catch(() => {});
  try {
    return await Promise.race([stopped, facts(await Promise.race([stopped, loading.promise]), close)]);
  } catch (e) {
    close();
    if (off?.aborted || e instanceof NoPdf) throw e;
    throw new NoPdf((e as Error)?.name === 'PasswordException' ? 'locked' : 'broken');
  } finally { clearTimeout(clock); }
}
async function facts(doc: PDFDocumentProxy, close: () => void): Promise<Pdf> {
  const pages: Size[] = [], { info } = await doc.getMetadata(), kids = async (what: Promise<unknown>) => { const all = await what.catch(() => null); return !!all && (all instanceof Map ? all.size : Object.keys(all).length) > 0; };
  let links = false, answers = false;
  const holes = new Set<number>();
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n), { width, height } = page.getViewport({ scale: 1 });
    if (!(width > 0 && height > 0)) throw new NoPdf('broken');
    pages.push({ width, height });
    const notes = await page.getAnnotations().catch(() => []);
    links ||= notes.some(a => a.subtype === 'Link' && (a.dest || a.action)); answers ||= notes.some(a => a.inReplyTo);
  }
  if (!pages.length) throw new NoPdf('broken');
  const pdf: Pdf = {
    pages, close, holes,
    has: { outline: await kids(doc.getOutline()), files: await kids(doc.getAttachments()), form: !!info.IsAcroFormPresent || !!info.IsXFAPresent, signature: !!info.IsSignaturesPresent, links, answers, tags: !!(await doc.getMarkInfo().catch(() => null))?.Marked, acts: await doc.hasJSActions().catch(() => false), guarded: !!info.EncryptFilterName },
    async isMarked(at, boxes, off) {
      const scale = 2, view = (await doc.getPage(at + 1)).getViewport({ scale }), [plain, whole] = [await pdf.draw(at, scale, 0, off, true), await pdf.draw(at, scale, 0, off)];
      return boxes.every(box => {
        const [p, q, r, s, e, f] = view.transform as [number, number, number, number, number, number], [x1, y1, x2, y2] = box as [number, number, number, number];
        const [a, b, c, d] = [p * x1 + r * y1 + e, q * x1 + s * y1 + f, p * x2 + r * y2 + e, q * x2 + s * y2 + f], x = Math.max(0, Math.floor(Math.min(a, c))), y = Math.max(0, Math.floor(Math.min(b, d))), w = Math.ceil(Math.abs(c - a)), h = Math.ceil(Math.abs(d - b));
        if (!w || !h) return true;
        const [one, two] = [plain, whole].map(p => p.getContext('2d')!.getImageData(x, y, w, h).data) as [Uint8ClampedArray, Uint8ClampedArray];
        return one.some((v, i) => Math.abs(v - two[i]!) > 60);
      });
    },
    async holds(off) {
      let words = '', pictures = 0;
      for (let n = 1; n <= doc.numPages; n++) {
        off?.throwIfAborted();
        const page = await doc.getPage(n), [left, low, right, high] = page.view as [number, number, number, number];
        for (const i of (await page.getTextContent()).items) if ('str' in i) { const [, , , , x, y] = i.transform as [number, number, number, number, number, number]; if (x >= left - 1 && x <= right + 1 && y >= low - 1 && y <= high + 1) words += i.str; }
        const { fnArray, argsArray } = await page.getOperatorList();
        // 85, 86: one picture. 88: the same one at some places, two numbers for each
        for (const [k, f] of fnArray.entries()) pictures += f === 85 || f === 86 ? 1 : f === 88 ? (argsArray[k]![3] as ArrayLike<number>).length / 2 : 0;
        page.cleanup();
      }
      return { words, pictures };
    },
    async draw(at, scale, turned = 0, off, plain = false) {
      off?.throwIfAborted();
      const page = await doc.getPage(at + 1), viewport = page.getViewport({ scale, rotation: page.rotate + turned }), canvas = document.createElement('canvas');
      canvas.width = dotsOf(viewport.width, 1); canvas.height = dotsOf(viewport.height, 1);
      const task = page.render({ canvas, viewport, background: '#fff', annotationMode: plain ? 0 : 1 }), stop = () => task.cancel();
      off?.addEventListener('abort', stop, { once: true });
      try { await task.promise; if ([...page.objs, ...page.commonObjs].some(([id, data]) => /img_/.test(id) && !data)) holes.add(at); } finally { off?.removeEventListener('abort', stop); page.cleanup(); }
      return canvas;
    },
  };
  return pdf;
}

/** How large two pages are drawn that are compared: 480 dots on the longer side, and more for a strip, which would have no height then. */
export const lookOf = ({ width, height }: Size): number => { const long = Math.max(width, height), short = Math.min(width, height); return Math.max(480 / long, Math.min(64 / short, 4000 / long)); };
/** The dots of a side: as many as draw() gives. */
export const dotsOf = (side: number, scale: number) => Math.max(1, Math.round(side * scale));
/** The dots of a picture, for isSame(). One with more dots than a page to compare is made smaller first. */
export function small(picture: HTMLCanvasElement | ImageBitmap): Dots {
  const { width, height } = picture, s = Math.min(1, lookOf(picture)), canvas = document.createElement('canvas');
  canvas.width = dotsOf(width, s); canvas.height = dotsOf(height, s);
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.imageSmoothingQuality = 'medium';
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return pen.getImageData(0, 0, canvas.width, canvas.height);
}
/** Which of `many` pages are looked at in a check: the first, the last, and others between them, `most` in all. */
export const some = (many: number, most = 12): number[] => many <= most ? Array.from({ length: many }, (_, i) => i) : [...new Set(Array.from({ length: most }, (_, i) => Math.round(i * (many - 1) / (most - 1))))];
