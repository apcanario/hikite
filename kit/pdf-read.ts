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
  /** A picture of page `at`, from 0, with white under it. `turned`: a turn beside that of the file. `off` ends the work. */
  draw(at: number, scale: number, turned?: number, off?: AbortSignal): Promise<HTMLCanvasElement>;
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
  return {
    pages, close, holes,
    has: { outline: await kids(doc.getOutline()), files: await kids(doc.getAttachments()), form: !!info.IsAcroFormPresent || !!info.IsXFAPresent, signature: !!info.IsSignaturesPresent, links, answers, tags: !!(await doc.getMarkInfo().catch(() => null))?.Marked, acts: await doc.hasJSActions().catch(() => false), guarded: !!info.EncryptFilterName },
    async draw(at, scale, turned = 0, off) {
      off?.throwIfAborted();
      const page = await doc.getPage(at + 1), viewport = page.getViewport({ scale, rotation: page.rotate + turned }), canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width)); canvas.height = Math.max(1, Math.round(viewport.height));
      const task = page.render({ canvas, viewport, background: '#fff' }), stop = () => task.cancel();
      off?.addEventListener('abort', stop, { once: true });
      try { await task.promise; if ([...page.objs, ...page.commonObjs].some(([id, data]) => /img_/.test(id) && !data)) holes.add(at); } finally { off?.removeEventListener('abort', stop); page.cleanup(); }
      return canvas;
    },
  };
}

/** How large the two pictures are that are compared, on the longer side, and the cells that each is cut into. */
export const LOOK = 480;
const CELLS = 64;
/** A picture in 64 by 64 cells, on white, turned by quarters. `part`: the part of it that counts, from 0 to 1. */
export function small(picture: CanvasImageSource & { width: number; height: number }, turned = 0, part = { x: 0, y: 0, width: 1, height: 1 }): Uint8ClampedArray {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = CELLS;
  const pen = canvas.getContext('2d', { willReadFrequently: true })!, half = CELLS / 2;
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, CELLS, CELLS);
  pen.imageSmoothingQuality = 'medium';
  pen.translate(half, half); pen.rotate(turned * Math.PI / 180); pen.translate(-half, -half);
  pen.drawImage(picture, part.x * picture.width, part.y * picture.height, part.width * picture.width, part.height * picture.height, 0, 0, CELLS, CELLS);
  return pen.getImageData(0, 0, CELLS, CELLS).data;
}
/** Which of `many` pages are looked at in a check: the first, the last, and others between them, `most` in all. */
export const some = (many: number, most = 12): number[] => many <= most ? Array.from({ length: many }, (_, i) => i) : [...new Set(Array.from({ length: most }, (_, i) => Math.round(i * (many - 1) / (most - 1))))];
