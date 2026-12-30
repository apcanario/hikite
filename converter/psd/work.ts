// The work, in a worker: the page stays quick, and Stop ends it at once. It gets a copy of the file and never writes to the original.
import { zip } from '../../kit/zip.ts';
import { Refused } from './file.ts';
import { png } from './png.ts';
import { open, type Ag, type Dots, type Opened } from './psd.ts';
import { layerNames, type Facts, type Goal } from './words.ts';
import engineAt from './ag-psd/psd.js?url&no-inline';

export type Ask = { do: 'look'; file: Blob } | { do: 'turn'; file: Blob; goal: Goal };
/** bad: `large` has no room here, `wrong` the result is not what it should be, `load` the engine did not come, `unread` the browser does not give the bytes. */
export type Answer = { used: string } | { refused: Refused['why']; says: string } | { facts: Facts; view?: Blob } | { step: number }
  | { done: Blob; size: string; missed: string[]; view?: Blob } | { bad: 'large' | 'wrong' | 'load' | 'unread' };

const tell = (answer: Answer) => postMessage(answer);
class Bad extends Error { why: 'large' | 'wrong' | 'load' | 'unread'; constructor(why: Bad['why']) { super(why); this.why = why; } }

async function load(file: Blob): Promise<Opened> {
  const bytes = new Uint8Array(await file.arrayBuffer().catch(() => { throw new Bad('unread'); }));
  const ag = await import(/* @vite-ignore */ new URL(engineAt, self.location.href).href).catch(() => { throw new Bad('load'); }) as Ag;
  const opened = open(ag, bytes);
  tell({ used: 'ag-psd' });
  return opened;
}
const VIEW = 2048;
/** A picture for the screen: not larger than a large one. */
async function viewOf(dots: Dots): Promise<Blob> {
  const by = Math.min(1, VIEW / Math.max(dots.width, dots.height)), canvas = new OffscreenCanvas(Math.max(1, Math.round(dots.width * by)), Math.max(1, Math.round(dots.height * by))), pen = canvas.getContext('2d');
  if (!pen) throw new Bad('large');
  const picture = await createImageBitmap(new ImageData(dots.data, dots.width, dots.height));
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvas.convertToBlob({ type: 'image/png' });
}
/** The picture on 16 by 16 dots, on white: enough to see that a result is empty or another picture. */
function small(picture: ImageBitmap): Uint8ClampedArray {
  const pen = new OffscreenCanvas(16, 16).getContext('2d');
  if (!pen) throw new Bad('large');
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, 16, 16);
  pen.drawImage(picture, 0, 0, 16, 16);
  return pen.getImageData(0, 0, 16, 16).data;
}
/** Writes the PNG, and opens it once with the reader of the browser: the same size and the same picture. */
async function write(dots: Dots, profile?: Uint8Array): Promise<Blob> {
  const made = await png(dots, profile);
  const again = await createImageBitmap(made, { colorSpaceConversion: 'none' }).catch(() => { throw new Bad('wrong'); });
  if (again.width !== dots.width || again.height !== dots.height) throw new Bad('wrong');
  const source = await createImageBitmap(new ImageData(dots.data, dots.width, dots.height), { colorSpaceConversion: 'none' });
  const a = small(source), b = small(again);
  source.close(); again.close();
  if (a.reduce((sum, v, i) => sum + Math.abs(v - b[i]!), 0) / a.length > 8) throw new Bad('wrong');
  return made;
}
/** The profile goes with the dots only when they still are in its colours. */
const profileOf = ({ head }: Opened) => head.mode === 'rgb' && head.depth < 32 ? head.profile : undefined;

async function turn({ file, goal }: Extract<Ask, { do: 'turn' }>): Promise<void> {
  const psd = await load(file);
  tell({ step: .2 });
  if (goal === 'picture') {
    const dots = psd.flat();
    tell({ step: .5 });
    const done = await write(dots, profileOf(psd));
    tell({ step: .9 });
    return tell({ done, size: `${dots.width.toLocaleString('en')} by ${dots.height.toLocaleString('en')}`, missed: [], view: await viewOf(dots) });
  }
  const names = layerNames(psd.layers), made: { name: string; data: Blob }[] = [], missed: string[] = [];
  for (const [i, layer] of psd.layers.entries()) {
    let dots: Dots | null = null;
    try { dots = layer.dots(); } catch (e) { if (e instanceof RangeError) throw new Bad('large'); missed.push(layer.name); }
    if (dots) made.push({ name: names[i]!, data: await write(dots, profileOf(psd)) });
    tell({ step: .2 + .7 * (i + 1) / psd.layers.length });
  }
  if (!made.length) throw new Refused('broken');
  tell({ done: await zip(made), size: `${made.length} PNG ${made.length === 1 ? 'picture' : 'pictures'}`, missed });
}

async function look({ file }: Extract<Ask, { do: 'look' }>): Promise<void> {
  const psd = await load(file), facts: Facts = { head: psd.head, differs: psd.differs, layers: psd.layers.map(({ name, hidden }) => ({ name, hidden })) };
  let view: Blob | undefined;
  if (psd.head.flat === 'yes') {
    let dots: Dots;
    try { dots = psd.flat(); } catch (e) { throw e instanceof RangeError ? new Bad('large') : new Refused('broken'); }
    view = await viewOf(dots);
  }
  tell({ facts, view });
}

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try { await (data.do === 'look' ? look(data) : turn(data)); }
  catch (e) { tell(e instanceof Refused ? { refused: e.why, says: e.says } : { bad: e instanceof Bad ? e.why : 'large' }); }
};
