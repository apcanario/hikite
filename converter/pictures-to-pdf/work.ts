// The work, in a worker: each picture becomes a page. A JPEG goes in as it is, with no new loss; the others go in dot for dot, and a photo in WebP as a JPEG.
import engineAt from '../../kit/pdf-lib/pdf-lib.esm.min.js?url&no-inline';
import { jpeg, type Facts } from './picture.ts';
import { matrix, place, type Paper } from './paper.ts';
import type { Literal } from '../../kit/pdf-lib/pdf-lib.esm.min.js';

export interface Ask { paper: Paper; pages: { file: Blob; facts: Facts; turned: number }[] }
export type Answer = { step: number } | { done: Blob } | { bad: 'broken' | 'large'; at: number };
const tell = (answer: Answer) => postMessage(answer), QUALITY = .92;
type Image = { bytes: Uint8Array; width: number; height: number; dict: { ColorSpace: string; [key: string]: Literal }; mark: number; profile: Uint8Array | null; colours: number };

/** The dots as three bytes each, packed as a PNG packs them: each row says what is new in it, by the way that gives the least. Some rows at a time, so a large picture has room. */
async function packed(canvas: OffscreenCanvas): Promise<Uint8Array> {
  const { width, height } = canvas, pen = canvas.getContext('2d', { willReadFrequently: true })!, row = width * 3, some = Math.max(1, Math.floor(4_000_000 / width));
  let last = new Uint8Array(row), top = 0;
  const rows = new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(to) {
      const n = Math.min(some, height - top), { data } = pen.getImageData(0, top, width, n), out = new Uint8Array(n * (row + 1));
      for (let y = 0; y < n; y++) {
        const now = new Uint8Array(row), at = y * (row + 1);
        for (let i = 0, from = y * width * 4; i < row; i += 3, from += 4) { now[i] = data[from]!; now[i + 1] = data[from + 1]!; now[i + 2] = data[from + 2]!; }
        let up = 0, left = 0;
        for (let i = 0; i < row; i++) { const u = now[i]! - last[i]! & 255, l = now[i]! - (i > 2 ? now[i - 3]! : 0) & 255; up += u < 128 ? u : 256 - u; left += l < 128 ? l : 256 - l; }
        const by = up <= left ? 2 : 1;
        out[at] = by;
        for (let i = 0; i < row; i++) out[at + 1 + i] = now[i]! - (by === 2 ? last[i]! : i > 2 ? now[i - 3]! : 0);
        last = now;
      }
      top += n;
      to.enqueue(out);
      if (top >= height) to.close();
    },
  });
  return new Uint8Array(await new Response(rows.pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
}
async function image({ file, facts }: Ask['pages'][number]): Promise<Image> {
  if (facts.type === 'image/jpeg') {
    const own = jpeg(new Uint8Array(await file.arrayBuffer()));
    // print colours are written the other way round in a JPEG that stands alone
    if (own) return { bytes: new Uint8Array(await new Blob(own.bytes).arrayBuffer()), width: facts.width, height: facts.height, mark: own.turn, colours: own.colours, profile: own.profile, dict: { Filter: 'DCTDecode', ColorSpace: ['', 'DeviceGray', '', 'DeviceRGB', 'DeviceCMYK'][own.colours]!, ...own.colours === 4 ? { Decode: [1, 0, 1, 0, 1, 0, 1, 0] } : {} } };
  }
  const picture = await createImageBitmap(file).catch(() => { throw new RangeError('broken'); }), { width, height } = picture, canvas = new OffscreenCanvas(width, height), pen = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!pen) throw new Error('large');
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, width, height); pen.drawImage(picture, 0, 0); picture.close();
  const rest = { width, height, mark: 1, colours: 3, profile: null };
  if (facts.type === 'image/jpeg' || facts.photo) return { bytes: new Uint8Array(await (await canvas.convertToBlob({ type: 'image/jpeg', quality: QUALITY })).arrayBuffer()), dict: { ColorSpace: 'DeviceRGB', Filter: 'DCTDecode' }, ...rest };
  return { bytes: await packed(canvas), dict: { ColorSpace: 'DeviceRGB', Filter: 'FlateDecode', DecodeParms: { Predictor: 15, Colors: 3, BitsPerComponent: 8, Columns: width } }, ...rest };
}

onmessage = async ({ data }: MessageEvent<Ask>) => {
  let at = 0;
  try {
    const { PDFDocument, PDFName } = await import(/* @vite-ignore */ new URL(engineAt, self.location.href).href) as typeof import('../../kit/pdf-lib/pdf-lib.esm.min.js');
    const doc = await PDFDocument.create({ updateMetadata: false }), { context } = doc;
    for (const page of data.pages) {
      const { turned } = page, { bytes, width, height, dict, mark, profile, colours } = await image(page), stands = mark > 4 !== turned % 180 > 0;
      const where = place(data.paper, stands ? height : width, stands ? width : height);
      const drawn = context.stream(bytes, { Type: 'XObject', Subtype: 'Image', Width: width, Height: height, BitsPerComponent: 8, ...dict });
      // the colours of a phone are stronger than sRGB: their profile goes with them
      if (profile) drawn.dict.set(PDFName.of('ColorSpace'), context.obj(['ICCBased', context.register(context.stream(profile, { N: colours, Alternate: dict.ColorSpace }))]));
      const leaf = doc.addPage([where.width, where.height]).node;
      leaf.set(PDFName.of('Resources'), context.obj({ XObject: { P: context.register(drawn) } }));
      leaf.set(PDFName.of('Contents'), context.register(context.stream(`q ${matrix(where, mark, turned).map(n => n.toFixed(3)).join(' ')} cm /P Do Q`)));
      tell({ step: ++at / data.pages.length });
    }
    tell({ done: new Blob([(await doc.save({ useObjectStreams: true, addDefaultPage: false })).slice()], { type: 'application/pdf' }) });
  } catch (e) { tell({ bad: e instanceof RangeError && e.message === 'broken' ? 'broken' : 'large', at }); }
};
