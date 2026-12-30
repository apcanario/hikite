// A MOBI or AZW3 book: its reader (reader/) gives it as the files of an EPUB. book.ts reads those; `epubOf` packs them into a new EPUB, with what could run or call out taken out. No page in here.
import { NoText, type HtmlParser, type Node } from '../../kit/html-read.ts';
import { el, write, type El, type Kid } from '../../kit/xml.ts';
import { zip } from '../../kit/zip.ts';
import { finder, MOST, NoBook, pageOf, pictureData, type Source, type Why } from './book.ts';
import { local, quiet, written, type Own } from './css.ts';

export type Reader = HtmlParser & Pick<typeof import('./reader/reader.js'), 'openMobi'>;

const REASONS: Record<string, Why> = { drm: 'drm', 'not-mobi': 'other', corrupt: 'broken', 'unsupported-compression': 'unsupported', large: 'large' };

/** All files of the EPUB that the book becomes. `clean`: for a new EPUB, not for reading, which counts what is taken out. */
async function files(file: Blob, reader: Reader, clean: boolean): Promise<Map<string, Uint8Array<ArrayBuffer>>> {
  const out = new Map<string, Uint8Array<ArrayBuffer>>(), text = new TextDecoder(), bytes = new TextEncoder();
  let sum = 0;
  try {
    const book = await reader.openMobi(file, clean ? { htmlToXhtml: html => xhtml(html, reader) } : {});
    for await (const { path, data } of book.entries()) {
      if (out.size >= MOST.files) throw new NoBook('parts');
      if ((sum += data.length) > MOST.all || data.length > MOST.one) throw new NoBook('large');
      out.set(path, data);
    }
    if (!clean) return out;
    // only now are all files of the book known, and with them which address leads to one
    const find = finder({ names: [...out.keys()] });
    for (const [path, data] of out) {
      const own = ownIn(find, path);
      if (/\.(xhtml|html|htm)$/i.test(path)) out.set(path, bytes.encode(xhtml(text.decode(data), reader, own)));
      else if (/\.svg$/i.test(path)) out.set(path, bytes.encode(svg(text.decode(data), reader, own)));
      else if (/\.css$/i.test(path)) out.set(path, bytes.encode(quietCss(text.decode(data), own)));
    }
  } catch (e) {
    if (e instanceof NoBook || e instanceof NoText || e instanceof RangeError) throw e;
    throw new NoBook(REASONS[(e as { reason?: string }).reason ?? ''] ?? 'broken');
  }
  return out;
}
export async function mobiSource(file: Blob, reader: Reader): Promise<Source> {
  const all = await files(file, reader, false);
  return { names: [...all.keys()], read: async name => all.get(name) ?? null };
}
export async function epubOf(file: Blob, reader: Reader): Promise<Blob> {
  const all = await files(file, reader, true);
  return new Blob([await zip([...all].map(([name, data]) => ({ name, data: new Blob([data]) })))], { type: 'application/epub+zip' });
}

// ---- a page of the new EPUB: good XML, with nothing that runs or calls out
const GONE = new Set('script noscript iframe frame frameset embed applet base template animate animatecolor animatemotion animatetransform set discard'.split(' '));
const NAME = /^[A-Za-z_][\w.-]*$/;
const SPACES = { html: 'http://www.w3.org/1999/xhtml', epub: 'http://www.idpf.org/2007/ops', svg: 'http://www.w3.org/2000/svg', xlink: 'http://www.w3.org/1999/xlink', math: 'http://www.w3.org/1998/Math/MathML' };
/** An address of the file at `from` that leads to a file of the book, to a place in this one, or is the data of a picture or a typeface. */
const ownIn = (find: ReturnType<typeof finder>, from: string): Own => address => local(address) && (/^ *data:/i.test(address) || find(from, address.trim()) !== null);
/** A style sheet that asks for nothing outside the book. */
export const quietCss = (css: string, own: Own = local) => quiet(css, own).css;
/** Attributes of a drawing that are read as CSS. */
const STYLED = /^(?:style|fill|stroke|filter|mask|clip-path|marker(?:-start|-mid|-end)?|cursor|color-profile)$/i;

function element(n: Node, own: Own): Kid[] {
  if (n.nodeName === '#text') return [n.value!];
  const tag = n.tagName;
  if (!tag || GONE.has(tag.toLowerCase())) return [];
  const kids = () => ((n.content ?? n).childNodes ?? []).flatMap(k => element(k, own));
  if (!NAME.test(tag)) return kids();
  const attrs: Record<string, string> = {};
  for (const a of n.attrs as { name: string; value: string; prefix?: string }[]) {
    const name = a.prefix ? `${a.prefix}:${a.name}` : a.name, value = written(a.value);
    if (!/^(?:(?:xml|xlink|epub):)?[A-Za-z_][\w.-]*$/.test(name) || /^on|^xmlns|srcset$|^ping$|^xml:base$/i.test(name)) continue;
    if (/(?:^|:)(?:href|src|poster|action|formaction|data|background)$/i.test(name)) {
      // a link that a person presses may lead to the web; nothing that loads by itself may
      if (tag === 'a' || tag === 'area' ? /^(?!https?:|mailto:|tel:)[a-z][a-z0-9+.-]*:/i.test(value.replace(/[\0-\x20]/g, '')) : !own(value)) continue;
    }
    attrs[name] = STYLED.test(name) ? quietCss(value, own) : value;
  }
  if (tag === 'meta' && attrs['http-equiv'] || tag === 'link' && attrs.href === undefined) return [];
  // an object stays when it shows a picture of the book, with the words that stand in its place; of any other one only those words stay
  if (tag === 'object') { delete attrs.classid; delete attrs.codebase; if (!pictureData(attrs.data)) return kids(); }
  if (tag === 'svg') Object.assign(attrs, { xmlns: SPACES.svg, 'xmlns:xlink': SPACES.xlink });
  if (tag === 'math') attrs.xmlns = SPACES.math;
  const inside = kids();
  return [el(tag, attrs, ...tag === 'style' ? [quietCss(inside.filter(k => typeof k === 'string').join(''), own)] : inside)];
}
const find = (n: Node, tag: string): Node | undefined => n.tagName === tag ? n : (n.childNodes ?? []).reduce<Node | undefined>((found, k) => found ?? find(k, tag), undefined);

export function xhtml(code: string, parsers: HtmlParser, own: Own = local): string {
  const [page] = element(find(pageOf(code, parsers), 'html')!, own) as El[];
  Object.assign(page!.attrs, { xmlns: SPACES.html, 'xmlns:epub': SPACES.epub });
  return `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n${write(page!)}\n`;
}
/** A drawing of the book that is a file of its own. */
function svg(code: string, parsers: HtmlParser, own: Own): string {
  const drawing = find(pageOf(code, parsers), 'svg'), [one] = drawing ? element(drawing, own) : [];
  return `<?xml version="1.0" encoding="utf-8"?>\n${write(one ?? el('svg', { xmlns: SPACES.svg }))}\n`;
}
