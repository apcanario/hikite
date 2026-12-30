// Opens a ZIP of a stranger (a DOCX is one): file by file, and never more than is allowed, whatever the file says of its size. No page in here.
export class BadZip extends Error { why: 'broken' | 'locked' | 'large'; constructor(why: BadZip['why']) { super(why); this.why = why; } }
export interface OpenZip { names: string[]; /** null: not in it. */ read(name: string, /** Bytes, when it is less than for a file in general. */ most?: number): Promise<Uint8Array<ArrayBuffer> | null> }
/** The most files, the most bytes of one file, and the most of all that is read. */
export const LIMITS = { files: 20_000, one: 256 * 2 ** 20, all: 512 * 2 ** 20 };

export async function openZip(file: Blob, limits = LIMITS): Promise<OpenZip> {
  const bytes = new Uint8Array(await file.arrayBuffer()), v = new DataView(bytes.buffer), bad = () => new BadZip('broken');
  let end = bytes.length - 22;
  for (const last = Math.max(0, end - 0xffff); end >= last && end >= 0 && v.getUint32(end, true) !== 0x06054b50;) end--;
  if (end < 0 || v.getUint32(end, true) !== 0x06054b50) throw bad();
  const many = v.getUint16(end + 10, true), list = new Map<string, { at: number; size: number; way: number; locked: boolean }>();
  if (many > limits.files) throw new BadZip('large');
  let at = v.getUint32(end + 16, true), sum = 0;
  for (let i = 0; i < many; i++) {
    if (at + 46 > bytes.length || v.getUint32(at, true) !== 0x02014b50) throw bad();
    const letters = v.getUint16(at + 28, true), name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + letters)).replaceAll('\\', '/').replace(/^\/+/, '');
    if (!list.has(name)) list.set(name, { at: v.getUint32(at + 42, true), size: v.getUint32(at + 20, true), way: v.getUint16(at + 10, true), locked: !!(v.getUint16(at + 8, true) & 1) });
    at += 46 + letters + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return {
    names: [...list.keys()],
    async read(name, most = limits.one) {
      const one = list.get(name);
      if (!one) return null;
      if (one.locked) throw new BadZip('locked');
      if (one.at + 30 > bytes.length || v.getUint32(one.at, true) !== 0x04034b50) throw bad();
      const from = one.at + 30 + v.getUint16(one.at + 26, true) + v.getUint16(one.at + 28, true), packed = bytes.subarray(from, from + one.size);
      if (packed.length !== one.size) throw bad();
      const room = Math.min(most, limits.one, limits.all - sum);
      if (one.way === 0) { if (packed.length > room) throw new BadZip('large'); sum += packed.length; return packed.slice(); }
      if (one.way !== 8) throw bad();
      // what comes out is counted as it comes: a small file can hold terabytes of nothing
      const parts: Uint8Array[] = [], reader = new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read().catch(() => { throw bad(); });
        if (done) break;
        if ((size += value.length) > room) { void reader.cancel().catch(() => {}); throw new BadZip('large'); }
        parts.push(value);
      }
      sum += size;
      const out = new Uint8Array(size);
      let to = 0;
      for (const p of parts) { out.set(p, to); to += p.length; }
      return out;
    },
  };
}
