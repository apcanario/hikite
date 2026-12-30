// A PSD opened: its flat picture and its layers, each as dots of 8 bits, and what of the file a PNG cannot keep. Nothing in the file is run, and no address in it is used.
import type * as Engine from './ag-psd/psd.js';
import { LIMIT, read, Refused, type Head } from './file.ts';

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

export function open(ag: Ag, bytes: Uint8Array<ArrayBuffer>): Opened {
  const head = read(bytes);
  ag.initializeCanvas(() => { throw new Error('no canvas here'); }, (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }));
  let psd: Engine.Psd;
  // useRawData: the engine only says where each picture lies. Nothing is unpacked before the limits are passed.
  try {
    psd = ag.readPsd(ag.createReader(bytes.buffer, bytes.byteOffset, bytes.byteLength), { useImageData: true, useRawData: true, skipThumbnail: true, skipLinkedFilesData: true, totalMemoryLimit: 1024 ** 3 });
  } catch { throw new Refused('broken'); }

  const layers: Layer[] = [], differs: Differs = { effects: 0, masks: 0, clipping: 0, blend: 0, see: 0, text: 0, smart: 0, groups: 0, hidden: 0, empty: 0 };
  let count = 0, all = 0;
  /** The top one first, as the program that made the file lists them. */
  function walk(list: Engine.Layer[], inside: string, hiddenAbove: boolean): void {
    for (const l of [...list].reverse()) {
      if (++count > LIMIT.layers) throw new Refused('layers', `more than ${LIMIT.layers}`);
      const name = inside + (l.name ?? ''), hidden = hiddenAbove || !!l.hidden;
      if (l.effects && !l.effects.disabled) differs.effects++;
      if (l.mask && !l.mask.disabled || l.realMask && !l.realMask.disabled || l.vectorMask && !l.vectorMask.disable) differs.masks++;
      if (l.clipping) differs.clipping++;
      if (l.blendMode && l.blendMode !== 'normal' && l.blendMode !== 'pass through') differs.blend++;
      if ((l.opacity ?? 1) < 1 || (l.fillOpacity ?? 1) < 1) differs.see++;
      if (l.children) { differs.groups++; walk(l.children, `${name} - `, hidden); continue; }
      const width = (l.right ?? 0) - (l.left ?? 0), height = (l.bottom ?? 0) - (l.top ?? 0);
      if (width <= 0 || height <= 0) { differs.empty++; continue; }
      all += width * height;
      if (width > LIMIT.side || height > LIMIT.side || width * height > LIMIT.picture || all > LIMIT.all) throw new Refused('large', 'layers');
      if (l.text) differs.text++;
      if (l.placedLayer) differs.smart++;
      if (hidden) differs.hidden++;
      layers.push({ name, width, height, hidden, dots: () => { const d = ag.getLayerImageData(l); if (!d) throw new Error('no dots'); return eight(d); } });
    }
  }
  walk(psd.children ?? [], '', false);
  return { head, layers, differs, flat: () => { const d = ag.getCompositeImageData(psd); if (!d) throw new Error('no dots'); return eight(d); } };
}
