// A small reader of XML: what stands in a DOCX, and the page that mammoth gives. No page in here: it runs in a worker, where a browser has no reader of its own, and in a unit test.
// A file of a stranger: a list of own words (DOCTYPE) is refused, for it can grow without end, and so is a file that is too deep or too long.
export interface El { name: string; attrs: Record<string, string>; kids: Kid[] }
export type Kid = El | string;
export class BadXml extends Error {}
const DEEP = 400, MOST = 3_000_000;
const NAMES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\xa0' };
const plain = (text: string) => !text.includes('&') ? text : text.replace(/&(#x[\da-f]{1,6}|#\d{1,7}|\w{1,8});/gi, (all, word: string) => {
  if (word[0] !== '#') return NAMES[word] ?? all;
  const n = /^#x/i.test(word) ? parseInt(word.slice(2), 16) : +word.slice(1);
  return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n < 0xe000) ? String.fromCodePoint(n) : '';
});
export const isEl = (kid: Kid): kid is El => typeof kid !== 'string';
export const el = (name: string, attrs: Record<string, string> = {}, ...kids: Kid[]): El => ({ name, attrs, kids });

export function parse(text: string): El {
  const top = el(''), open = [top];
  let at = 0, many = 0;
  while (at < text.length) {
    const next = text.indexOf('<', at), here = open.at(-1)!;
    if (next !== at) { const words = plain(text.slice(at, next < 0 ? undefined : next)); if (here !== top) here.kids.push(words); else if (words.trim()) throw new BadXml('words outside'); }
    if (next < 0) break;
    const skip = (end: string) => { const to = text.indexOf(end, next); if (to < 0) throw new BadXml('cut'); return to; };
    if (text.startsWith('<!--', next)) { at = skip('-->') + 3; continue; }
    if (text.startsWith('<![CDATA[', next)) { const to = skip(']]>'); here.kids.push(text.slice(next + 9, to)); at = to + 3; continue; }
    if (text[next + 1] === '?') { at = skip('?>') + 2; continue; }
    if (text[next + 1] === '!') throw new BadXml('a list of own words');
    if (text[next + 1] === '/') { const to = skip('>'); if (open.length < 2 || text.slice(next + 2, to).trim() !== here.name) throw new BadXml('does not close'); open.pop(); at = to + 1; continue; }
    // a > can stand in the words of an attribute
    let to = next + 1, mark = '';
    for (; to < text.length; to++) { const c = text[to]!; if (mark) { if (c === mark) mark = ''; } else if (c === '"' || c === "'") mark = c; else if (c === '>') break; }
    if (to >= text.length) throw new BadXml('cut');
    const own = text[to - 1] === '/', body = text.slice(next + 1, own ? to - 1 : to), name = /^[^\s/]+/.exec(body)?.[0];
    if (!name) throw new BadXml('no name');
    const one = el(name);
    // from one to the next, and never back: a long name with no value would be read again from each of its letters
    const attr = /\s*([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/y;
    attr.lastIndex = name.length;
    for (let m; (m = attr.exec(body));) one.attrs[m[1]!] = plain(m[2] ?? m[3] ?? '');
    here.kids.push(one);
    if (++many > MOST) throw new BadXml('too long');
    if (!own) { open.push(one); if (open.length > DEEP) throw new BadXml('too deep'); }
    at = to + 1;
  }
  const root = top.kids.find(isEl);
  if (open.length > 1 || !root) throw new BadXml('cut');
  return root;
}
/** Words that are safe in XML and HTML. What XML cannot hold goes. */
export const safe = (text: string) => text.replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export function write(one: Kid): string {
  if (!isEl(one)) return safe(one);
  const parts = Object.entries(one.attrs).map(([k, v]) => ` ${k}="${safe(v)}"`).join('');
  return one.kids.length ? `<${one.name}${parts}>${one.kids.map(write).join('')}</${one.name}>` : `<${one.name}${parts}/>`;
}
/** All that stands under `one` with one of these names, in order. `skip`: does not look into these. */
export function* all(one: El, names: string[], skip: string[] = []): Generator<El> {
  for (const kid of one.kids) if (isEl(kid)) { if (names.includes(kid.name)) yield kid; if (!skip.includes(kid.name)) yield* all(kid, names, skip); }
}
export const child = (one: El | undefined, name: string): El | undefined => one?.kids.find((k): k is El => isEl(k) && k.name === name);
