// A HEIC says of itself, from its boxes: ISO 23008-12. The picture itself is opened by libheif, in work.ts.
import { exif, isWide, text, view, xmp, type Facts } from './file.ts';

interface Box { name: string; from: number; end: number }
/** The boxes between two places. One that says a wrong size ends the list. */
function* boxes(b: Uint8Array, at: number, end: number): Generator<Box> {
  const v = view(b);
  while (at + 8 <= end) {
    let size = v.getUint32(at), from = at + 8;
    if (size === 1 && at + 16 <= end) { size = Number(v.getBigUint64(from)); from += 8; }
    if (size === 0) size = end - at;
    if (size < from - at || at + size > end) return;
    yield { name: text(b, at + 4, at + 8), from, end: at + size };
    at += size;
  }
}

export function heic(b: Uint8Array, f: Facts): void {
  const v = view(b), top = [...boxes(b, 0, b.length)], meta = top.find(x => x.name === 'meta');
  f.moves = top.some(x => x.name === 'moov');
  if (!meta) return;
  const all = [...boxes(b, meta.from + 4, meta.end)], one = (name: string, list = all) => list.find(x => x.name === name);
  const number = (at: number, bytes: number) => bytes === 0 ? 0 : bytes === 2 ? v.getUint16(at) : bytes === 4 ? v.getUint32(at) : Number(v.getBigUint64(at));
  const first = one('pitm'), infos = one('iinf'), props = one('iprp'), places = one('iloc'), links = one('iref');
  if (!first || !props || !infos) return;
  const main = number(first.from + 4, b[first.from] ? 4 : 2);

  const items = new Map<number, { id: number; type: string; hidden: boolean; from: number; end: number }>();
  for (const x of boxes(b, infos.from + (b[infos.from] ? 8 : 6), infos.end)) {
    const wide = b[x.from] === 3 ? 4 : 2, at = x.from + 4;
    items.set(number(at, wide), { id: number(at, wide), type: text(b, at + wide + 2, at + wide + 6), hidden: !!(b[x.from + 3]! & 1), from: x.from, end: x.end });
  }
  // what is a piece, a small copy or an addition of another picture: not a picture of its own
  const parts = new Set<number>();
  if (links) for (const x of boxes(b, links.from + 4, links.end)) {
    const wide = b[links.from] ? 4 : 2, from = number(x.from, wide), n = v.getUint16(x.from + wide);
    if (x.name === 'dimg') for (let i = 0; i < n && x.from + wide + 2 + (i + 1) * wide <= x.end; i++) parts.add(number(x.from + wide + 2 + i * wide, wide));
    else if (x.name === 'thmb' || x.name === 'auxl') parts.add(from);
  }
  f.pages = [...items.values()].filter(i => /^(hvc1|grid|iden|iovl)$/.test(i.type) && !i.hidden && !parts.has(i.id)).length || 1;

  // the properties of the main picture; an addition says by its own words what it is
  const store = [...boxes(b, one('ipco', [...boxes(b, props.from, props.end)])?.from ?? 0, one('ipco', [...boxes(b, props.from, props.end)])?.end ?? 0)], own: Box[] = [];
  for (const x of boxes(b, props.from, props.end)) if (x.name === 'ipma') {
    const wide = b[x.from] ? 4 : 2, two = b[x.from + 3]! & 1;
    let at = x.from + 8;
    for (let left = v.getUint32(x.from + 4); left > 0 && at + wide < x.end; left--) {
      const id = number(at, wide), n = b[at + wide]!;
      at += wide + 1;
      for (let i = 0; i < n; i++, at += two ? 2 : 1) { const prop = store[(two ? v.getUint16(at) & 0x7fff : b[at]! & 0x7f) - 1]; if (prop && id === main && !own.includes(prop)) own.push(prop); }
    }
  }
  for (const x of own) {
    if (x.name === 'ispe') { f.width = v.getUint32(x.from + 4); f.height = v.getUint32(x.from + 8); }
    else if (x.name === 'pixi') f.deep = [...b.subarray(x.from + 5, x.end)].some(bits => bits > 8);
    else if (x.name === 'hvcC') f.deep ||= (b[x.from + 17]! & 7) > 0; // bits of the light, less 8
    else if (x.name === 'colr') {
      const kind = text(b, x.from, x.from + 4), words = text(b, x.from + 4, x.end);
      if (kind === 'nclx') { const primaries = v.getUint16(x.from + 4), curve = v.getUint16(x.from + 6); if (primaries === 12) f.p3 = true; else if (primaries === 9 || curve === 16 || curve === 18) f.shift = 'profile'; f.wide ||= primaries === 12 || primaries === 9; f.hdr ||= curve === 16 || curve === 18; }
      else if (isWide(words)) { f.wide = true; f.p3 = /Display P3/.test(words.replaceAll('\0', '')); f.shift = f.p3 ? '' : 'profile'; }
    }
  }
  // the order counts: crop, turn, mirror. libheif does them all, and here only the size and the fact are needed
  for (const x of own) {
    if (x.name === 'clap') { const [w, wn, h, hn] = [0, 4, 8, 12].map(i => v.getUint32(x.from + i)) as [number, number, number, number]; if (wn && hn) { f.width = Math.round(w / wn); f.height = Math.round(h / hn); } }
    else if (x.name === 'irot' && b[x.from]! & 3) { f.turn = 6; if (b[x.from]! & 1) [f.width, f.height] = [f.height, f.width]; }
    else if (x.name === 'imir') f.turn = 2;
  }
  for (const x of store) if (x.name === 'auxC') { const words = text(b, x.from + 4, x.end); if (/:alpha|auxid:1\0/.test(words)) f.alpha = true; else if (/hdrgainmap/i.test(words)) f.hdr = true; }
  if ([...items.values()].some(i => i.type === 'tmap')) f.hdr = true;

  // where the date, the place and the words stand
  if (!places) return;
  const kind = b[places.from]!, sizes = v.getUint16(places.from + 4), [offset, long, base, index] = [sizes >> 12, sizes >> 8 & 15, sizes >> 4 & 15, kind ? sizes & 15 : 0] as [number, number, number, number], wide = kind < 2 ? 2 : 4, turn = f.turn;
  let at = places.from + 6 + wide;
  for (let left = number(places.from + 6, wide); left > 0 && at < places.end; left--) {
    const id = number(at, wide), inside = kind ? v.getUint16(at + wide) & 15 : 0;
    at += wide + (kind ? 2 : 0) + 2;
    const start = number(at, base), n = v.getUint16(at + base);
    at += base + 2;
    const from = start + number(at + index, offset) + (inside === 1 ? one('idat')?.from ?? 0 : 0), end = from + number(at + index + offset, long), item = items.get(id), each = index + offset + long;
    if (at + n * each > places.end) { f.width = 0; return; } // it claims more than there is
    // libheif opens a file that ends too soon and leaves its last tiles empty. Here it is a broken one
    if (each && inside === 0) for (let i = 0; i < n; i++) if (start + number(at + i * each + index, offset) + number(at + i * each + index + offset, long) > b.length) { f.width = 0; return; }
    at += n * each;
    items.delete(id); // each one time, also when a broken file names it again and again
    if (item?.type === 'Exif') exif(b.subarray(from + 4 + v.getUint32(from), end), f);
    else if (item?.type === 'mime' && /rdf\+xml/.test(text(b, item.from, item.end))) xmp(text(b, from, end), f);
  }
  f.turn = turn; // the words of the camera about its turn are not asked: the boxes turn it
}
