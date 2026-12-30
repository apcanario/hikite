// Reads Markdown or HTML into a text of kit/doc.ts. Markdown goes through HTML, so that there is one way in and one gate: only words, safe addresses
// (safeLink) and pictures that are in the file come through. Nothing of the file is run, and no address in it is fetched. No page in here.
import { everything, letters, safeLink, wordsOf, type Block, type Cell, type Doc, type Inline, type Look, type Picture } from '../../kit/doc.ts';
import type { MarkdownIt, Node } from './parsers/parsers.js';

export type Parsers = typeof import('./parsers/parsers.js');
export type LookAt = (data: Uint8Array<ArrayBuffer>) => Promise<Picture | { not: string }>;
export type From = 'html' | 'md';
export type Why = 'empty' | 'binary' | 'large' | 'deep' | 'table' | 'bare';
export class NoText extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }

/** Bytes of a file; tags that are open in one another; tags in all; places of one table; tables in one another; pictures. */
export const LIMITS = { md: 4 * 2 ** 20, html: 20 * 2 ** 20, deep: 200, tags: 150_000, wide: 200, places: 50_000, tables: 10, pictures: 300 };

/** What a person must know of this file before the work. The numbers say how many. */
export interface Facts {
  from: From; words: number; pictures: number;
  /** The names of pictures that are not in the file, the end of each address: the first ones. And how many there are. */
  outside: string[]; away: number; kinds: Record<string, number>; broken: number;
  links: number; inner: number; scripts: number; hidden: number; frames: number; drawings: number; fields: number; formulas: number;
  front: boolean; code: boolean; joined: boolean; tables: number; under: boolean; boxed: boolean;
  /** Letters that the file has in a form that could not be read. */
  letters: number;
  drawn: string[]; missing: string[];
}
export interface Read { doc: Doc; facts: Facts }

// ---- the bytes become text
export function decode(bytes: Uint8Array, from: From): string {
  const as = (label: string, fatal = false) => new TextDecoder(label, { fatal }).decode(bytes);
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return as('utf-8');
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return as('utf-16le');
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return as('utf-16be');
  // UTF-16 with no mark: every second byte of a text in Latin letters is 0
  const start = bytes.subarray(0, 400), zeros = [0, 1].map(side => start.filter((b, i) => i % 2 === side && !b).length);
  if (start.length > 3 && Math.max(...zeros) > start.length / 5 && Math.min(...zeros) === 0) return as(zeros[1]! > zeros[0]! ? 'utf-16le' : 'utf-16be');
  if (from === 'html') {
    const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4096)), said = /<meta\s[^<>]{0,200}?charset\s*=\s*["']?\s*([\w.:-]{2,40})/i.exec(head)?.[1];
    // a page that says UTF-16 and has no zeros is none
    if (said && !/^utf-?16/i.test(said)) try { return as(said); } catch { /* a name that no browser knows */ }
  }
  try { return as('utf-8', true); } catch { return as('windows-1252'); }
}
/** By the end of the name, and by the first bytes when the name says nothing or says Markdown of a whole page. */
export function fromOf(name: string, start: string): From {
  if (/\.(x?html?)$/i.test(name) || /^\ufeff?\s*(<\?xml[^>]{0,200}>\s*)?(<!--[\s\S]{0,500}?-->\s*)?<(!doctype html|html[\s>])/i.test(start)) return 'html';
  return 'md';
}

// ---- Markdown becomes HTML
const RAW = ['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes'];
const INLINE = new RegExp(`^</?(${RAW.join('|')}|plaintext)\\b`, 'i');
/** A tag that takes all that follows as its own (`<script>` with no end) would swallow the rest of the text: it stands there as words. */
function closed(html: string): string {
  let out = html.replace(/<(?=\/?plaintext\b)/gi, '&lt;');
  for (const tag of RAW) {
    const open = out.match(new RegExp(`<${tag}(?=[\\s/>])`, 'gi'))?.length ?? 0, shut = out.match(new RegExp(`</${tag}(?=[\\s/>])`, 'gi'))?.length ?? 0;
    if (open > shut) out = out.replace(new RegExp(`<(?=/?${tag}(?=[\\s/>]))`, 'gi'), '&lt;');
  }
  // the same for a note with no end: all that follows would be hidden in it
  const note = out.lastIndexOf('<!--');
  return note > out.lastIndexOf('-->') ? `${out.slice(0, note)}&lt;${out.slice(note + 1)}` : out;
}
export function markdownHtml(text: string, { markdownit, footnote }: Pick<Parsers, 'markdownit' | 'footnote'>): string {
  const md: MarkdownIt = markdownit('default', { html: true }).use(footnote), rules = md.renderer.rules, env = {};
  // in a line such a tag stands there as words, as GitHub shows it
  rules.html_inline = (t, i) => INLINE.test(t[i]!.content) && !/^<script><\/script>$/.test(t[i]!.content) ? t[i]!.content.replace(/</g, '&lt;') : t[i]!.content;
  rules.html_block = (t, i) => closed(t[i]!.content);
  rules.footnote_ref = (t, i) => `<x-note n="${t[i]!.meta.id}"></x-note>`;
  rules.footnote_block_open = () => '<x-notes>'; rules.footnote_block_close = () => '</x-notes>';
  rules.footnote_open = (t, i) => `<x-body n="${t[i]!.meta.id}">`; rules.footnote_close = () => '</x-body>';
  rules.footnote_anchor = () => '';
  const tokens = md.parse(text, env);
  // a tag of this kind with its end in the same line is no word of the text: it goes with what stands between them, as in a block
  for (const { children } of tokens) if (children) {
    const name = (at: number) => children[at]!.type === 'html_inline' ? INLINE.exec(children[at]!.content) : null;
    const ends = new Map<string, number[]>();
    for (let i = children.length - 1; i >= 0; i--) { const tag = name(i); if (tag?.[0][1] === '/') ends.set(tag[1]!.toLowerCase(), [...ends.get(tag[1]!.toLowerCase()) ?? [], i]); }
    for (let i = 0; i < children.length; i++) {
      const tag = name(i);
      if (!tag || tag[0][1] === '/') continue;
      const own = ends.get(tag[1]!.toLowerCase());
      while (own?.length && own.at(-1)! < i) own.pop();
      const end = own?.pop();
      if (end === undefined) continue;
      children[i]!.content = tag[1]!.toLowerCase() === 'script' ? '<script></script>' : '<x-part></x-part>';
      for (let k = i + 1; k <= end; k++) { children[k]!.type = 'html_inline'; children[k]!.content = '<!---->'; }
      i = end;
    }
  }
  // at 100 the reader leaves words out with no sign of it
  if (tokens.some(t => t.level >= 90)) throw new NoText('deep');
  return md.renderer.render(tokens, md.options, env);
}
/** The lines between --- at the top, as many programs for notes and pages write them. */
export function frontMatter(text: string): { rest: string; title: string } | null {
  const found = /^(---|\+\+\+)[ \t]*\r?\n(?=["']?[\w.-]+["']?[ \t]*[:=])([\s\S]*?)\r?\n\1[ \t]*(?:\r?\n|$)/.exec(text);
  if (!found) return null;
  const title = /^title[ \t]*[:=][ \t]*(.*)$/mi.exec(found[2]!)?.[1]?.trim().replace(/^(["'])(.*)\1$/, '$2') ?? '';
  return { rest: text.slice(found[0].length), title };
}

// ---- HTML becomes a tree, and no tree that is too large
export function tree(html: string, { parse, defaultTreeAdapter }: Pick<Parsers, 'parse' | 'defaultTreeAdapter'>): Node {
  let open = 0, many = 0;
  const own = defaultTreeAdapter as Record<string, (...all: unknown[]) => unknown>;
  const treeAdapter = {
    ...own,
    createElement: (...all: unknown[]) => { if (++many > LIMITS.tags) throw new NoText('large'); return own.createElement!(...all); },
    // tags that are open in one another, also those that the reader opens again by itself: the time grows with their square
    onItemPush: () => { if (++open > LIMITS.deep) throw new NoText('deep'); },
    onItemPop: () => { open--; },
  };
  return parse(html, { treeAdapter, scriptingEnabled: false });
}

// ---- the tree becomes a text
const SPACES = /[\t\n\f\r ]+/g;
const BLOCKS = new Set('address article aside body center details dialog div fieldset figcaption figure footer form header html main nav p section summary hgroup menu dir'.split(' '));
const LOOKS: Record<string, Look> = { strong: { bold: true }, b: { bold: true }, em: { italic: true }, i: { italic: true }, cite: { italic: true }, var: { italic: true }, u: { under: true }, ins: { under: true }, s: { strike: true }, strike: { strike: true }, del: { strike: true }, sup: { sup: true }, sub: { sub: true }, code: { code: true }, kbd: { code: true }, samp: { code: true }, tt: { code: true } };
const attr = (n: Node, name: string) => n.attrs?.find(a => a.name === name)?.value;
const kids = (n: Node) => (n.content ?? n).childNodes ?? [];
const textOf = (n: Node): string => n.nodeName === '#text' ? n.value! : n.tagName === 'br' ? '\n' : ['script', 'style', 'template'].includes(n.tagName ?? '') ? '' : kids(n).map(textOf).join('');
const slug = (words: string) => words.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
/** The name at the end of an address, for a person to know the picture by. */
const short = (address: string) => { const name = address.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop() || address; return name.length > 40 ? `${name.slice(0, 39)}…` : name; };

/** Words beside each other, with one space between them and none at the ends of a line. */
function tidy(line: Inline[]): Inline[] {
  const out: Inline[] = [];
  let space = true; // at the start of a line
  const trim = () => {
    for (let i = out.length - 1; i >= 0; i--) {
      const one = out[i]!;
      if (one.is === 'anchor') continue;
      if (one.is !== 'text') return;
      one.text = one.text.replace(/ +$/, '');
      if (one.text) return;
      out.splice(i, 1);
    }
  };
  for (const i of line) {
    if (i.is === 'text') {
      const text: string = space ? i.text.replace(/^ +/, '') : i.text;
      if (!text) continue;
      out.push({ ...i, text }); space = text.endsWith(' ');
    } else if (i.is === 'break') { trim(); out.push(i); space = true; } else { out.push(i); if (i.is !== 'anchor') space = false; }
  }
  trim();
  while (out.at(-1)?.is === 'break') out.pop();
  return out;
}

interface To { out: Block[]; line: Inline[] }
/** In a line of a list; `task`: its first words can be a box of a thing to do, as Markdown writes it. */
type More = { li?: boolean; task?: boolean };
/** A picture that is named but not yet looked at: `hold` keeps its place in the line. */
type Wanted = { src: string; hold: Inline; alt: string; look: Look; wide?: number };

export async function fromTree(root: Node, facts: Facts, lookAt: LookAt): Promise<Doc> {
  /** The places in the file that a link leads to, each with a name of hikite's own: no name of the file goes on. */
  const asked = new Map<string, string>(), found = new Set<string>(), slugs = new Map<string, number>();
  const notes: Block[][] = [], noteAt = new Map<string, number>(), wanted: Wanted[] = [];
  let title = '', tableDeep = 0;
  const fragment = (href: string) => { try { return decodeURIComponent(href.slice(1)); } catch { return href.slice(1); } };
  (function look(n: Node) {
    if (n.tagName === 'title' && !title) title = textOf(n).replace(SPACES, ' ').trim();
    const href = n.tagName === 'a' ? attr(n, 'href') : undefined;
    if (href && href.length > 1 && href[0] === '#' && !asked.has(fragment(href))) asked.set(fragment(href), `a${asked.size + 1}`);
    for (const k of kids(n)) look(k);
  })(root);

  const flush = (to: To) => {
    const line = tidy(to.line);
    to.line = [];
    if (line.length) to.out.push({ is: 'text', text: line });
  };
  const inside = (n: Node, look: Look, more?: More): Block[] => {
    const to: To = { out: [], line: [] };
    for (const k of kids(n)) visit(k, to, look, more);
    flush(to);
    return to.out;
  };
  const anchor = (to: To, name: string | undefined) => {
    const own = name === undefined ? undefined : asked.get(name);
    if (own && !found.has(own)) { found.add(own); to.line.push({ is: 'anchor', id: own }); }
  };
  const words = (to: To, text: string, look: Look) => {
    if (text) to.line.push({ is: 'text', text, ...look });
  };
  function visit(n: Node, to: To, look: Look, more: More = {}): void {
    if (n.nodeName === '#text') {
      let text: string = n.value!.replace(SPACES, ' ');
      // a list of things to do, as GitHub writes it
      const task = more.task && /^ ?\[([ xX])\] /.exec(text);
      if (task) { text = `${task[1] === ' ' ? '☐' : '☒'} ${text.slice(task[0].length)}`; }
      if (text.trim()) more.task = false;
      return words(to, text, look);
    }
    const tag = n.tagName;
    if (!tag) return;
    if (tag === 'script') { facts.scripts++; return; }
    if (['head', 'style', 'template', 'title', 'link', 'meta', 'base', 'noscript', 'colgroup', 'source', 'track', 'param'].includes(tag)) {
      // the head holds nothing that is seen, but a script stands there too
      if (tag === 'head') for (const k of kids(n)) if (k.tagName === 'script') facts.scripts++;
      return;
    }
    if (n.attrs?.some(a => /^on/i.test(a.name))) facts.scripts++;
    const style = attr(n, 'style') ?? '';
    if (attr(n, 'hidden') !== undefined || /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(style) || tag === 'dialog' && attr(n, 'open') === undefined) { if (textOf(n).trim()) facts.hidden++; return; }
    if (['iframe', 'frame', 'object', 'embed', 'applet', 'video', 'audio', 'canvas', 'noembed', 'noframes'].includes(tag)) { facts.frames++; return; }
    if (tag === 'svg') { facts.drawings++; return; }
    if (tag === 'x-part') { facts.frames++; return; }
    if (tag === 'math') { facts.formulas++; return words(to, textOf(n).replace(SPACES, ' ').trim(), look); }
    if (tag === 'select' || tag === 'textarea') { facts.fields++; return; }
    if (tag === 'input') {
      const type = attr(n, 'type')?.toLowerCase();
      // a box in a list is a thing to do; any other one is a part of a menu or a form
      if (type === 'checkbox' && (more.li || attr(n, 'disabled') !== undefined)) words(to, attr(n, 'checked') === undefined ? '☐' : '☒', look); else if (type !== 'hidden') facts.fields++;
      return;
    }
    anchor(to, attr(n, 'id') ?? (tag === 'a' ? attr(n, 'name') : undefined));
    if (tag === 'x-note') {
      const key = attr(n, 'n') ?? '';
      if (!noteAt.has(key)) { noteAt.set(key, noteAt.size); notes.push([]); }
      to.line.push({ is: 'note', at: noteAt.get(key)! });
      return;
    }
    if (tag === 'x-body') { const at = noteAt.get(attr(n, 'n') ?? ''); const all = inside(n, {}); if (at !== undefined) notes[at] = all; else to.out.push(...all); return; }
    if (tag === 'br') { to.line.push({ is: 'break' }); return; }
    if (tag === 'img') {
      const src = (attr(n, 'src') ?? '').trim(), alt = (attr(n, 'alt') ?? '').replace(SPACES, ' ').trim(), wide = /^\d{1,4}$/.test(attr(n, 'width') ?? '') ? +attr(n, 'width')! * .75 : undefined;
      // a picture of one dot counts the people who read a page
      if (attr(n, 'width') === '1' && attr(n, 'height') === '1') return;
      const hold: Inline = { is: 'picture', at: -1, alt };
      to.line.push(hold);
      wanted.push({ src, hold, alt, look, wide });
      return;
    }
    if (tag === 'a') {
      const href = attr(n, 'href') ?? '';
      let link: string | undefined;
      if (href[0] === '#') { const own = asked.get(fragment(href)); link = own && `#${own}`; } else if (href) { link = safeLink(href); if (!link) facts.links++; }
      for (const k of kids(n)) visit(k, to, link ? { ...look, link } : look, more);
      return;
    }
    if (tag === 'q') { words(to, '“', look); for (const k of kids(n)) visit(k, to, look, more); return words(to, '”', look); }
    if (Object.hasOwn(LOOKS, tag)) { if (tag === 'u' || tag === 'ins') facts.under = true; for (const k of kids(n)) visit(k, to, { ...look, ...LOOKS[tag] }, more); return; }
    if (/^h[1-6]$/.test(tag)) {
      flush(to);
      const inner: To = { out: [], line: [] }, name = slug(textOf(n)), many = slugs.get(name) ?? 0;
      slugs.set(name, many + 1);
      anchor(inner, attr(n, 'id'));
      anchor(inner, many ? `${name}-${many}` : name);
      // what stands on the line before this heading in the same tag
      inner.line.push(...to.line.splice(0));
      for (const k of kids(n)) visit(k, inner, look, more);
      const text = tidy([...inner.line, ...inner.out.flatMap(b => b.is === 'text' ? b.text : [])]);
      if (text.length) to.out.push({ is: 'heading', level: +tag[1]!, text });
      return;
    }
    if (tag === 'pre' || tag === 'listing' || tag === 'xmp' || tag === 'plaintext') {
      flush(to);
      const code = textOf(n).replace(/\r\n?/g, '\n').replace(/\n+$/, ''), own = [n, ...kids(n)].map(k => /(?:^|\s)lang(?:uage)?-([\w+#.-]{1,30})/.exec(attr(k, 'class') ?? '')?.[1]).find(Boolean);
      const text = code.split('\n').flatMap((l, i): Inline[] => [...i ? [{ is: 'break' } as const] : [], ...l ? [{ is: 'text', text: l, code: true } as const] : []]);
      if (code.trim()) { facts.code = true; to.out.push({ is: 'text', text, pre: true, ...own && { lang: own } }); }
      return;
    }
    if (tag === 'hr') { flush(to); to.out.push({ is: 'rule' }); return; }
    if (tag === 'blockquote') { flush(to); const all = inside(n, look); if (all.length) to.out.push({ is: 'quote', blocks: all }); return; }
    if (tag === 'dd') { flush(to); const all = inside(n, look); if (all.length) to.out.push({ is: 'quote', blocks: all }); return; }
    if (tag === 'dt') { flush(to); to.out.push(...inside(n, { ...look, bold: true })); return; }
    if (tag === 'ul' || tag === 'ol') {
      flush(to);
      const items: Block[][] = [], start = /^-?\d{1,6}$/.test(attr(n, 'start') ?? '') ? Math.max(0, +attr(n, 'start')!) : undefined;
      for (const k of kids(n)) {
        if (k.nodeName === '#text' && !k.value!.trim()) continue;
        if (k.tagName === 'li') { const own: To = { out: [], line: [] }; anchor(own, attr(k, 'id')); const task: More = { li: true, task: facts.from === 'md' }; if (attr(k, 'hidden') !== undefined) { facts.hidden++; continue; } for (const c of kids(k)) visit(c, own, look, task); flush(own); items.push(own.out); } else {
          // a list that stands in a list with no line of its own belongs to the line before
          const own: To = { out: [], line: [] };
          visit(k, own, look, more); flush(own);
          if (!own.out.length) continue;
          if (items.length) items.at(-1)!.push(...own.out); else items.push(own.out);
        }
      }
      if (items.length) to.out.push({ is: 'list', ordered: tag === 'ol', ...tag === 'ol' && start !== undefined && { start }, items });
      return;
    }
    if (tag === 'table') { flush(to); table(n, to, look); return; }
    const block = BLOCKS.has(tag) || tag === 'li' || tag === 'x-notes';
    if (block) flush(to);
    for (const k of kids(n)) visit(k, to, look, more);
    if (block) flush(to);
  }
  function table(n: Node, to: To, look: Look): void {
    if (++tableDeep > LIMITS.tables) throw new NoText('deep');
    const head: Node[] = [], body: Node[] = [], foot: Node[] = [];
    let heads = 0;
    for (const k of kids(n)) {
      if (k.tagName === 'caption') to.out.push(...inside(k, look));
      else if (k.tagName === 'tr') body.push(k);
      else if (k.tagName === 'thead' || k.tagName === 'tbody' || k.tagName === 'tfoot') (k.tagName === 'thead' ? head : k.tagName === 'tfoot' ? foot : body).push(...kids(k).filter(r => r.tagName === 'tr'));
    }
    const all = [...head, ...body, ...foot].filter(r => attr(r, 'hidden') === undefined);
    /** For each column, the row from which it is free again. So the size is known before the cells are read. */
    const busy: number[] = [];
    let wide = 0;
    const spans = all.map((row, y) => {
      let x = 0;
      return kids(row).filter(c => c.tagName === 'td' || c.tagName === 'th').map(cell => {
        const cols = Math.min(100, Math.max(1, parseInt(attr(cell, 'colspan') ?? '', 10) || 1)), said = parseInt(attr(cell, 'rowspan') ?? '', 10);
        const rows = Math.min(all.length - y, said === 0 ? all.length : Math.max(1, said || 1));
        while ((busy[x] ?? 0) > y) x++;
        if (x + cols > LIMITS.wide) throw new NoText('table');
        for (let i = 0; i < cols; i++) busy[x++] = y + rows;
        wide = Math.max(wide, x);
        return { cell, cols, rows };
      });
    });
    if (wide * all.length > LIMITS.places) throw new NoText('table');
    const rows: Cell[][] = spans.map((row, y) => {
      if (y === heads && row.length && (y < head.length || row.every(c => c.cell.tagName === 'th') && spans.length > 1)) heads++;
      return row.map(({ cell, cols, rows }) => {
        if (cols > 1 || rows > 1) facts.joined = true;
        return { blocks: inside(cell, look), cols, rows };
      });
    });
    tableDeep--;
    if (rows.some(r => r.some(c => c.blocks.length))) { facts.tables++; to.out.push({ is: 'table', head: heads, rows }); }
  }

  const blocks = inside(root, {});

  // the pictures, one after the other: only those that are in the file
  const pictures: Picture[] = [], seen = new Map<string, number | string>(), puts = new Map<Inline, Inline>();
  for (const { src, hold, alt, look, wide } of wanted) {
    let is: number | string = seen.get(src) ?? '';
    if (is === '') {
      const data = /^data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml)\s*((?:;[^,;]*)*),/i.exec(src);
      if (data && data[1]!.toLowerCase() === 'svg+xml') is = 'SVG';
      else if (data && /;\s*base64\s*$/i.test(data[2]!) && pictures.length < LIMITS.pictures) {
        let bytes: Uint8Array<ArrayBuffer> | null = null;
        try { const text = atob(src.slice(data[0].length).replace(/\s|%0A|%0D|%20/gi, '')); bytes = Uint8Array.from(text, c => c.charCodeAt(0)); } catch { /* broken */ }
        const picture = bytes?.length ? await lookAt(bytes) : { not: 'broken' };
        is = 'not' in picture ? picture.not : pictures.push(picture) - 1;
      } else is = !src || /^(?:javascript|vbscript|data):/i.test(src) ? 'broken' : 'away';
      seen.set(src, is);
    }
    let put: Inline;
    if (typeof is === 'number') put = { is: 'picture', at: is, alt, ...look.link && { link: look.link }, ...wide && { wide } };
    else {
      if (is === 'away') { facts.away++; if (facts.outside.length < 3 && !facts.outside.includes(short(src))) facts.outside.push(short(src)); }
      else if (is === 'broken') facts.broken++; else facts.kinds[is] = (facts.kinds[is] ?? 0) + 1;
      put = { is: 'text', text: alt ? `[Picture: ${alt}]` : '', ...look, italic: true };
    }
    puts.set(hold, put);
  }
  return { title, blocks: settle(blocks, puts, found), notes: notes.map(n => settle(n, puts, found)), pictures };
}
/** Each picture goes to its place, and a link whose place is not in the file leads nowhere: its words stay. */
function settle(blocks: Block[], puts: Map<Inline, Inline>, found: Set<string>): Block[] {
  const line = (all: Inline[]) => all.flatMap((one): Inline[] => {
    const i = puts.get(one) ?? one;
    if ((i.is === 'text' || i.is === 'picture') && i.link?.[0] === '#' && !found.has(i.link.slice(1))) { const { link: _, ...rest } = i; return [rest]; }
    return i.is === 'text' && !i.text ? [] : [i];
  });
  return blocks.flatMap((b): Block[] => {
    if (b.is === 'text') { const text = line(b.text); return text.length ? [{ ...b, text }] : []; }
    if (b.is === 'heading') return [{ ...b, text: line(b.text) }];
    if (b.is === 'quote') return [{ ...b, blocks: settle(b.blocks, puts, found) }];
    if (b.is === 'list') return [{ ...b, items: b.items.map(i => settle(i, puts, found)) }];
    if (b.is === 'table') return [{ ...b, rows: b.rows.map(r => r.map(c => ({ ...c, blocks: settle(c.blocks, puts, found) }))) }];
    return [b];
  });
}

/** Each line of words by itself: a word in two looks is one, and the last word of a cell and the first of the next are two. */
const linesOf = (blocks: Block[]): string[] => blocks.flatMap(b => b.is === 'text' || b.is === 'heading' ? [b.text.map(i => i.is === 'text' ? i.text : i.is === 'break' ? ' ' : '').join('')] : b.is === 'quote' ? linesOf(b.blocks) : b.is === 'list' ? b.items.flatMap(linesOf) : b.is === 'table' ? b.rows.flatMap(r => r.flatMap(c => linesOf(c.blocks))) : []);

export async function readText(bytes: Uint8Array, name: string, parsers: Parsers, lookAt: LookAt): Promise<Read> {
  if (!bytes.length) throw new NoText('empty');
  if (bytes.length > LIMITS.html) throw new NoText('large');
  const from = fromOf(name, new TextDecoder().decode(bytes.subarray(0, 2000)));
  if (from === 'md' && bytes.length > LIMITS.md) throw new NoText('large');
  let text = decode(bytes, from).replace(/^\ufeff/, '');
  if (text.includes('\0')) throw new NoText('binary');
  const facts: Facts = { from, words: 0, pictures: 0, outside: [], away: 0, kinds: {}, broken: 0, links: 0, inner: 0, scripts: 0, hidden: 0, frames: 0, drawings: 0, fields: 0, formulas: 0, front: false, code: false, joined: false, tables: 0, under: false, boxed: false, letters: text.match(/\ufffd/g)?.length ?? 0, drawn: [], missing: [] };
  let title = '';
  if (from === 'md') {
    const front = frontMatter(text);
    if (front) { facts.front = true; ({ rest: text, title } = front); }
    text = markdownHtml(text, parsers);
  }
  const doc = await fromTree(tree(text, parsers), facts, lookAt);
  const first = doc.blocks.find(b => b.is === 'heading');
  doc.title ||= title || (first?.is === 'heading' ? wordsOf(first.text).trim() : '');
  const all = [...everything(doc)];
  facts.words = [doc.blocks, ...doc.notes].flatMap(linesOf).join('\n').match(/\S+/g)?.length ?? 0;
  facts.pictures = all.filter(i => i.is === 'picture').length;
  facts.inner = all.filter(i => (i.is === 'text' || i.is === 'picture') && i.link?.[0] === '#').length;
  if (!letters(wordsOf(all)).size && !facts.pictures) throw new NoText('bare');
  return { doc, facts };
}
