// Only what hikite uses of ag-psd (psd.js beside this).
export interface Pixels { width: number; height: number; data: Uint8ClampedArray | Uint8Array | Uint16Array | Float32Array }
export interface Layer {
  name?: string; top?: number; left?: number; bottom?: number; right?: number; hidden?: boolean; clipping?: boolean;
  opacity?: number; fillOpacity?: number; blendMode?: string; effects?: { disabled?: boolean }; mask?: { disabled?: boolean };
  realMask?: { disabled?: boolean }; vectorMask?: { disable?: boolean }; text?: unknown; placedLayer?: unknown; adjustment?: unknown;
  /** Only a group has it. */
  children?: Layer[];
}
export interface Psd { width: number; height: number; children?: Layer[] }
export function createReader(buffer: ArrayBufferLike, offset?: number, length?: number): unknown;
export function readPsd(reader: unknown, options: Record<string, unknown>): Psd;
export function getCompositeImageData(psd: Psd): Pixels | undefined;
export function getLayerImageData(layer: Layer): Pixels | undefined;
export function initializeCanvas(canvas: (width: number, height: number) => unknown, imageData: (width: number, height: number) => unknown): void;
