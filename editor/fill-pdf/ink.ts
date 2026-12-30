// The picture of a signature, there with the press. picture() of lib/signature.js draws the same, but asks for it with toBlob, and Chromium writes that only when the page rests:
// on a busy page the answer took 1 s or almost 7 s, and a press on the page in that time was lost (HK-62). Here the browser writes it at once. When armory does so too, this file goes.
import { signatureOf } from '../../lib/signature.js';

/** A PNG cut to its ink, black, with nothing behind it, and its sides in px. */
export interface Ink { bytes: Uint8Array<ArrayBuffer>; wide: number; high: number }
const BY = 2, AIR = 12; // px for one unit of the paper, and what is free round the ink: as in lib/signature.js

const typeOf = (el: Element) => { const s = getComputedStyle(el.querySelector('[data-el="words"]')!); return `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; };
/** The letters of a typed name are on their way: a promise to wait for. Else null, and inkOf() can draw now. */
export function letters(el: Element): Promise<unknown> | null {
  const { is, words } = signatureOf(el);
  return is === 'typed' && !document.fonts.check(typeOf(el), words) ? document.fonts.load(typeOf(el), words).catch(() => null) : null; // with none it is the next face of the list
}
/** null: there is no signature, or the browser gives no picture. */
export function inkOf(el: Element): Ink | null {
  const { is, words, path } = signatureOf(el), canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  if (is === 'empty' || !g) return null;
  const line = parseFloat(getComputedStyle(el.querySelector('[data-el="line"]')!).strokeWidth) || 4, font = typeOf(el);
  let box: [number, number, number, number];
  if (is === 'typed') {
    g.font = font;
    const m = g.measureText(words);
    box = [-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent, m.actualBoundingBoxRight, m.actualBoundingBoxDescent];
  } else {
    const n = path.match(/-?[\d.]+/g)!.map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2);
    box = [Math.min(...x) - line / 2, Math.min(...y) - line / 2, Math.max(...x) + line / 2, Math.max(...y) + line / 2];
  }
  canvas.width = Math.ceil((box[2] - box[0] + 2 * AIR) * BY); canvas.height = Math.ceil((box[3] - box[1] + 2 * AIR) * BY);
  g.scale(BY, BY); g.translate(AIR - box[0], AIR - box[1]);
  Object.assign(g, { lineWidth: line, lineCap: 'round', lineJoin: 'round' }); // the ink of a new canvas is black
  if (is === 'typed') { g.font = font; g.fillText(words, 0, 0); } else g.stroke(new Path2D(path));
  const [head, code] = canvas.toDataURL('image/png').split(',');
  return head === 'data:image/png;base64' && code ? { bytes: Uint8Array.from(atob(code), c => c.charCodeAt(0)), wide: canvas.width, high: canvas.height } : null;
}
