// The drawing as dots. The clean SVG is given to the browser as a picture, at the size of the new file, so its lines are sharp at each size.
// A picture runs no script and fetches nothing, and it never stands in the page as markup.
import { Refused, type Box, type Size } from './file.ts';
import type { Drawing } from './clean.ts';

/** The drawing as a file that shows `box` in `width` by `height` dots. */
export function svgOf(root: SVGSVGElement, width: number, height: number, box: Box): Blob {
  root.setAttribute('width', String(width)); root.setAttribute('height', String(height)); root.setAttribute('viewBox', box.join(' '));
  return new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' });
}
export async function render(root: SVGSVGElement, width: number, height: number, box: Box, ground = ''): Promise<HTMLCanvasElement> {
  const address = URL.createObjectURL(svgOf(root, width, height, box)), picture = new Image();
  try {
    picture.src = address;
    await picture.decode().catch(() => { throw new Refused('broken'); });
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    if (!pen) throw new RangeError('no memory for the picture');
    if (ground) { pen.fillStyle = ground; pen.fillRect(0, 0, width, height); }
    pen.drawImage(picture, 0, 0, width, height);
    return canvas;
  } finally { URL.revokeObjectURL(address); }
}
/** The dots that are not empty: left, top, right, bottom. Null: none. Some rows at a time, so a large picture has room. */
export function drawnIn(canvas: HTMLCanvasElement): { box: [number, number, number, number] | null; clear: boolean } {
  const { width, height } = canvas, pen = canvas.getContext('2d', { willReadFrequently: true })!, some = Math.max(1, Math.floor(4_000_000 / width));
  let l = width, t = height, r = -1, b = -1, clear = false;
  for (let top = 0; top < height; top += some) {
    const { data } = pen.getImageData(0, top, width, Math.min(some, height - top));
    for (let i = 3, n = 0; i < data.length; i += 4, n++) {
      if (data[i]! < 255) clear = true;
      if (!data[i]) continue;
      const x = n % width, y = top + Math.floor(n / width);
      if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
    }
  }
  return { box: r < 0 ? null : [l, t, r + 1, b + 1], clear };
}
/** How far from the start a drawing with no size is looked for, in its own units, and how fine. */
const FAR = 10_000, FINE = 2000;
/** A file with no width, height and viewBox: its size is that of what it draws, found in two looks. */
export async function measure(root: SVGSVGElement): Promise<Size> {
  let box: Box = [-FAR, -FAR, 2 * FAR, 2 * FAR];
  for (let look = 0; look < 2; look++) {
    const unit = Math.max(box[2], box[3]) / FINE, [w, h] = [Math.max(1, Math.round(box[2] / unit)), Math.max(1, Math.round(box[3] / unit))];
    const found = drawnIn(await render(root, w, h, box)).box;
    if (!found) throw new Refused('unseen');
    const [l, t, r, b] = found, more = look ? 0 : 1;
    box = [box[0] + (l - more) * unit, box[1] + (t - more) * unit, (r - l + 2 * more) * unit, (b - t + 2 * more) * unit];
  }
  box = [Math.round(box[0]), Math.round(box[1]), Math.max(1, Math.round(box[2])), Math.max(1, Math.round(box[3]))];
  return { width: box[2], height: box[3], box, from: 'drawing', unit: '' };
}
export async function sized(drawing: Drawing): Promise<Size> { return drawing.size ?? measure(drawing.root); }

/** What of the text this device cannot show as the file asks: families that are not here, and letters that no font here has. */
export function lacking(fonts: string[][], letters: string[]): { fonts: string[]; letters: string[] } {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext('2d', { willReadFrequently: true })!, sample = 'mmmmmmmmmmlli10OQ&@';
  const wide = (font: string) => { pen.font = font; return pen.measureText(sample).width; };
  // a family that is here changes the width beside at least one of the two that are always here
  const here = (name: string) => ['monospace', 'serif'].some(other => wide(`72px "${name.replaceAll('"', '')}", ${other}`) !== wide(`72px ${other}`));
  const shape = (c: string) => { pen.clearRect(0, 0, 64, 64); pen.font = '40px sans-serif'; pen.textBaseline = 'middle'; pen.fillText(c, 8, 32); return canvas.toDataURL(); };
  const none = shape(String.fromCodePoint(0x10fffd));
  // a list is missing when none of its names is here: the first one is named
  return { fonts: [...new Set(fonts.filter(list => !list.some(here)).map(list => list[0]!))], letters: letters.filter(c => shape(c) === none) };
}
