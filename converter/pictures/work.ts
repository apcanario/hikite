// The work, in a worker: the page stays quick, and Stop ends it at once. It gets a copy of the file and never writes to the original.
import { read, type Facts, type Goal } from './file.ts';
import { openTiff, strong, writeTiff, type Dots } from './tiff.ts';
import { holdsClear, isOwn, isTooLarge } from './words.ts';
import { pictureOf, writeBmp, writePdf } from './write.ts';
import heifAt from './libheif/libheif.js?url&no-inline';
import engineAt from './libwebp/webp_enc.js?url';
import wasmAt from './libwebp/webp_enc.wasm?url';

export type Ask = { do: 'look'; file: Blob } | { do: 'turn'; file: Blob; to: Goal; clear: boolean; p3: boolean };
/** step: how many of the four are done. bad: `broken` does not open, `large` has no room here, `wrong` the result is not what it should be, `heic` and `webp` the engine for it did not load, `unread` the browser does not give the bytes. */
/** says: what the file says of itself, before it is opened. It is read here, for a broken or a crafted one can take long. */
/** view: how it looks, when a browser cannot draw the file itself. */
/** used: the engine that has just done its work. */
export type Answer = { used: string } | { says: Facts | null } | { clear: boolean; view?: Blob } | { step: number } | { done: Blob; width: number; height: number; view?: Blob } | { bad: 'broken' | 'large' | 'wrong' | 'heic' | 'webp' | 'unread' };

const QUALITY = .92, SMALL = 16;
const tell = (answer: Answer) => postMessage(answer);
class Bad extends Error { why: 'broken' | 'large' | 'wrong' | 'heic' | 'webp' | 'unread'; constructor(why: Bad['why']) { super(why); this.why = why; } }
const there = (at: string) => new URL(at, self.location.href).href;
/** The picture of a file, upright. A browser opens most of them itself; HEIC and TIFF are opened here. `p3`: the colours in it are those of Display P3. */
async function open(file: Blob, p3 = false): Promise<ImageBitmap> {
  try {
    if (!isOwn(file.type)) return await createImageBitmap(file);
    const bytes = new Uint8Array(await file.arrayBuffer()), { data, width, height } = await (file.type === 'image/tiff' ? openTiff : openHeic)(bytes);
    return await createImageBitmap(new ImageData(data, width, height, { colorSpace: p3 ? 'display-p3' : 'srgb' }));
  } catch (e) { throw e instanceof Bad ? e : new Bad(e instanceof RangeError && /alloc|memory/i.test(e.message) ? 'large' : 'broken'); }
}
/** libheif: it comes with the first HEIC, and never with the page. It is a file of its own that a person can replace (libheif/README.md). */
async function openHeic(bytes: Uint8Array): Promise<Dots> {
  const { default: make } = await import(/* @vite-ignore */ there(heifAt)).catch(() => { throw new Bad('heic'); }) as typeof import('./libheif/libheif.js');
  const engine = make();
  const all = new engine.HeifDecoder().decode(bytes), one = all.find(p => p.is_primary()) ?? all[0];
  if (!one) throw new Bad('broken');
  const width = one.get_width(), height = one.get_height(), data = new Uint8ClampedArray(width * height * 4);
  if (!await new Promise(done => one.display({ data }, done))) throw new Bad('broken');
  if (one.is_premultiplied_alpha()) strong(data);
  tell({ used: 'libheif' });
  return { data, width, height };
}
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

/** A picture that each browser draws, for one that it does not: not larger than a large screen. */
const VIEW = 2560;
async function viewOf(picture: ImageBitmap, clear: boolean): Promise<Blob> {
  const by = Math.min(1, VIEW / Math.max(picture.width, picture.height)), [canvas, pen] = sheet(Math.max(1, Math.round(picture.width * by)), Math.max(1, Math.round(picture.height * by)), clear);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.convertToBlob({ type: clear ? 'image/png' : 'image/jpeg', quality: QUALITY });
}

async function write(canvas: OffscreenCanvas, pen: OffscreenCanvasRenderingContext2D, to: Goal, clear: boolean): Promise<Blob> {
  const { width, height } = canvas, take = (top: number, rows: number) => pen.getImageData(0, top, width, rows).data;
  if (to === 'image/tiff') return writeTiff(width, height, clear, take);
  if (to === 'image/bmp') return writeBmp(width, height, take);
  if (to === 'application/pdf') return writePdf(await write(canvas, pen, 'image/jpeg', false), width, height);
  const own = await canvas.convertToBlob({ type: to, quality: QUALITY }).catch(() => { throw new Bad('large'); });
  if (own.type === to || to !== 'image/webp') return own;
  // this browser gives a PNG when one asks for WebP: libwebp comes now, and never with the page
  const { default: make } = await import(/* @vite-ignore */ there(engineAt)).catch(() => { throw new Bad('webp'); }) as typeof import('./libwebp/webp_enc.js');
  const engine = await make({ noInitialRun: true, locateFile: () => there(wasmAt) }).catch(() => { throw new Bad('webp'); }), { data } = pen.getImageData(0, 0, width, height);
  const bytes = engine.encode(data, width, height, { quality: QUALITY * 100, target_size: 0, target_PSNR: 0, method: 4, sns_strength: 50, filter_strength: 60, filter_sharpness: 0, filter_type: 1, partitions: 0, segments: 4, pass: 1, show_compressed: 0, preprocessing: 0, autofilter: 0, partition_limit: 0, alpha_compression: 1, alpha_filtering: 1, alpha_quality: 100, lossless: 0, exact: 0, image_hint: 0, emulate_jpeg_size: 0, thread_level: 0, low_memory: 0, near_lossless: 100, use_delta_palette: 0, use_sharp_yuv: 0 });
  if (!bytes) throw new Bad('large');
  tell({ used: 'libwebp' });
  return new Blob([bytes.slice()], { type: to });
}

async function turn({ file, to, p3, clear: any }: Extract<Ask, { do: 'turn' }>): Promise<void> {
  const picture = await open(file, p3), { width, height } = picture, before = small(picture), through = small(picture, false); // upright: the browser follows the mark that turns it
  tell({ step: 1 });
  const holds = holdsClear(to), seen = holds && any, [canvas, pen] = sheet(width, height, holds);
  if (!holds) { pen.fillStyle = '#fff'; pen.fillRect(0, 0, width, height); }
  pen.drawImage(picture, 0, 0);
  picture.close();
  tell({ step: 2 });
  const made = await write(canvas, pen, to, seen);
  canvas.width = canvas.height = 1; // its room is needed for the check
  tell({ step: 3 });
  // the result is opened again: its bytes say the type and the size, and it shows the same picture
  const paper = to === 'application/pdf' ? await pictureOf(made) : null, inside = paper?.picture ?? made, says: Pick<Facts, 'type' | 'width' | 'height'> | null = await read(new Uint8Array(await inside.arrayBuffer()));
  if (says?.type !== (paper ? 'image/jpeg' : to) || says.width !== width || says.height !== height || paper && (paper.width !== width || paper.height !== height)) throw new Bad('wrong');
  const again = await open(inside).catch(() => { throw new Bad('wrong'); });
  if (again.width !== width || again.height !== height || mean(before, small(again), colours) > 24) throw new Bad('wrong');
  if (holds) {
    const now = small(again, false), there = (d: Uint8ClampedArray) => d.some((v, i) => clear(i) && v > 1);
    if (mean(through, now, clear) > 8 || there(through) && !now.some((v, i) => clear(i) && v > 0)) throw new Bad('wrong'); // a thin line on nothing counts too
  }
  const view = to === 'image/tiff' ? await viewOf(again, seen) : paper?.picture;
  again.close();
  tell({ step: 4 });
  tell({ done: made, width, height, view });
}

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    if (data.do === 'turn') return await turn(data);
    const says = await read(new Uint8Array(await data.file.arrayBuffer().catch(() => { throw new Bad('unread'); })));
    tell({ says });
    if (!says || says.not || isTooLarge(says)) return;
    const picture = await open(data.file.slice(0, data.file.size, says.type), says.p3), seen = says.alpha && isClear(picture), view = isOwn(says.type) ? await viewOf(picture, seen) : undefined;
    picture.close();
    tell({ clear: seen, view });
  } catch (e) { tell({ bad: e instanceof Bad ? e.why : 'large' }); }
};
