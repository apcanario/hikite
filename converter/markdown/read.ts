// Reads Markdown or HTML into a text of kit/doc.ts. Markdown goes through HTML, so that there is one way in and one gate: only words, safe addresses
// (safeLink) and pictures that are in the file come through. Nothing of the file is run, and no address in it is fetched. No page in here.
import { wordsOf, type Doc } from '../../kit/doc.ts';
import { count, decode, fromTree, LIMITS, NoText, PDF_MOST, tree, weight, type Facts as TreeFacts, type LookAt, type Why } from '../../kit/html-read.ts';
import type { MarkdownIt } from './parsers/parsers.js';

export type Parsers = typeof import('./parsers/parsers.js');
export type From = 'html' | 'md';
export type Facts = TreeFacts<From>;
export interface Read { doc: Doc; facts: Facts }
export { decode, LIMITS, NoText, PDF_MOST, tree, weight, type LookAt, type Why };

/** By the end of the name, and by the first bytes when the name says nothing or says Markdown of a whole page. */
export function fromOf(name: string, start: string): From {
  if (/\.(x?html?)$/i.test(name) || /^\ufeff?\s*(<\?xml[^>]{0,200}>\s*)?(<!--[\s\S]{0,500}?-->\s*)?<(!doctype html|html[\s>])/i.test(start)) return 'html';
  return 'md';
}

// ---- Markdown becomes HTML
// tags whose words are no words of the page when the tag has its end: raw ones, which also read no tags inside, and the others
const RAW = ['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes', 'noscript'];
const HIDING = ['template', 'select', 'dialog', 'video', 'audio', 'canvas', 'svg', 'object', 'applet', 'frameset', 'math'];
const INLINE = new RegExp(`^</?(${[...RAW, ...HIDING].join('|')}|plaintext)(?![\\w-])`, 'i');
const KNOWN = new Set(('a abbr acronym address applet area article aside audio b base basefont bdi bdo bgsound big blink blockquote body br button canvas caption center cite code col colgroup data datalist dd del details dfn dialog dir div dl dt em embed ' +
  'fieldset figcaption figure font footer form frame frameset h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe image img input ins isindex kbd keygen label legend li link listing main map mark marquee math menu menuitem meta meter nav nobr noembed noframes noscript ' +
  'object ol optgroup option output p param picture plaintext pre progress q rb rp rt rtc ruby s samp script search section select slot small source spacer span strike strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr track tt u ul var video wbr xmp').split(' '));
/** A tag that takes all that follows as its own (`<video>` with no end) would swallow the rest of the text: it stands there as words, and so does a word in `< >` that is no tag of HTML (`List<String>`). */
function closed(html: string): string {
  const words = new Set<number>(), open = new Map<string, number[]>(), ends = new Map<string, RegExp>(), none = new Set<string>();
  const tags = /<!--|<(\/?)([a-zA-Z][^\s/<>]*)/g;
  let inside = 0; // in a drawing or a formula stand tags of their own
  for (let found; (found = tags.exec(html));) {
    const at = found.index, [all, slash, name = ''] = found, tag = name.toLowerCase();
    if (all === '<!--') {
      const end = none.has(all) ? -1 : html.indexOf('-->', at + 2);
      // a note with no end: all that follows would be hidden in it
      if (end < 0) { none.add(all); words.add(at); } else tags.lastIndex = end + 3;
    } else if (tag === 'plaintext') words.add(at);
    else if (RAW.includes(tag)) {
      if (slash) continue;
      const end = ends.get(tag) ?? new RegExp(`</${tag}(?=[\\s/>])`, 'gi');
      ends.set(tag, end); end.lastIndex = tags.lastIndex;
      if (!none.has(tag) && end.exec(html)) tags.lastIndex = end.lastIndex; else { none.add(tag); words.add(at); }
    } else if (HIDING.includes(tag)) {
      const drawn = tag === 'svg' || tag === 'math';
      if (slash) { if (open.get(tag)?.pop() !== undefined && drawn) inside--; continue; }
      if (drawn) { const close = html.indexOf('>', at); if (html[close - 1] === '/') continue; inside++; }
      open.set(tag, [...open.get(tag) ?? [], at]);
    } else if (!inside && !KNOWN.has(tag) && !tag.includes('-')) words.add(at);
  }
  for (const all of open.values()) for (const at of all) words.add(at);
  let out = '', from = 0;
  for (const at of [...words].sort((a, b) => a - b)) { out += `${html.slice(from, at)}&lt;`; from = at + 1; }
  return out + html.slice(from);
}
export function markdownHtml(text: string, { markdownit, footnote }: Pick<Parsers, 'markdownit' | 'footnote'>): { html: string; unused: number } {
  const md: MarkdownIt = markdownit('default', { html: true, linkify: true }).use(footnote), rules = md.renderer.rules, env: { footnotes?: { refs?: Record<string, number> } } = {};
  // a bare address is a link as GitHub has it: with https://, www. or a mail. Not a name like README.md
  const match = md.linkify.match.bind(md.linkify);
  md.linkify.set({ fuzzyLink: true });
  md.linkify.match = words => (match(words) ?? []).filter(m => m.schema || /^www\./i.test(m.raw) || m.url.startsWith('mailto:'));
  /** Tags of a line that have their end in it. */
  const paired = new Set<object>();
  // in a line such a tag with no end stands there as words, as GitHub shows it
  rules.html_inline = (t, i) => INLINE.test(t[i]!.content) && !paired.has(t[i]!) && !/^<script><\/script>$|^<(svg|math)\b[^>]*\/>$/i.test(t[i]!.content) ? t[i]!.content.replace(/</g, '&lt;') : t[i]!.content;
  rules.footnote_ref = (t, i) => `<x-note n="${t[i]!.meta.id}"></x-note>`;
  rules.footnote_block_open = () => '<x-notes>'; rules.footnote_block_close = () => '</x-notes>';
  rules.footnote_open = (t, i) => `<x-body n="${t[i]!.meta.id}">`; rules.footnote_close = () => '</x-body>';
  rules.footnote_anchor = () => '';
  const tokens = md.parse(text, env);
  // a raw tag with its end in the same line is no word of the text: it goes with what stands between them, as in a block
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
      const is = tag[1]!.toLowerCase();
      // the others keep their tags: the reader of HTML knows what each one is
      if (is === 'noscript' || !RAW.includes(is)) { paired.add(children[i]!); paired.add(children[end]!); continue; }
      children[i]!.content = is === 'script' ? '<script></script>' : '<x-part></x-part>';
      for (let k = i + 1; k <= end; k++) { children[k]!.type = 'html_inline'; children[k]!.content = '<!---->'; }
      i = end;
    }
  }
  // at 100 the reader leaves words out with no sign of it
  if (tokens.some(t => t.level >= 90)) throw new NoText('deep');
  const html = closed(md.renderer.render(tokens, md.options, env));
  return { html, unused: Object.values(env.footnotes?.refs ?? {}).filter(id => id < 0).length };
}
/** The lines between --- at the top, as many programs for notes and pages write them. */
export function frontMatter(text: string): { rest: string; title: string } | null {
  const found = /^(---|\+\+\+)[ \t]*\r?\n(?=["']?[\w.-]+["']?[ \t]*[:=])([\s\S]*?)\r?\n\1[ \t]*(?:\r?\n|$)/.exec(text);
  if (!found) return null;
  const title = /^title[ \t]*[:=][ \t]*(.*)$/mi.exec(found[2]!)?.[1]?.trim().replace(/^(["'])(.*)\1$/, '$2') ?? '';
  return { rest: text.slice(found[0].length), title };
}

export async function readText(bytes: Uint8Array, name: string, parsers: Parsers, lookAt: LookAt): Promise<Read> {
  if (!bytes.length) throw new NoText('empty');
  if (bytes.length > LIMITS.html) throw new NoText('large');
  const from = fromOf(name, new TextDecoder().decode(bytes.subarray(0, 2000)));
  if (from === 'md' && bytes.length > LIMITS.md) throw new NoText('large');
  let text = decode(bytes, from, name).replace(/^\ufeff/, '');
  if (text.includes('\0')) throw new NoText('binary');
  const facts: Facts = { from, words: 0, pictures: 0, outside: [], away: 0, kinds: {}, broken: 0, links: 0, inner: 0, scripts: 0, hidden: 0, frames: 0, drawings: 0, fields: 0, formulas: 0, front: false, code: false, joined: false, tables: 0, under: false, boxed: false, letters: text.match(/\ufffd/g)?.length ?? 0, drawn: [], missing: [], numbers: 0, aligned: false, inCode: 0, unused: 0 };
  let title = '';
  if (from === 'md') {
    const front = frontMatter(text);
    if (front) { facts.front = true; ({ rest: text, title } = front); }
    ({ html: text, unused: facts.unused } = markdownHtml(text, parsers));
  }
  const doc = await fromTree(tree(text, parsers), facts, lookAt);
  const first = doc.blocks.find(b => b.is === 'heading');
  doc.title ||= title || (first?.is === 'heading' ? wordsOf(first.text).trim() : '');
  count(doc, facts);
  return { doc, facts };
}
