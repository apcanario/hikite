// Reads a ZIP from a stranger: the list at its end, and one part at a time, with a limit on what comes out of it.
// kit/zip.ts reads only a ZIP that packs nothing. The browser unpacks here (DecompressionStream), so there is no engine.
export class Refused extends Error { why: string; constructor(why: string) { super(why); this.why = why; } }
export interface Entry { name: string; method: number; packed: number; size: number; at: number; locked: boolean }

export function entries(b: Uint8Array): Map<string, Entry> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), found = new Map<string, Entry>();
  let end = b.length - 22;
  for (; end >= 0 && end >= b.length - 65_557; end--) if (v.getUint32(end, true) === 0x06054b50) break;
  if (end < 0 || end < b.length - 65_557) throw new Refused('broken');
  let at = v.getUint32(end + 16, true);
  const count = v.getUint16(end + 10, true);
  if (count > 5000) throw new Refused('large');
  for (let i = 0; i < count; i++) {
    if (at + 46 > b.length || v.getUint32(at, true) !== 0x02014b50) throw new Refused('broken');
    const names = v.getUint16(at + 28, true), name = new TextDecoder().decode(b.subarray(at + 46, at + 46 + names));
    found.set(name, { name, method: v.getUint16(at + 10, true), packed: v.getUint32(at + 20, true), size: v.getUint32(at + 24, true), at: v.getUint32(at + 42, true), locked: !!(v.getUint16(at + 8, true) & 1) });
    at += 46 + names + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return found;
}

/** The bytes of one part. What the ZIP says of its size is not trusted: the bytes that come out are counted, and more than `room` ends it. */
export async function unpack(b: Uint8Array<ArrayBuffer>, e: Entry, room: number): Promise<Uint8Array<ArrayBuffer>> {
  if (e.locked) throw new Refused('locked');
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (e.at + 30 > b.length || v.getUint32(e.at, true) !== 0x04034b50) throw new Refused('broken');
  const from = e.at + 30 + v.getUint16(e.at + 26, true) + v.getUint16(e.at + 28, true);
  if (from + e.packed > b.length) throw new Refused('broken');
  const data = b.subarray(from, from + e.packed);
  if (e.method === 0) { if (data.length > room) throw new Refused('large'); return data; }
  if (e.method !== 8) throw new Refused('broken');
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > room) { void reader.cancel().catch(() => {}); throw new Refused('large'); }
      parts.push(value);
    }
  } catch (error) { throw error instanceof Refused ? error : new Refused('broken'); }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  return all;
}
