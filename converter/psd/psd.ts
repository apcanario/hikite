// A PSD opened: its flat picture and its layers, each as dots of 8 bits, and what of the file a PNG cannot keep. Nothing in the file is run, and no address in it is used.
import type * as Engine from './ag-psd/psd.js';
import { dotBytes, LIMIT, read, Refused, type Head } from './file.ts';

export type Ag = typeof Engine;
export interface Dots { width: number; height: number; data: Uint8ClampedArray<ArrayBuffer> }
export interface Layer {
  /** Its name, with the names of its groups before it. It is shown as text and never as markup. */
  name: string; width: number; height: number; hidden: boolean;
  /** Unpacks it now: one layer at a time is in memory. */
  dots(): Dots;
}
/** How many layers have something that a PNG of one layer does not show as the program that made the file does. */
export interface Differs { effects: number; masks: number; clipping: number; blend: number; see: number; text: number; smart: number; groups: number; hidden: number; empty: number }
export interface Opened { head: Head; layers: Layer[]; differs: Differs; flat(): Dots }

/** A dot of 32 bits holds light as it is; a screen wants it bent. */
const bend = (v: number) => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
/** The dots of the engine as 8 bits. */
export function eight({ width, height, data }: Engine.Pixels): Dots {
  if (data instanceof Uint8ClampedArray) return { width, height, data: data as Uint8ClampedArray<ArrayBuffer> };
  const out = new Uint8ClampedArray(data.length);
  if (data instanceof Float32Array) for (let i = 0; i < data.length; i++) out[i] = i % 4 === 3 ? data[i]! * 255 : bend(Math.max(0, data[i]!));
  else if (data instanceof Uint16Array) for (let i = 0; i < data.length; i++) out[i] = data[i]! / 257;
  else out.set(data);
  return { width, height, data: out };
}

/** The colour channels of each mode: red, green, blue; the one grey; the four of print. */
const COLOURS: Record<Head['mode'], number[]> = { bitmap: [0], grey: [0], indexed: [0], rgb: [0, 1, 2], cmyk: [0, 1, 2, 3] };

/** The engine fills what is missing with nothing, and says nothing: black dots. So it is looked at before: each colour is there, and unpacks to its whole size. */
function whole(ag: Ag, l: Engine.Layer, mode: Head['mode'], width: number, height: number): boolean {
  if (!l.rawData) return false;
  const { channels, bitsPerChannel, large } = l.rawData, row = bitsPerChannel === 1 ? Math.ceil(width / 8) : width * bitsPerChannel / 8;
  return [...COLOURS[mode], -1].every(id => {
    const channel = channels.find(c => c.id === id);
    if (!channel) return id === -1; // a layer needs no see-through channel
    const { data, compression } = channel;
    if (!data) return false;
    if (compression === 0) return data.length >= row * height;
    if (compression === 1) return rows(data, height, row, large ? 4 : 2);
    let size = 0;
    const unpack = new ag.Inflate();
    // more than the size is not looked at: the engine stops there too
    unpack.onData = chunk => { size += chunk.length; if (size >= row * height) throw new RangeError('enough'); };
    try { unpack.push(data); } catch { /* enough */ }
    return size >= row * height;
  });
}
/** PackBits, row by row: the lengths of the rows stand first, `wide` bytes each. */
function rows(data: Uint8Array, height: number, row: number, wide: number): boolean {
  let at = height * wide;
  if (at > data.length) return false;
  for (let y = 0; y < height; y++) {
    let length = 0;
    for (let i = 0; i < wide; i++) length = length * 256 + data[y * wide + i]!;
    const end = at + length;
    if (end > data.length) return false;
    let made = 0;
    while (at < end) {
      const head = data[at++]!;
      if (head < 128) { made += Math.min(head + 1, end - at); at += head + 1; } else if (head > 128 && at < end) { made += 257 - head; at++; }
    }
    if (made < row) return false;
    at = end;
  }
  return true;
}

export function open(ag: Ag, bytes: Uint8Array<ArrayBuffer>): Opened {
  const head = read(bytes);
  ag.initializeCanvas(() => { throw new Error('no canvas here'); }, (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }));
  let psd: Engine.Psd;
  // useRawData: the engine only says where each picture lies. Nothing is unpacked before the limits are passed.
  try {
    psd = ag.readPsd(ag.createReader(bytes.buffer, bytes.byteOffset, bytes.byteLength), { useImageData: true, useRawData: true, skipThumbnail: true, skipLinkedFilesData: true, totalMemoryLimit: 1024 ** 3 });
  } catch { throw new Refused('broken'); }

  const layers: Layer[] = [], differs: Differs = { effects: 0, masks: 0, clipping: 0, blend: 0, see: 0, text: 0, smart: 0, groups: 0, hidden: 0, empty: 0 };
  let records = 0, all = 0;
  /** The top one first, as the program that made the file lists them. */
  function walk(list: Engine.Layer[], inside: string, hiddenAbove: boolean): void {
    for (const l of [...list].reverse()) {
      // a group is two records of the file: itself and the mark at its end
      records += l.children ? 2 : 1;
      if (records > LIMIT.records) throw new Refused('layers', 'records');
      const name = inside + (l.name ?? ''), hidden = hiddenAbove || !!l.hidden;
      if (l.effects && !l.effects.disabled) differs.effects++;
      if (l.mask && !l.mask.disabled || l.realMask && !l.realMask.disabled || l.vectorMask && !l.vectorMask.disable) differs.masks++;
      if (l.clipping) differs.clipping++;
      if (l.blendMode && l.blendMode !== 'normal' && l.blendMode !== 'pass through') differs.blend++;
      if ((l.opacity ?? 1) < 1 || (l.fillOpacity ?? 1) < 1) differs.see++;
      if (l.children) { differs.groups++; walk(l.children, `${name} - `, hidden); continue; }
      const width = (l.right ?? 0) - (l.left ?? 0), height = (l.bottom ?? 0) - (l.top ?? 0);
      if (width <= 0 || height <= 0) { differs.empty++; continue; }
      const room = width * height * dotBytes(head.depth);
      all += room;
      if (width > LIMIT.side || height > LIMIT.side || room > LIMIT.picture || all > LIMIT.all) throw new Refused('large', 'layers');
      if (layers.length === LIMIT.layers) throw new Refused('layers', `more than ${LIMIT.layers}`);
      if (l.text) differs.text++;
      if (l.placedLayer) differs.smart++;
      if (hidden) differs.hidden++;
      layers.push({ name, width, height, hidden, dots: () => { const d = whole(ag, l, head.mode, width, height) ? ag.getLayerImageData(l) : undefined; if (!d) throw new Error('no dots'); return eight(d); } });
    }
  }
  walk(psd.children ?? [], '', false);
  return { head, layers, differs, flat: () => { const d = ag.getCompositeImageData(psd); if (!d) throw new Error('no dots'); return eight(d); } };
}
