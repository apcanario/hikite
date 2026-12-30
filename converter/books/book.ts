// Reads the files of an EPUB into one text of kit/doc.ts: the chapters in the order of the spine, joined into one tree, so that a link from one chapter to another
// still leads there. A MOBI book comes here too, as the files that its reader makes (mobi.ts). No page in here: nothing of a file is run, and no address in it is fetched.
import { count, decode, fromTree, NoText, tree, type Facts as TreeFacts, type HtmlParser, type LookAt, type Node } from '../../kit/html-read.ts';
import type { Doc } from '../../kit/doc.ts';
import { isEl, parse as parseXml, type El } from '../../kit/xml.ts';
import { BadZip, openZip } from '../../kit/zip-read.ts';

export type Why = 'empty' | 'other' | 'broken' | 'drm' | 'large' | 'deep' | 'table' | 'bare' | 'unsupported';
export class NoBook extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }

export type From = 'epub' | 'mobi';
export interface Facts extends TreeFacts<From> {
  /** Chapters with mistakes in their code; chapters that could not be read at all; pages that stand in no order of the book; other editions in the same file. */
  faulty: number; unread: number; aside: number; editions: number;
  /** The book has a list of chapters that is no page of it; places words on fixed pages; has sound that reads along. How many small readings stand above words. */
  contents: boolean; fixed: boolean; sound: boolean; ruby: number;
}
export interface Book { doc: Doc; facts: Facts }

/** The files of a book, by their names. */
export interface Source { names: string[]; read(name: string): Promise<Uint8Array<ArrayBuffer> | null> }

/** Bytes of one file and of all that come out of a book; files in it; bytes and tags of all chapters; pictures. */
export const MOST = { one: 64 * 2 ** 20, all: 384 * 2 ** 20, files: 10_000, text: 30 * 2 ** 20, tags: 600_000, pictures: 2000 };

export async function zipSource(file: Blob, limits = MOST): Promise<Source> {
  const open = await openZip(file, limits).catch(asked);
  return { names: open.names, read: name => open.read(name).catch(asked) };
}
const asked = (e: unknown): never => { throw e instanceof BadZip ? new NoBook(e.why === 'locked' ? 'drm' : e.why) : e; };

// ---- the XML of the book: its package and its lists
const local = (name: string) => name.slice(name.indexOf(':') + 1);
function* under(one: El, name: string): Generator<El> { for (const kid of one.kids) if (isEl(kid)) { if (local(kid.name) === name) yield kid; yield* under(kid, name); } }
const first = (one: El, name: string) => under(one, name).next().value as El | undefined;
const textIn = (one: El): string => one.kids.map(k => isEl(k) ? textIn(k) : k).join('');
/** A DOCTYPE with no own words is taken out; one with own words stays, and the reader refuses it. */
const xml = (bytes: Uint8Array) => parseXml(decode(bytes, 'html', 'a.xhtml').replace(/^\ufeff/, '').replace(/<!DOCTYPE[^[<>]*>/i, ''));

/** `href` of a file at `from`, as a name of the book. */
export function resolve(from: string, href: string): string {
  const path = href.replace(/[#?].*$/s, ''), parts = path.startsWith('/') ? [] : from.split('/').slice(0, -1);
  for (const part of path.split('/')) if (part === '..') parts.pop(); else if (part && part !== '.') parts.push(part);
  return parts.join('/');
}
const decoded = (text: string) => { try { return decodeURIComponent(text); } catch { return text; } };
/** Finds a name of the book: as it stands, with %20 read, and with other cases of letters. */
function finder(source: Source): (from: string, href: string) => string | null {
  const exact = new Set(source.names), lower = new Map<string, string>();
  for (const n of source.names) if (!lower.has(n.toLowerCase())) lower.set(n.toLowerCase(), n);
  return (from, href) => {
    const clean = href.replace(/[#?].*$/s, '');
    if (!clean) return from;
    for (const way of [resolve(from, decoded(clean)), resolve(from, clean)]) if (exact.has(way)) return way;
    return lower.get(resolve(from, decoded(clean)).toLowerCase()) ?? null;
  };
}

// ---- copy protection
/** A font that is only mixed up, so that it is not taken out of the book: that is no copy protection. */
const MIXED = new Set(['http://www.idpf.org/2008/embedding', 'http://ns.adobe.com/pdf/enc#RC']);
async function protectedBook(source: Source, find: ReturnType<typeof finder>): Promise<void> {
  if (find('', 'META-INF/sinf.xml')) throw new NoBook('drm');
  const at = find('', 'META-INF/encryption.xml');
  if (!at) return;
  let all: El[];
  try { all = [...under(xml((await source.read(at))!), 'EncryptedData')]; } catch (e) { throw e instanceof NoBook ? e : new NoBook('drm'); }
  for (const one of all) {
    const way = first(one, 'EncryptionMethod')?.attrs.Algorithm ?? '', what = first(one, 'CipherReference')?.attrs.URI ?? '';
    if (!MIXED.has(way) || !/\.(otf|ttf|ttc|woff2?|dfont)$/i.test(decoded(what))) throw new NoBook('drm');
  }
}

// ---- the package
interface Item { id: string; path: string | null; type: string; props: string[] }
interface Package { title: string; spine: (Item | undefined)[]; items: Item[]; nav: Item | undefined; cover: Item | undefined; fixed: boolean; editions: number }

async function packageOf(source: Source, find: ReturnType<typeof finder>): Promise<Package> {
  const box = find('', 'META-INF/container.xml');
  let paths: string[] = [];
  if (box) try { paths = [...under(xml((await source.read(box))!), 'rootfile')].flatMap(r => find('', r.attrs['full-path'] ?? '') ?? []); } catch (e) { if (e instanceof NoBook) throw e; }
  if (!paths.length) paths = source.names.filter(n => /\.opf$/i.test(n));
  const at = paths[0];
  if (!at) throw new NoBook('other');
  let top: El;
  try { top = xml((await source.read(at))!); } catch (e) { throw e instanceof NoBook ? e : new NoBook('broken'); }
  const items: Item[] = [...under(top, 'manifest')].flatMap(m => [...under(m, 'item')]).map(i => ({ id: i.attrs.id ?? '', path: find(at, i.attrs.href ?? ''), type: (i.attrs['media-type'] ?? '').toLowerCase(), props: (i.attrs.properties ?? '').split(/\s+/) }));
  const byId = new Map(items.map(i => [i.id, i])), spine = first(top, 'spine');
  if (!spine) throw new NoBook('broken');
  const refs = [...under(spine, 'itemref')];
  // what is not "linear" is an aside, as a note that opens by itself: it comes after the rest
  const order = [...refs.filter(r => r.attrs.linear !== 'no'), ...refs.filter(r => r.attrs.linear === 'no')];
  const metas = [...under(top, 'meta')], coverId = metas.find(m => m.attrs.name === 'cover')?.attrs.content;
  const title = textIn(first(top, 'title') ?? { name: '', attrs: {}, kids: [] }).replace(/\s+/g, ' ').trim();
  return {
    title, items,
    spine: [...new Set(order.map(r => byId.get(r.attrs.idref ?? '') ?? r.attrs.idref ?? ''))].map(i => typeof i === 'string' ? undefined : i),
    nav: items.find(i => i.props.includes('nav')) ?? byId.get(spine.attrs.toc ?? '') ?? items.find(i => i.type === 'application/x-dtbncx+xml'),
    cover: items.find(i => i.props.includes('cover-image')) ?? (coverId ? byId.get(coverId) : undefined),
    fixed: metas.some(m => m.attrs.property === 'rendition:layout' && textIn(m).trim() === 'pre-paginated' || m.attrs.name === 'fixed-layout' && m.attrs.content === 'true') || refs.some(r => /layout-pre-paginated/.test(r.attrs.properties ?? '')),
    editions: paths.length - 1,
  };
}

// ---- the code of a chapter, as XML writes it, made ready for a reader of HTML
const VOID = new Set('area base br col embed hr img input link meta source track wbr param'.split(' '));
const RAW = new Set('script style textarea title xmp iframe noembed noframes noscript plaintext'.split(' '));
const TAG = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[([\s\S]*?)(?:\]\]>|$)|<[!?][^>]*>|<(\/?)([A-Za-z][^\s/<>]*)((?:[^<>"']|"[^"<]*"|'[^'<]*')*)>/g;
const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** `<title/>` would swallow the page for a reader of HTML, as `<div/>` and `<a/>` would take what follows as their own. CDATA is words. A tag of the kind that reads no tags, with no end, goes. */
export function asHtml(code: string): string {
  /** The place of the last end tag of each name. */
  const ends = new Map<string, number>();
  for (const found of code.matchAll(/<\/([A-Za-z]+)(?=[\s/>])/g)) ends.set(found[1]!.toLowerCase(), found.index);
  return code.replace(TAG, (all, cdata: string | undefined, slash: string | undefined, name: string | undefined, rest: string | undefined, at: number) => {
    if (cdata !== undefined) return escaped(cdata);
    if (name === undefined) return all.startsWith('<!--') ? (all.endsWith('-->') ? all : '') : '';
    const tag = name.toLowerCase(), own = rest!.trimEnd().endsWith('/');
    // a page break of a MOBI book stands between two lines
    if (tag === 'mbp:pagebreak' || tag === 'pagebreak') return slash ? '' : '<div></div>';
    if (!slash && RAW.has(tag) && !own && !((ends.get(tag) ?? -1) > at)) return '';
    return !slash && own && !VOID.has(tag) ? `<${name}${rest!.trimEnd().slice(0, -1)}></${name}>` : all;
  });
}

const attr = (n: Node, name: string) => n.attrs?.find(a => a.name === name)?.value;
const element = (tagName: string, attrs: { name: string; value: string }[] = [], childNodes: Node[] = []): Node => ({ nodeName: tagName, tagName, attrs, childNodes });
const words = (value: string): Node => ({ nodeName: '#text', value });
const kids = (n: Node) => (n.content ?? n).childNodes ?? [];
const allWords = (n: Node): string => n.nodeName === '#text' ? n.value! : kids(n).map(allWords).join('');
/** The pictures of a drawing (SVG), as many covers have them: an `<image>` in a wrapper. */
function imagesIn(n: Node, out: Node[] = []): Node[] {
  for (const k of kids(n)) if (k.tagName === 'image') out.push(element('img', [{ name: 'src', value: attr(k, 'href') ?? '' }, { name: 'alt', value: '' }])); else imagesIn(k, out);
  return out;
}

export async function readBook(source: Source, from: From, parsers: HtmlParser, lookAt: LookAt): Promise<Book> {
  const find = finder(source);
  await protectedBook(source, find);
  const pack = await packageOf(source, find);
  const facts: Facts = {
    from, words: 0, pictures: 0, outside: [], away: 0, kinds: {}, broken: 0, links: 0, inner: 0, scripts: 0, hidden: 0, frames: 0, drawings: 0, fields: 0, formulas: 0, front: false, code: false, joined: false, tables: 0, under: false, boxed: false, letters: 0, drawn: [], missing: [], numbers: 0, aligned: false, inCode: 0, unused: 0,
    faulty: 0, unread: 0, aside: 0, editions: pack.editions, contents: false, fixed: pack.fixed, sound: pack.items.some(i => i.type === 'application/smil+xml'), ruby: 0,
  };
  const chapterAt = new Map<string, number>();
  for (const [k, item] of pack.spine.entries()) if (item?.path && !chapterAt.has(item.path)) chapterAt.set(item.path, k);
  const id = (k: number, name: string) => `f${k}:${name}`;
  /** Each picture that a chapter shows: its name here, and the name of the file. */
  const shown = new Map<string, string>();
  const picture = (path: string) => { const own = `book:${encodeURIComponent(path)}`; shown.set(own, path); return own; };
  let bytes = 0, tags = 0;

  /** Names of places get the number of their chapter, and each address is turned into one of this one text. */
  function ready(n: Node, path: string, k: number): Node {
    if (n.nodeName === '#text') return n;
    const tag = n.tagName;
    if (!tag) return n;
    if (++tags > MOST.tags) throw new NoBook('large');
    if (tag === 'svg') {
      const images = imagesIn(n);
      if (images.length) {
        const rest = allWords(n).trim() ? [element('svg')] : [];
        return element('span', [], [...images.map(i => ready(i, path, k)), ...rest]);
      }
    }
    // the small reading above words stands after them, in brackets
    if (tag === 'ruby') {
      const out: Node[] = [];
      for (const kid of kids(n)) {
        if (kid.tagName === 'rp') continue;
        if (kid.tagName === 'rt' || kid.tagName === 'rtc') { const said = allWords(kid).trim(); if (said) { facts.ruby++; out.push(words(`(${said})`)); } } else out.push(ready(kid, path, k));
      }
      return element('span', (n.attrs ?? []).map(a => a.name === 'id' ? { name: 'id', value: id(k, a.value) } : a), out);
    }
    const note = /\b(foot|end|rear)note\b/.test(attr(n, 'epub:type') ?? attr(n, 'type') ?? '') || /^doc-(foot|end)note$/.test(attr(n, 'role') ?? '');
    const attrs = (n.attrs ?? []).flatMap(a => {
      // a note that a reading app opens by itself is hidden on its page: here it stays
      if (note && a.name === 'hidden') return [];
      if (a.name === 'id' || tag === 'a' && a.name === 'name') return [{ name: a.name, value: id(k, a.value) }];
      if (tag === 'a' && a.name === 'href') {
        const [, way = '', place = ''] = /^([^#]*)(?:#(.*))?$/s.exec(a.value.trim()) ?? [];
        if (/^[a-z][a-z0-9+.-]*:/i.test(way) || way.startsWith('//')) return [a];
        const to = way ? find(path, way) : path, chapter = to === path ? k : chapterAt.get(to ?? '');
        return [{ name: 'href', value: chapter === undefined ? a.value : `#${encodeURIComponent(id(chapter, decoded(place)))}` }];
      }
      if (tag === 'img' && a.name === 'src' && !/^\s*(data:|[a-z][a-z0-9+.-]*:|\/\/)/i.test(a.value)) {
        const to = find(path, a.value.trim());
        return [{ name: 'src', value: to ? picture(to) : a.value }];
      }
      return [a];
    });
    return { nodeName: n.nodeName, tagName: tag, attrs, childNodes: kids(n).map(kid => ready(kid, path, k)) };
  }

  const chapters: Node[] = [];
  for (const [k, item] of pack.spine.entries()) {
    const path = item?.path;
    if (!item || !path) { facts.unread++; continue; }
    if (item.type.startsWith('image/') && item.type !== 'image/svg+xml') { chapters.push(element('div', [{ name: 'id', value: id(k, '') }], [element('img', [{ name: 'src', value: picture(path) }, { name: 'alt', value: '' }])])); continue; }
    let data: Uint8Array<ArrayBuffer> | null = null;
    try { data = await source.read(path); } catch (e) { if (!(e instanceof NoBook) || e.why !== 'broken') throw e; }
    if (!data) { facts.unread++; continue; }
    if ((bytes += data.length) > MOST.text) throw new NoBook('large');
    const code = decode(data, 'html', path).replace(/^\ufeff/, '');
    if (code.includes('\0')) { facts.unread++; continue; }
    if (item.type === 'application/xhtml+xml') try { parseXml(code.replace(/<!DOCTYPE[^[<>]*>/i, '')); } catch { facts.faulty++; }
    facts.letters += code.match(/\ufffd/g)?.length ?? 0;
    const root = kids(tree(asHtml(code), parsers));
    chapters.push(element('div', [{ name: 'id', value: id(k, '') }], root.map(n => ready(n, path, k))));
  }

  // a cover that no page shows comes first
  const cover = pack.cover?.path;
  if (cover && pack.cover!.type.startsWith('image/') && ![...shown.values()].includes(cover)) chapters.unshift(element('div', [], [element('img', [{ name: 'src', value: picture(cover) }, { name: 'alt', value: '' }])]));

  // the list of chapters of a reading app, and pages in no order of the book
  const inSpine = new Set(pack.spine.map(i => i?.path));
  facts.contents = !!pack.nav?.path && !inSpine.has(pack.nav.path);
  for (const item of pack.items) if (item.type === 'application/xhtml+xml' && item.path && !inSpine.has(item.path) && item !== pack.nav) {
    const data = await source.read(item.path).catch(() => null);
    if (data && decode(data, 'html', item.path).replace(/^[\s\S]*<body[^>]*>|<[^<>]*>/gi, ' ').trim()) facts.aside++;
  }

  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  for (const [own, path] of shown) { const data = await source.read(path).catch(e => { if (e instanceof NoBook && e.why === 'broken') return null; throw e; }); held.set(own, data?.length ? data : new Uint8Array(1)); }
  const doc = await fromTree(element('body', [], chapters), facts, lookAt, { picture: src => held.get(src) ?? null, most: MOST.pictures });
  doc.title = pack.title || doc.title;
  count(doc, facts);
  return { doc, facts };
}

/** What a reader of a stranger's file can throw, in words of this tool. */
export const why = (e: unknown): Why | null => e instanceof NoBook ? e.why : e instanceof NoText ? (e.why === 'binary' ? 'broken' : e.why) : e instanceof RangeError ? 'large' : null;