// pdfmake and its typefaces, and the pen that draws words with the letters of the device. For a worker: they come with the first use, never with the page.
import boldAt from './pdfmake/LiberationSans-Bold.ttf?url&no-inline';
import bothAt from './pdfmake/LiberationSans-BoldItalic.ttf?url&no-inline';
import italicAt from './pdfmake/LiberationSans-Italic.ttf?url&no-inline';
import normalAt from './pdfmake/LiberationSans-Regular.ttf?url&no-inline';
import engineAt from './pdfmake/pdfmake.min.js?url&no-inline';
import { base64, type Engine, type Pen } from './pdf-write.ts';

const bytes = async (at: string) => { const r = await fetch(new URL(at, self.location.href)); if (!r.ok) throw new Error(`${at}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };
/** The typeface alone: it says which letters it has. */
export const normalFace = () => bytes(normalAt);
/** The engine as a module. By itself it lays each of its names on the worker, and one of them, `fonts`, is taken there: the browser stops it. */
async function engine(): Promise<unknown> {
  const all = globalThis as any, module = { exports: {} as any };
  Object.assign(all, { module, exports: module.exports });
  try { await import(/* @vite-ignore */ new URL(engineAt, self.location.href).href); } finally { delete all.module; delete all.exports; }
  return module.exports.default ?? module.exports;
}
let loaded: Promise<unknown> | undefined;
export async function loadPdfEngine(): Promise<Engine> {
  const [pdfmake, normal, bold, italics, bolditalics] = await Promise.all([loaded ??= engine().catch(e => { loaded = undefined; throw e; }), ...[normalAt, boldAt, italicAt, bothAt].map(bytes)]) as [unknown, Uint8Array, Uint8Array, Uint8Array, Uint8Array];
  return { pdfmake, faces: { normal, bold, italics, bolditalics } };
}

/** Dots for a point: print needs about 300 for an inch. */
const DOTS = 4;
export function devicePen(): Pen {
  const pen = new OffscreenCanvas(64, 64).getContext('2d', { willReadFrequently: true })!, wides = new Map<string, number>(), known = new Map<string, boolean>();
  const font = (look: { bold?: boolean; italic?: boolean }, size: number) => `${look.italic ? 'italic ' : ''}${look.bold ? 'bold ' : ''}${size}px "Liberation Sans", Arial, sans-serif`;
  const shot = (letter: string) => { pen.clearRect(0, 0, 64, 64); pen.font = font({}, 40); pen.textBaseline = 'alphabetic'; pen.fillText(letter, 8, 46); return pen.getImageData(0, 0, 64, 64).data.filter((_, i) => i % 4 === 3).join(); };
  /** What the device draws for a letter that it does not have: letters that are given to nobody. */
  let none: Set<string> | undefined;
  return {
    wide(text, look) {
      const key = `${look.bold ? 'b' : ''}${look.italic ? 'i' : ''} ${text}`;
      if (!wides.has(key)) { pen.font = font(look, 100); wides.set(key, pen.measureText(text).width * 10); }
      return wides.get(key)!;
    },
    has(letter) {
      none ??= new Set(['\u0378', '\u0379', '\u{e0080}', ' '].map(shot));
      if (!known.has(letter)) known.set(letter, /^\p{M}$/u.test(letter) || !none.has(shot(letter)));
      return known.get(letter)!;
    },
    async draw(text, { bold, italic, colour, size, width, height, up, back }) {
      const canvas = new OffscreenCanvas(Math.max(1, Math.ceil(width * DOTS)), Math.max(1, Math.ceil(height * DOTS))), on = canvas.getContext('2d')!;
      on.font = font({ bold, italic }, size * DOTS); on.direction = back ? 'rtl' : 'ltr'; on.textAlign = 'left'; on.textBaseline = 'alphabetic';
      on.fillStyle = colour === 'black' ? '#000' : colour;
      const is = on.measureText(text).width;
      on.setTransform(is > 0 ? canvas.width / is : 1, 0, 0, 1, 0, 0);
      on.fillText(text, 0, up * DOTS);
      return `data:image/png;base64,${base64(new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer()))}`;
    },
  };
}
