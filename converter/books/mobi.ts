// A MOBI or AZW3 book: its reader (reader/) gives it as the files of an EPUB. book.ts reads those; `epubOf` packs them into a new EPUB, with what could run or call out taken out. No page in here.
import { tree, type HtmlParser, type Node } from '../../kit/html-read.ts';
import { el, write, type El, type Kid } from '../../kit/xml.ts';
import { zip } from '../../kit/zip.ts';
import { asHtml, MOST, NoBook, type Source, type Why } from './book.ts';

export type Reader = HtmlParser & Pick<typeof import('./reader/reader.js'), 'openMobi'>;

const REASONS: Record<string, Why> = { drm: 'drm', 'not-mobi': 'other', corrupt: 'broken', 'unsupported-compression': 'unsupported', large: 'large' };

/** All files of the EPUB that the book becomes. `clean`: for a new EPUB, not for reading, which counts what is taken out. */
async function files(file: Blob, reader: Reader, clean: boolean): Promise<Map<string, Uint8Array<ArrayBuffer>>> {
  const out = new Map<string, Uint8Array<ArrayBuffer>>(), text = new TextDecoder(), bytes = new TextEncoder();
  let sum = 0;
  try {
    const book = await reader.openMobi(file, clean ? { htmlToXhtml: html => xhtml(html, reader) } : {});
    for await (const { path, data } of book.entries()) {
      if ((sum += data.length) > MOST.all || data.length > MOST.one || out.size >= MOST.files) throw new NoBook('large');
      out.set(path, !clean ? data : /\.(xhtml|html|svg)$/i.test(path) && !path.endsWith('nav.xhtml') ? bytes.encode(/\.svg$/i.test(path) ? svg(text.decode(data), reader) : xhtml(text.decode(data), reader)) : /\.css$/i.test(path) ? bytes.encode(quietCss(text.decode(data))) : data);
    }
  } catch (e) {
    if (e instanceof NoBook || e instanceof RangeError) throw e;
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
const GONE = new Set('script noscript iframe frame frameset object embed applet base template'.split(' '));
const NAME = /^[A-Za-z_][\w.-]*$/;
const SPACES = { html: 'http://www.w3.org/1999/xhtml', epub: 'http://www.idpf.org/2007/ops', svg: 'http://www.w3.org/2000/svg', xlink: 'http://www.w3.org/1999/xlink', math: 'http://www.w3.org/1998/Math/MathML' };
const remote = (address: string) => /^\s*(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(address) && !/^\s*data:(?:image|font|application\/(?:x-)?font)/i.test(address);
/** A style sheet that asks for nothing outside the book. */
export const quietCss = (css: string) => css.replace(/\\/g, '\\\\').replace(/@import[^;]*;?/gi, '').replace(/url\(\s*(["']?)\s*(?:[a-z][a-z0-9+.-]*:|\/\/)(?!image|font)[^)]*\)/gi, 'none').replace(/\\\\/g, '\\');

function element(n: Node): Kid[] {
  if (n.nodeName === '#text') return [n.value!];
  const tag = n.tagName;
  if (!tag || GONE.has(tag)) return [];
  const kids = () => ((n.content ?? n).childNodes ?? []).flatMap(element);
  if (!NAME.test(tag)) return kids();
  const attrs: Record<string, string> = {};
  for (const a of n.attrs as { name: string; value: string; prefix?: string }[]) {
    const name = a.prefix ? `${a.prefix}:${a.name}` : a.name;
    if (!/^(?:(?:xml|xlink|epub):)?[A-Za-z_][\w.-]*$/.test(name) || /^on|^xmlns|^srcset$|^ping$/i.test(name)) continue;
    if (/(?:^|:)(?:href|src|poster|action|formaction|data|background)$/i.test(name)) {
      // a link that a person presses may lead to the web; nothing that loads by itself may
      if (tag === 'a' || tag === 'area' ? /^\s*(?:javascript|vbscript|data):/i.test(a.value) : remote(a.value)) continue;
    }
    attrs[name] = name === 'style' ? quietCss(a.value) : a.value;
  }
  if (tag === 'meta' && attrs['http-equiv'] || tag === 'link' && remote(attrs.href ?? '')) return [];
  if (tag === 'svg') Object.assign(attrs, { xmlns: SPACES.svg, 'xmlns:xlink': SPACES.xlink });
  if (tag === 'math') attrs.xmlns = SPACES.math;
  const inside = kids();
  return [el(tag, attrs, ...tag === 'style' ? inside.map(k => quietCss(k as string)) : inside)];
}
const find = (n: Node, tag: string): Node | undefined => n.tagName === tag ? n : (n.childNodes ?? []).reduce<Node | undefined>((found, k) => found ?? find(k, tag), undefined);

export function xhtml(code: string, parsers: HtmlParser): string {
  const [page] = element(find(tree(asHtml(code), parsers), 'html')!) as El[];
  Object.assign(page!.attrs, { xmlns: SPACES.html, 'xmlns:epub': SPACES.epub });
  return `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n${write(page!)}\n`;
}
/** A drawing of the book that is a file of its own. */
function svg(code: string, parsers: HtmlParser): string {
  const drawing = find(tree(asHtml(code), parsers), 'svg'), [one] = drawing ? element(drawing) : [];
  return `<?xml version="1.0" encoding="utf-8"?>\n${write(one ?? el('svg', { xmlns: SPACES.svg }))}\n`;
}
