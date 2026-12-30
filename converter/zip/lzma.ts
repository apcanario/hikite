// LZMA2, by the engine in lzma/. It is a door for bytes: they go in 256 KB at a time, and what is ready comes out by `out`.
interface Engine { memory: WebAssembly.Memory; room(): number; pack_start(level: number, dictionary: number): void; pack(length: number): void; pack_end(): void; open_start(dictionary: number): void; open(length: number): number }
type Out = (bytes: Uint8Array<ArrayBuffer>) => void;
const ROOM = 1 << 18;
/** How far back it looks for the same words. It asks for 65 MB of memory, or 100 MB at level 6. */
export const DICTIONARY = 1 << 23;

export function lzma(module: WebAssembly.Module) {
  let out: Out = () => {};
  const e = new WebAssembly.Instance(module, { page: { out: (at: number, length: number) => out(new Uint8Array(e.memory.buffer as ArrayBuffer, at, length).slice()) } }).exports as unknown as Engine;
  const feed = (bytes: Uint8Array<ArrayBuffer>, to: (length: number) => number | void): number => {
    let said = 0;
    for (let at = 0; at < bytes.length; at += ROOM) {
      if (said) return 2; // bytes after the end
      const some = bytes.subarray(at, at + ROOM), place = e.room(); // the place first: the first call makes it, and the memory is a new one then
      new Uint8Array(e.memory.buffer).set(some, place);
      said = to(some.length) ?? 0;
    }
    return said;
  };
  return {
    /** Level 1 is quick, 6 is small. */
    pack(level: number, to: Out) { out = to; e.pack_start(level, DICTIONARY); return { put: (bytes: Uint8Array<ArrayBuffer>) => void feed(bytes, n => e.pack(n)), end: () => e.pack_end() }; },
    /** `put` says 0: more has to come, 1: that was the end, 2: broken. */
    open(dictionary: number, to: Out) { out = to; e.open_start(dictionary); return { put: (bytes: Uint8Array<ArrayBuffer>) => feed(bytes, n => e.open(n)) }; },
  };
}
