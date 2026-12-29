// The work, in a worker: the page stays quick, and Stop ends it at once. It gets a copy of the file and never writes to the original.
import { read, type Kind } from './file.ts';
import engineAt from './libwebp/webp_enc.js?url';
import wasmAt from './libwebp/webp_enc.wasm?url';

export type Ask = { do: 'look'; file: Blob; alpha: boolean } | { do: 'turn'; file: Blob; to: Kind };
/** step: how many of the four are done. bad: `broken` does not open, `large` has no room here, `wrong` the result is not what it should be. */
/** used: the engine that has just done its work. */
export type Answer = { used: string } | { clear: boolean } | { step: number } | { done: Blob; width: number; height: number } | { bad: 'broken' | 'large' | 'wrong' };

const QUALITY = .92, SMALL = 16;
const tell = (answer: Answer) => postMessage(answer);
class Bad extends Error { why: 'broken' | 'large' | 'wrong'; constructor(why: Bad['why']) { super(why); this.why = why; } }
const open = (file: Blob) => createImageBitmap(file).catch(() => { throw new Bad('broken'); });
function sheet(width: number, height: number, alpha = true): [OffscreenCanvas, OffscreenCanvasRenderingContext2D] {
  const canvas = new OffscreenCanvas(width, height), pen = canvas.getContext('2d', { alpha });
  if (!pen) throw new Bad('large');
  return [canvas, pen];
}

/** Is one dot of it see-through? All of them are looked at, some rows at a time. */
function isClear(picture: ImageBitmap): boolean {
  const rows = Math.max(1, Math.min(picture.height, Math.floor(4_000_000 / picture.width)));
  const canvas = new OffscreenCanvas(picture.width, rows), pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen) return true; // not known: say it
  for (let top = 0; top < picture.height; top += rows) {
    pen.clearRect(0, 0, picture.width, rows);
    pen.drawImage(picture, 0, -top);
    const { data } = pen.getImageData(0, 0, picture.width, Math.min(rows, picture.height - top));
    for (let i = 3; i < data.length; i += 4) if (data[i]! < 255) return true;
  }
  return false;
}
/** The picture on 16 by 16 dots: enough to see that a result is empty or another picture. On white for the colours; without it for what is see-through. */
function small(picture: ImageBitmap, white = true): Uint8ClampedArray {
  const [, pen] = sheet(SMALL, SMALL);
  if (white) { pen.fillStyle = '#fff'; pen.fillRect(0, 0, SMALL, SMALL); }
  pen.imageSmoothingQuality = 'medium';
  pen.drawImage(picture, 0, 0, SMALL, SMALL);
  return pen.getImageData(0, 0, SMALL, SMALL).data;
}
const mean = (a: Uint8ClampedArray, b: Uint8ClampedArray, which: (i: number) => boolean) => { let sum = 0, n = 0; for (let i = 0; i < a.length; i++) if (which(i)) { sum += Math.abs(a[i]! - b[i]!); n++; } return sum / n; };
const colours = (i: number) => i % 4 < 3, clear = (i: number) => i % 4 === 3;

async function write(canvas: OffscreenCanvas, pen: OffscreenCanvasRenderingContext2D, to: Kind): Promise<Blob> {
  const own = await canvas.convertToBlob({ type: to, quality: QUALITY }).catch(() => { throw new Bad('large'); });
  if (own.type === to || to !== 'image/webp') return own;
  // this browser gives a PNG when one asks for WebP: libwebp comes now, and never with the page
  const { width, height } = canvas, there = (at: string) => new URL(at, self.location.href).href;
  const { default: make } = await import(/* @vite-ignore */ there(engineAt)) as typeof import('./libwebp/webp_enc.js');
  const engine = await make({ noInitialRun: true, locateFile: () => there(wasmAt) }), { data } = pen.getImageData(0, 0, width, height);
  const bytes = engine.encode(data, width, height, { quality: QUALITY * 100, target_size: 0, target_PSNR: 0, method: 4, sns_strength: 50, filter_strength: 60, filter_sharpness: 0, filter_type: 1, partitions: 0, segments: 4, pass: 1, show_compressed: 0, preprocessing: 0, autofilter: 0, partition_limit: 0, alpha_compression: 1, alpha_filtering: 1, alpha_quality: 100, lossless: 0, exact: 0, image_hint: 0, emulate_jpeg_size: 0, thread_level: 0, low_memory: 0, near_lossless: 100, use_delta_palette: 0, use_sharp_yuv: 0 });
  if (!bytes) throw new Bad('large');
  tell({ used: 'libwebp' });
  return new Blob([bytes.slice()], { type: to });
}

async function turn(file: Blob, to: Kind): Promise<void> {
  const picture = await open(file), { width, height } = picture, before = small(picture), through = small(picture, false); // upright: the browser follows the mark that turns it
  tell({ step: 1 });
  const [canvas, pen] = sheet(width, height, to !== 'image/jpeg');
  if (to === 'image/jpeg') { pen.fillStyle = '#fff'; pen.fillRect(0, 0, width, height); }
  pen.drawImage(picture, 0, 0);
  picture.close();
  tell({ step: 2 });
  const made = await write(canvas, pen, to);
  canvas.width = canvas.height = 1; // its room is needed for the check
  tell({ step: 3 });
  // the result is opened again: its bytes say the type and the size, and it shows the same picture
  const says = await read(new Uint8Array(await made.arrayBuffer()));
  if (says?.type !== to || says.width !== width || says.height !== height) throw new Bad('wrong');
  const again = await open(made).catch(() => { throw new Bad('wrong'); });
  if (again.width !== width || again.height !== height || mean(before, small(again), colours) > 24) throw new Bad('wrong');
  if (to !== 'image/jpeg') {
    const now = small(again, false), any = (d: Uint8ClampedArray) => d.some((v, i) => clear(i) && v > 1);
    if (mean(through, now, clear) > 8 || any(through) && !now.some((v, i) => clear(i) && v > 0)) throw new Bad('wrong'); // a thin line on nothing counts too
  }
  again.close();
  tell({ step: 4 });
  tell({ done: made, width, height });
}

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    if (data.do === 'turn') return await turn(data.file, data.to);
    const picture = await open(data.file), seen = data.alpha && isClear(picture);
    picture.close();
    tell({ clear: seen });
  } catch (e) { tell({ bad: e instanceof Bad ? e.why : 'large' }); }
};
