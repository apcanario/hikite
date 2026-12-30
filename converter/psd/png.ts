// A PNG, written by hikite: each dot as it is. A canvas of a browser would change the colours of dots that are partly see-through.
import { sumOf } from '../../kit/zip.ts';
import type { Dots } from './psd.ts';

const chunk = (name: string, data: Uint8Array): Uint8Array<ArrayBuffer> => {
  const out = new Uint8Array(data.length + 12), v = new DataView(out.buffer);
  v.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = name.charCodeAt(i);
  out.set(data, 8);
  v.setUint32(data.length + 8, sumOf(out.subarray(4, data.length + 8)));
  return out;
};
const pack = (source: ReadableStream<BufferSource>) => new Response(source.pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(b => new Uint8Array(b));
const ROWS = 64;

/** `profile`: that of the colours of the dots, when it is not the usual one (sRGB). */
export async function png({ width, height, data }: Dots, profile?: Uint8Array): Promise<Blob> {
  let clear = false;
  for (let i = 3; i < data.length && !clear; i += 4) clear = data[i]! < 255;
  const step = clear ? 4 : 3, row = width * step;
  let y = 0, above = new Uint8Array(row);
  const rows = new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(out) {
      const n = Math.min(ROWS, height - y), part = new Uint8Array(n * (row + 1));
      for (let r = 0; r < n; r++, y++) {
        const now = new Uint8Array(row);
        for (let x = 0, i = y * width * 4, o = 0; x < width; x++, i += 4) for (let c = 0; c < step; c++) now[o++] = data[i + c]!;
        const at = r * (row + 1);
        part[at] = 2; // each byte as its difference from the one above: it packs much better
        for (let x = 0; x < row; x++) part[at + 1 + x] = now[x]! - above[x]!;
        above = now;
      }
      out.enqueue(part);
      if (y >= height) out.close();
    },
  });
  const head = new DataView(new ArrayBuffer(13));
  head.setUint32(0, width); head.setUint32(4, height); head.setUint8(8, 8); head.setUint8(9, clear ? 6 : 2);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', new Uint8Array(head.buffer))];
  if (profile) {
    const packed = await pack(new Blob([profile.slice()]).stream()), all = new Uint8Array(packed.length + 5);
    all.set([105, 99, 99, 0, 0]); // the name "icc", and how it is packed
    all.set(packed, 5);
    parts.push(chunk('iCCP', all));
  }
  parts.push(chunk('IDAT', await pack(rows)), chunk('IEND', new Uint8Array(0)));
  return new Blob(parts, { type: 'image/png' });
}
