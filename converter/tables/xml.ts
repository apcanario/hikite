// A small reader of the XML of an XLSX. A worker has no DOMParser. It knows the five named marks and the numbered ones, and nothing else:
// a file with a DOCTYPE is refused, so nothing can grow out of one short name, and nothing is fetched.
import { Refused } from './zip-read.ts';

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export const plain = (text: string) => text.includes('&') ? text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-z]+);/g, (all, n: string) => {
  if (n[0] !== '#') return Object.hasOwn(NAMED, n) ? NAMED[n]! : all;
  const code = n[1] === 'x' ? parseInt(n.slice(2), 16) : parseInt(n.slice(1), 10);
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
}) : text;

export interface Heard {
  open?(name: string, attributes: () => Record<string, string>): void;
  close?(name: string): void;
  text?(text: string): void;
}
// each pattern here starts at one place only, so a crafted tag costs no more than its length
/** Names come without their prefix (`x:row` is `row`); an attribute keeps it (`r:id`). Linear in the length of the file. */
export function walk(xml: string, heard: Heard): void {
  let at = 0;
  const need = (what: string, from: number) => { const i = xml.indexOf(what, from); if (i < 0) throw new Refused('broken'); return i; };
  while (at < xml.length) {
    const lt = xml.indexOf('<', at);
    if (lt < 0) break;
    if (lt > at) heard.text?.(plain(xml.slice(at, lt)));
    if (xml.startsWith('<!--', lt)) { at = need('-->', lt + 4) + 3; continue; }
    if (xml.startsWith('<![CDATA[', lt)) { const end = need(']]>', lt + 9); heard.text?.(xml.slice(lt + 9, end)); at = end + 3; continue; }
    if (xml.startsWith('<!', lt)) throw new Refused('broken');
    if (xml[lt + 1] === '?') { at = need('?>', lt + 2) + 2; continue; }
    // the end of the tag: a ">" inside quotes does not count
    let end = lt + 1, quote = '';
    for (; end < xml.length; end++) {
      const c = xml[end]!;
      if (quote) { if (c === quote) quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === '>') break;
    }
    if (end >= xml.length) throw new Refused('broken');
    at = end + 1;
    const closes = xml[lt + 1] === '/', empty = xml[end - 1] === '/';
    const body = xml.slice(lt + (closes ? 2 : 1), empty ? end - 1 : end);
    const space = body.search(/\s/), full = space < 0 ? body : body.slice(0, space), name = full.slice(full.indexOf(':') + 1);
    if (closes) { heard.close?.(name); continue; }
    heard.open?.(name, () => {
      const out: Record<string, string> = Object.create(null);
      if (space >= 0) for (const m of body.slice(space).matchAll(/\s([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) out[m[1]!] = plain(m[2] ?? m[3]!);
      return out;
    });
    if (empty) heard.close?.(name);
  }
}
