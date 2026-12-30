// In place of pako (MIT and Zlib) in the bundle: the same small face that the reader of ag-psd asks for, on fflate (MIT). hikite's own.
import { Inflate as Raw, Unzlib } from 'fflate';

/** The data goes in by small steps, so that a small stream that unpacks to a very large one is stopped early: `onData` throws. */
const STEP = 16_384;
export class Inflate {
  err = 0; msg = ''; onData = () => {}; onEnd = () => {};
  constructor({ raw } = {}) { this.raw = raw; }
  push(data) {
    let thrown = null;
    const take = chunk => { try { if (chunk.length) this.onData(chunk); } catch (e) { thrown = e; throw e; } };
    try {
      const stream = new (this.raw ? Raw : Unzlib)(take);
      for (let at = 0; at < data.length || !at; at += STEP) stream.push(data.subarray(at, at + STEP), at + STEP >= data.length);
    } catch (e) {
      if (thrown) throw thrown;
      this.err = -3; this.msg = String(e.message);
    }
    this.onEnd(this.err);
  }
}
// only the writer packs
export const deflate = () => { throw new Error('this build only reads'); };
