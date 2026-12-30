// A ZIP of files that are packed already (JPEG, PNG, WebP, PDF): they are stored as they are, so it is quick and nothing changes. And one file out of such a ZIP.
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
/** The sum that ZIP and PNG ask for. */
export function sumOf(bytes: Uint8Array): number { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]!) & 255]! ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; }

/** The names must differ. ZIP of the first form holds 65,535 files and 4 GB: more than that is an error. */
export async function zip(files: { name: string; data: Blob }[], at = new Date()): Promise<Blob> {
  const parts: (Blob | Uint8Array<ArrayBuffer>)[] = [], list: Uint8Array<ArrayBuffer>[] = [], time = at.getHours() << 11 | at.getMinutes() << 5 | at.getSeconds() >> 1, date = Math.max(0, at.getFullYear() - 1980) << 9 | at.getMonth() + 1 << 5 | at.getDate();
  let place = 0;
  for (const { name, data } of files) {
    const letters = new TextEncoder().encode(name), sum = sumOf(new Uint8Array(await data.arrayBuffer()));
    const head = (own: boolean) => {
      const b = new Uint8Array((own ? 30 : 46) + letters.length), v = new DataView(b.buffer), from = own ? 4 : 6;
      v.setUint32(0, own ? 0x04034b50 : 0x02014b50, true); if (!own) v.setUint16(4, 20, true);
      // 0x800: the name is UTF-8
      for (const [i, n] of [20, 0x800, 0, time, date].entries()) v.setUint16(from + i * 2, n, true);
      for (const [i, n] of [sum, data.size, data.size].entries()) v.setUint32(from + 10 + i * 4, n, true);
      v.setUint16(from + 22, letters.length, true); if (!own) v.setUint32(42, place, true);
      b.set(letters, own ? 30 : 46);
      return b;
    };
    const own = head(true);
    list.push(head(false)); parts.push(own, data);
    place += own.length + data.size;
  }
  const size = list.reduce((n, b) => n + b.length, 0), end = new DataView(new ArrayBuffer(22));
  if (place + size > 0xffffffff || files.length > 0xffff) throw new RangeError('too large for a ZIP');
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, place, true);
  return new Blob([...parts, ...list, new Uint8Array(end.buffer)], { type: 'application/zip' });
}

/** The files of a ZIP that packs nothing: name -> its bytes, not copied. */
export function unzip(b: Uint8Array<ArrayBuffer>): Map<string, Uint8Array<ArrayBuffer>> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), found = new Map<string, Uint8Array<ArrayBuffer>>();
  for (let at = 0; at + 30 <= b.length && v.getUint32(at, true) === 0x04034b50;) {
    const size = v.getUint32(at + 18, true), letters = v.getUint16(at + 26, true), from = at + 30 + letters + v.getUint16(at + 28, true);
    found.set(new TextDecoder().decode(b.subarray(at + 30, at + 30 + letters)), b.subarray(from, from + size));
    at = from + size;
  }
  return found;
}
