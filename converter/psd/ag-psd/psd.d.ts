// Only what hikite uses of ag-psd (psd.js beside this).
export interface Pixels { width: number; height: number; data: Uint8ClampedArray | Uint8Array | Uint16Array | Float32Array }
export interface Layer {
  name?: string; top?: number; left?: number; bottom?: number; right?: number; hidden?: boolean; clipping?: boolean;
  opacity?: number; fillOpacity?: number; blendMode?: string; effects?: { disabled?: boolean }; mask?: { disabled?: boolean };
  realMask?: { disabled?: boolean }; vectorMask?: { disable?: boolean }; text?: unknown; placedLayer?: unknown; adjustment?: unknown;
  /** With `useRawData`: its channels as they lie in the file, still packed. */
  rawData?: { bitsPerChannel: number; large: boolean; colorMode: number; channels: { id: number; compression: number; data?: Uint8Array }[] };
  /** Only a group has it. */
  children?: Layer[];
}
export interface Psd { width: number; height: number; children?: Layer[] }
export function createReader(buffer: ArrayBufferLike, offset?: number, length?: number): unknown;
export function readPsd(reader: unknown, options: Record<string, unknown>): Psd;
export function getCompositeImageData(psd: Psd): Pixels | undefined;
export function getLayerImageData(layer: Layer): Pixels | undefined;
/** Unpacks zlib data: `onData` gets it in pieces. `err` is not 0 when it is broken. */
export class Inflate { constructor(options?: { raw?: boolean }); err: number; onData: (chunk: Uint8Array) => void; push(data: Uint8Array): void }
export function initializeCanvas(canvas: (width: number, height: number) => unknown, imageData: (width: number, height: number) => unknown): void;
