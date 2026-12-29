// What a PDF is to this tool, by pdf.js: its pages, its fields, a picture of a page, and the check of the new file. pdf.js comes with the first file.
import engineAt from '../../kit/pdfjs/pdf.min.mjs?url';
import workerAt from '../../kit/pdfjs/pdf.worker.min.mjs?url';
import dingbatsAt from '../../kit/pdfjs/FoxitDingbats.pfb?url';
import symbolAt from '../../kit/pdfjs/FoxitSymbol.pfb?url';
import jbig2At from '../../kit/pdfjs/jbig2.wasm?url';
import openjpegAt from '../../kit/pdfjs/openjpeg.wasm?url';
import type { Annotation, LoadingTask, PDFDocumentProxy, PDFPage, PDFWorker, RenderTask } from '../../kit/pdfjs/pdf.min.mjs';

/** A field, or one place of it: a name that stands two times is filled in two times. */
export interface Field {
  /** Its number in the file. */
  id: string; name: string; label: string; page: number;
  kind: 'text' | 'tick' | 'choice';
  /** As one sees it on the page, in points from the left upper corner. */
  x: number; y: number; wide: number; high: number;
  /** Degrees that its words are turned against the page that one sees, and against the page of the file. */
  turn: number; own: number;
  locked: boolean; needed: boolean;
  many: boolean; cells: number; most: number; secret: boolean; align: number; size: number; colour: number[];
  /** Of a tick: what the field is when this one is on. */
  on: string; radio: boolean;
  /** Of a choice, and of a text that has a list to choose from too. */
  options: { value: string; words: string }[]; several: boolean;
}
export type Value = string | string[];
export interface Sheet { wide: number; high: number; view: number[] }
export interface Open {
  pages: number;
  sheet(page: number): Promise<Sheet>;
  /** Draws the page, `scale` times its size. The one before is given up. false: another one came first. After fields(true) those that one can fill in are drawn empty: the page of the tool writes in them. */
  draw(page: number, canvas: HTMLCanvasElement, scale: number): Promise<boolean>;
  /** All fields that one can fill in, and those that one can only read, in the order of the file. `empties`: from now on draw() leaves them empty. */
  fields(empties?: boolean): Promise<{ fields: Field[]; values: Map<string, Value>; sums: boolean; signs: number }>;
  /** It has a form of the second kind (XFA) and none that hikite can read. */
  onlyXfa(): Promise<boolean>;
  /** The words of a page with no space between them, each letter in its plainest form (plain()). */
  words(page: number): Promise<string>;
  /** Is this picture seen on the page, at this place? Black ink on nothing: where it has ink, the page is dark. */
  shows(page: number, at: { x: number; y: number; wide: number; high: number }, picture: Uint8Array): Promise<boolean>;
  close(): void;
}
/** Why it does not open. */
export class Closed extends Error { why: 'password' | 'broken'; constructor(why: Closed['why']) { super(why); this.why = why; } }

const there = (at: string) => new URL(at, document.baseURI).href;
const FILES: Record<string, string> = { 'FoxitDingbats.pfb': dingbatsAt, 'FoxitSymbol.pfb': symbolAt, 'jbig2.wasm': jbig2At, 'openjpeg.wasm': openjpegAt };
/** The few files that pdf.js asks for, under the names of the build. */
class Files { async fetch({ filename }: { filename: string }): Promise<Uint8Array> { const at = FILES[filename], r = at ? await fetch(there(at)) : null; if (!r?.ok) throw new Error(`not here: ${filename}`); return new Uint8Array(await r.arrayBuffer()); } }

type Engine = typeof import('../../kit/pdfjs/pdf.min.mjs');
let engine: Promise<Engine> | null = null;
const load = () => engine ??= (import(/* @vite-ignore */ there(engineAt)) as Promise<Engine>).catch(e => { engine = null; throw e; });

const MOST = 12_000_000; // dots of one picture: more has no room on a phone

/** Opens the bytes. They are its own: give a copy. */
export async function open(data: ArrayBuffer): Promise<Open> {
  const lib = await load(), port = new Worker(there(workerAt), { type: 'module' });
  let task: LoadingTask | null = null, worker: PDFWorker | null = null, over = false;
  const close = () => { over = true; void task?.destroy().catch(() => {}); worker?.destroy(); port.terminate(); };
  let doc: PDFDocumentProxy;
  try {
    worker = new lib.PDFWorker({ port, verbosity: 0 });
    task = lib.getDocument({ data, worker, BinaryDataFactory: Files, useWorkerFetch: false, useSystemFonts: true, isEvalSupported: false, enableXfa: false, verbosity: 0, maxImageSize: 100_000_000, standardFontDataUrl: './', wasmUrl: './' });
    const failed = new Promise<never>((_, no) => { port.addEventListener('error', () => no(new Error('worker'))); });
    doc = await Promise.race([task.promise, failed]);
    await doc.getPage(1);
  } catch (e) { close(); throw new Closed((e as Error).name === 'PasswordException' ? 'password' : 'broken'); }

  const pages = new Map<number, Promise<PDFPage>>();
  const pageOf = (at: number) => { if (!pages.has(at)) { if (pages.size > 40) pages.clear(); pages.set(at, doc.getPage(at + 1)); } return pages.get(at)!; };
  let drawing: RenderTask | null = null, turn = 0;
  const mine: Open = {
    pages: doc.numPages, close,
    async sheet(at) { const v = (await pageOf(at)).getViewport({ scale: 1 }); return { wide: v.width, high: v.height, view: v.transform }; },
    async draw(at, canvas, scale) {
      const mine = ++turn, page = await pageOf(at), one = page.getViewport({ scale: 1 });
      if (mine !== turn || over) return false;
      const viewport = page.getViewport({ scale: Math.min(scale, Math.sqrt(MOST / (one.width * one.height))) }), sheet = document.createElement('canvas');
      drawing?.cancel();
      sheet.width = Math.max(1, Math.round(viewport.width)); sheet.height = Math.max(1, Math.round(viewport.height));
      const now = drawing = page.render({ canvas: sheet, viewport, annotationMode: lib.AnnotationMode.ENABLE_STORAGE });
      try { await now.promise; } catch (e) { if (mine !== turn || over) return false; throw e; }
      if (mine !== turn || over) return false;
      // drawn beside, and put there whole: nobody sees a page that is half done
      canvas.width = sheet.width; canvas.height = sheet.height;
      canvas.getContext('2d')?.drawImage(sheet, 0, 0);
      sheet.width = sheet.height = 0;
      return true;
    },
    async fields(empties = false) {
      const { info } = await doc.getMetadata(), all: Field[] = [], values = new Map<string, Value>();
      let signs = 0;
      if (!info.IsAcroFormPresent && !info.IsSignaturesPresent) return { fields: all, values, sums: false, signs };
      for (let from = 0; from < doc.numPages; from += 16) {
        const some = await Promise.all(Array.from({ length: Math.min(16, doc.numPages - from) }, async (_, i) => { const page = await doc.getPage(from + i + 1); return { page, notes: await page.getAnnotations({ intent: 'display' }) }; }));
        for (const [i, { page, notes }] of some.entries()) {
          const v = page.getViewport({ scale: 1 });
          for (const note of notes) {
            if (note.subtype === 'Widget' && note.fieldType === 'Sig' && !note.hidden) signs++;
            const field = fieldOf(note, from + i, seenAt(note.rect, v.transform), page.rotate, all.length + 1);
            if (!field) continue;
            all.push(field);
            if (empties && !field.locked) doc.annotationStorage.setValue(field.id, { value: field.kind === 'tick' ? false : '' });
            // boxes that share a name: only the one that is on says so
            if (!values.has(field.name) || field.kind === 'tick' && !values.get(field.name)) values.set(field.name, valueOf(note, field));
          }
        }
        if (over) break;
      }
      return { fields: all, values, sums: await doc.hasJSActions().catch(() => false), signs };
    },
    async onlyXfa() { const { info } = await doc.getMetadata(); return !!info.IsXFAPresent && !info.IsAcroFormPresent; },
    async words(at) { return (await pageOf(at)).getTextContent().then(t => t.items.map(i => 'str' in i ? i.str : '').join('').replace(/\s/g, '')).then(plain); },
    async shows(at, { x, y, wide, high }, picture) {
      // only the piece under it is drawn, so large that a thin line has some dots, also of a small signature on a large page
      const by = Math.max(2, 400 / wide), w = Math.max(1, Math.round(wide * by)), h = Math.max(1, Math.round(high * by)), page = await pageOf(at), ink = await createImageBitmap(new Blob([picture as Uint8Array<ArrayBuffer>], { type: 'image/png' }));
      const paper = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; return { c, g }; };
      /** The light of each dot, 0 to 255. */
      const light = (g: CanvasRenderingContext2D) => { const { data } = g.getImageData(0, 0, w, h); return Uint8Array.from({ length: w * h }, (_, i) => (data[i * 4]! + data[i * 4 + 1]! + data[i * 4 + 2]!) / 3); };
      const made = paper(), own = paper();
      await page.render({ canvas: made.c, viewport: page.getViewport({ scale: by, offsetX: -x * by, offsetY: -y * by }), annotationMode: lib.AnnotationMode.ENABLE_STORAGE }).promise;
      own.g.drawImage(ink, 0, 0, w, h); ink.close();
      const wanted = light(own.g), is = light(made.g);
      let dark = 0, seen = 0;
      // the thin edge of a line can fall between two dots, so its neighbours count too
      wanted.forEach((v, i) => { if (v > 110) return; dark++; for (const o of [0, -1, 1, -w, w]) if ((is[i + o] ?? 255) < 170) { seen++; break; } });
      return dark > 0 && seen / dark > .9;
    },
  };
  return mine;
}

/** A reader gives some letters back in another form: a micro sign as the Greek letter, "ﬁ" as two. */
export const plain = (text: string) => text.normalize('NFKC').replace(/\s/g, '');

/** A rectangle of the file as one sees it on the page. */
const seenAt = ([a = 0, b = 0, c = 0, d = 0]: number[], [m = 1, n = 0, o = 0, p = 1, q = 0, r = 0]: number[]) => [m * a + o * b + q, n * a + p * b + r, m * c + o * d + q, n * c + p * d + r];

function valueOf(note: Annotation, field: Field): Value {
  const is = note.fieldValue;
  if (field.kind === 'choice') return (Array.isArray(is) ? is : typeof is === 'string' ? [is] : []).filter((v): v is string => typeof v === 'string' && v !== '');
  if (field.kind === 'tick') return typeof is === 'string' && is !== 'Off' ? is : '';
  if (field.options.length) { const [one] = Array.isArray(is) ? is : [is]; return typeof one === 'string' ? field.options.find(o => o.value === one)?.words ?? one : ''; }
  return typeof is === 'string' ? is.replace(/\r\n?/g, '\n') : Array.isArray(is) ? is.join('\n') : '';
}
function fieldOf(note: Annotation, page: number, [a = 0, b = 0, c = 0, d = 0]: number[], rotate: number, count: number): Field | null {
  const { fieldType: type } = note;
  // one with no number in the file cannot be written; a button that only does something is no field
  if (note.subtype !== 'Widget' || note.hidden || !/^\d+R\d*$/.test(note.id) || !['Tx', 'Btn', 'Ch'].includes(type ?? '') || note.pushButton || type === 'Btn' && !note.checkBox && !note.radioButton) return null;
  const x = Math.min(a, c), y = Math.min(b, d), wide = Math.abs(a - c), high = Math.abs(b - d);
  if (wide < 1 || high < 1) return null;
  const typed = type === 'Ch' && !!note.combo && !!((note.fieldFlags ?? 0) & 1 << 18); // a list where one can also type
  const own = ((note.rotation ?? 0) % 360 + 360) % 360, look = note.defaultAppearanceData, ink = look?.fontColor ? [...look.fontColor].slice(0, 3).map(v => v / 255) : [0, 0, 0];
  return {
    id: note.id, name: note.fieldName || note.id, label: labelOf(note, count), page, kind: type === 'Tx' || typed ? 'text' : type === 'Ch' ? 'choice' : 'tick', x, y, wide, high, turn: ((rotate - own) % 360 + 360) % 360, own,
    locked: !!note.readOnly, needed: !!note.required, many: !!note.multiLine, cells: note.comb && note.maxLen ? note.maxLen : 0, most: note.maxLen ?? 0, secret: !!note.password, align: note.textAlignment ?? 0, size: look?.fontSize ?? 0, colour: ink,
    on: note.radioButton ? note.buttonValue || 'Yes' : note.exportValue || 'Yes', radio: !!note.radioButton,
    options: (note.options ?? []).map(o => ({ value: o.exportValue ?? o.displayValue ?? '', words: o.displayValue ?? o.exportValue ?? '' })), several: !!note.multiSelect,
  };
}
/** What the form calls it. The names inside a file are often for machines ("f1_01[0]"): then it is only counted. */
export function labelOf(note: Pick<Annotation, 'alternativeText' | 'fieldName'>, count: number): string {
  const said = note.alternativeText?.replace(/\s+/g, ' ').trim();
  if (said) return said;
  const last = (note.fieldName ?? '').split('.').pop()!.replace(/\[\d+\]|#/g, '').replace(/([\p{Ll}])(\p{Lu})/gu, '$1 $2').replace(/[_\s]+/g, ' ').trim();
  return /\p{L}{3}/u.test(last) && !/^(text|text ?field|field|untitled|check ?box|radio ?button|button|group|undefined|campo|feld|topmost.*)[\s\d]*$/i.test(last) ? last : `Field ${count}`;
}
