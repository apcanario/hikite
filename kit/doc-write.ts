// The text as HTML, Markdown, plain text and a book (EPUB), and what stands in such a file when it is opened again. No page in here. The PDF is made by pdf-write.ts. The tools for documents use it.
import { grid, inlines, wordsOf, type Block, type Doc, type Inline } from './doc.ts';
import { safe } from './xml.ts';
import { unzip, zip } from './zip.ts';

export const endOf = (type: string) => type === 'image/png' ? 'png' : 'jpg';
const pictureName = (doc: Doc, at: number) => `${at + 1}.${endOf(doc.pictures[at]!.type)}`;

/** The words of a block of code, line by line. */
const codeOf = (text: Inline[]) => text.map(i => i.is === 'text' ? i.text : i.is === 'break' ? '\n' : '').join('');
/** One more backtick than the longest run inside, and `least` at the least. */
const ticks = (text: string, least: number) => '`'.repeat(Math.max(least, ...[...text.matchAll(/`+/g)].map(m => m[0].length + 1)));

// ---- HTML: each word goes in as a word, so nothing of the file can start here
const STYLE = 'body{max-width:44rem;margin:2rem auto;padding:0 1rem;font:1rem/1.5 system-ui,sans-serif;overflow-wrap:break-word}img{max-width:100%;height:auto}table{border-collapse:collapse;margin:1rem 0}td,th{border:1px solid #999;padding:.3rem .5rem;vertical-align:top;text-align:start}td>:first-child,th>:first-child{margin-top:0}td>:last-child,th>:last-child{margin-bottom:0}blockquote{margin-inline:1.5rem}hr{border:0;border-top:1px solid #999}.break{white-space:pre-wrap}';
/** `src`: the address of a picture. The same for a page and for a book, so it is good XML too. */
export function body(doc: Doc, src: (at: number) => string, heads?: Map<Block, string>): string {
  const seen = new Set<number>(); // a note can be used two times, and an id stands once
  const id = (name: string) => `at-${name.replace(/[^\p{L}\p{N}_.-]/gu, '_')}`;
  const line = (all: Inline[]) => all.map(i => {
    if (i.is === 'break') return '<br/>';
    if (i.is === 'anchor') return `<span id="${safe(id(i.id))}"></span>`;
    if (i.is === 'note') { const own = seen.has(i.at) ? '' : ` id="note-from-${i.at + 1}"`; seen.add(i.at); return `<sup${own}><a href="#note-${i.at + 1}">[${i.at + 1}]</a></sup>`; }
    let one: string, link = i.link;
    if (i.is === 'picture') { const p = doc.pictures[i.at]!, wide = Math.round(i.wide ? i.wide / .75 : p.width); one = `<img src="${src(i.at)}" alt="${safe(i.alt)}" width="${wide}" height="${Math.max(1, Math.round(wide * p.height / p.width))}"/>`; } else {
      one = /\t| {2}/.test(i.text) ? `<span class="break">${safe(i.text)}</span>` : safe(i.text);
      for (const [on, tag] of [[i.code, 'code'], [i.sub, 'sub'], [i.sup, 'sup'], [i.strike, 's'], [i.under && !link, 'u'], [i.italic, 'em'], [i.bold, 'strong']] as const) if (on) one = `<${tag}>${one}</${tag}>`;
    }
    if (link?.startsWith('#')) link = `#${id(link.slice(1))}`;
    return link ? `<a href="${safe(link)}"${link[0] === '#' ? '' : ' rel="noopener noreferrer"'}>${one}</a>` : one;
  }).join('');
  const all = (blocks: Block[]): string => blocks.map(b => {
    if (b.is === 'rule') return '<hr/>';
    if (b.is === 'text' && b.pre) return `<pre style="white-space:pre-wrap">${safe(codeOf(b.text))}</pre>`;
    if (b.is === 'text') return `<p dir="auto">${line(b.text)}</p>`;
    if (b.is === 'heading') return `<h${b.level}${heads?.has(b) ? ` id="${heads.get(b)}"` : ''} dir="auto">${line(b.text)}</h${b.level}>`;
    if (b.is === 'quote') return `<blockquote>${all(b.blocks)}</blockquote>`;
    if (b.is === 'list') { const tag = b.ordered ? 'ol' : 'ul'; return `<${tag}${b.ordered && b.start !== undefined && b.start !== 1 ? ` start="${b.start}"` : ''}>${b.items.map(i => `<li>${all(i)}</li>`).join('')}</${tag}>`; }
    const rows = b.rows.map((r, y) => `<tr>${r.map(c => { const tag = y < b.head ? 'th' : 'td'; return `<${tag}${c.cols > 1 ? ` colspan="${c.cols}"` : ''}${c.rows > 1 ? ` rowspan="${c.rows}"` : ''}>${all(c.blocks)}</${tag}>`; }).join('')}</tr>`);
    return `<table>${b.head ? `<thead>${rows.slice(0, b.head).join('')}</thead>` : ''}${rows.length > b.head ? `<tbody>${rows.slice(b.head).join('')}</tbody>` : ''}</table>`;
  }).join('\n');
  return all(doc.blocks) + (doc.notes.length ? `\n<hr/>\n<ol>${doc.notes.map((n, i) => `<li id="note-${i + 1}">${all(n)}<p><a href="#note-from-${i + 1}">Back</a></p></li>`).join('\n')}</ol>` : '');
}
export async function html(doc: Doc, name: string): Promise<Blob> {
  const pictures = await Promise.all(doc.pictures.map(async p => `data:${p.type};base64,${base64(new Uint8Array(await p.data.arrayBuffer()))}`));
  // a browser that opens this page starts nothing and fetches nothing, whatever stands in it
  return new Blob([`<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${safe(doc.title || name)}</title>\n<style>${STYLE}</style>\n</head>\n<body>\n`, body(doc, at => pictures[at]!), '\n</body>\n</html>\n'], { type: 'text/html' });
}
function base64(bytes: Uint8Array): string { let t = ''; for (let i = 0; i < bytes.length; i += 0x8000) t += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(t); }

// ---- a book
export async function epub(doc: Doc, name: string, at = new Date()): Promise<Blob> {
  const title = safe(doc.title || name), page = (what: string, more = '') => `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml"${more}>\n<head><title>${title}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>\n<body>\n${what}\n</body>\n</html>\n`;
  const heads = doc.blocks.filter(b => b.is === 'heading').map((b, i) => ({ b, text: wordsOf(b.text).trim() || `${i + 1}`, id: `head-${i + 1}` })), text = body(doc, at => `pictures/${pictureName(doc, at)}`, new Map(heads.map(h => [h.b, h.id])));
  const files: [string, BlobPart][] = [
    ['mimetype', 'application/epub+zip'], // the first file, not packed: a reader of books looks for it there
    ['META-INF/container.xml', '<?xml version="1.0"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>\n'],
    ['book/book.opf', `<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:${crypto.randomUUID()}</dc:identifier><dc:title>${title}</dc:title><dc:language>und</dc:language><meta property="dcterms:modified">${at.toISOString().slice(0, 19)}Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="text" href="text.xhtml" media-type="application/xhtml+xml"/><item id="style" href="style.css" media-type="text/css"/>${doc.pictures.map((p, i) => `<item id="picture-${i + 1}" href="pictures/${pictureName(doc, i)}" media-type="${p.type}"/>`).join('')}</manifest><spine><itemref idref="text"/></spine></package>\n`],
    ['book/nav.xhtml', page(`<nav epub:type="toc"><h1>${title}</h1><ol>${heads.length ? heads.map(h => `<li><a href="text.xhtml#${h.id}">${safe(h.text)}</a></li>`).join('') : `<li><a href="text.xhtml">${title}</a></li>`}</ol></nav>`, ' xmlns:epub="http://www.idpf.org/2007/ops"')],
    ['book/text.xhtml', page(text)], ['book/style.css', STYLE],
    ...doc.pictures.map((p, i): [string, BlobPart] => [`book/pictures/${pictureName(doc, i)}`, p.data]),
  ];
  return new Blob([await zip(files.map(([name, what]) => ({ name, data: new Blob([what]) })))], { type: 'application/epub+zip' });
}

// ---- Markdown
const NUMBER = /^(\s*)(\d+)([.)])(?=\s)/;
/** A sign that Markdown reads as its own gets a \ before it. */
const quiet = (text: string) => text.replace(/[\\`*_[\]<>|~#&!]/g, '\\$&');
// The looks of a line of Markdown are set as nests: a mark stands around all the pieces that have the look, never around each piece by itself.
type MarkName = 'link' | 'strike' | 'italic' | 'bold' | 'sup' | 'sub';
/** A piece of a line that cannot be cut: its text as it stands in Markdown, and the looks that it has. `open`: it has no look of its own and takes that of its neighbours. */
interface Atom { text: string; marks: Partial<Record<MarkName, string>>; open?: boolean }
const ORDER: MarkName[] = ['link', 'strike', 'italic', 'bold', 'sup', 'sub'];
const address = (to: string) => to.replace(/[<>|\\]/g, c => encodeURIComponent(c));
const WORD = /[^\s\p{P}\p{S}]/u;
function atoms(doc: Doc, all: Inline[], cell: boolean, brk: string): Atom[] {
  const out: Atom[] = [];
  const marksOf = (i: Inline): Atom['marks'] => {
    const m: Atom['marks'] = {};
    if ((i.is === 'text' || i.is === 'picture') && i.link && i.link[0] !== '#') m.link = i.link;
    if (i.is === 'text') for (const k of ['strike', 'italic', 'bold', 'sup', 'sub'] as const) if (i[k]) m[k] = '';
    return m;
  };
  const same = (a: Atom['marks'], b: Atom['marks']) => ORDER.every(k => a[k] === b[k]);
  let code: { text: string; marks: Atom['marks'] } | null = null, words: { text: string; marks: Atom['marks'] } | null = null;
  const flush = () => {
    // nothing is read as a sign between backticks: only the | of a table
    if (code) { const raw = code.text.replace(/[\n\t]/g, ' '), mark = ticks(raw, 1), pad = /^`|`$|^ .*[^ ].* $/.test(raw) ? ' ' : ''; out.push({ text: `${mark}${pad}${cell ? raw.replaceAll('|', '\\|') : raw}${pad}${mark}`, marks: code.marks }); }
    // a mark stands at a word, never at a space
    if (words) for (const [part] of words.text.replace(/[\n\t]/g, ' ').matchAll(/ +|[^ ]+/g)) out.push(part[0] === ' ' ? { text: part, marks: {}, open: true } : { text: quiet(part), marks: words.marks });
    code = words = null;
  };
  for (const i of all) {
    if (i.is === 'anchor') continue;
    if (i.is === 'text') {
      // two pieces of code beside each other are one: ``a``b`` would be read as something else. The same for the words of two pieces with one look
      const marks = marksOf(i), was: { text: string; marks: Atom['marks'] } | null = i.code ? code : words;
      if (was && same(was.marks, marks)) { was.text += i.text; continue; }
      flush();
      if (i.code) code = { text: i.text, marks }; else words = { text: i.text, marks };
      continue;
    }
    flush();
    if (i.is === 'break') out.push({ text: brk, marks: {}, open: true });
    else if (i.is === 'note') out.push({ text: `[^${i.at + 1}]`, marks: {}, open: true });
    else out.push({ text: `![${quiet(i.alt.replace(/\s+/g, ' '))}](pictures/${pictureName(doc, i.at)})`, marks: marksOf(i) });
  }
  flush();
  // a space or a break between two pieces of one look stands inside the mark, any other one outside
  for (let i = 0; i < out.length; i++) {
    if (!out[i]!.open) continue;
    let end = i;
    while (out[end + 1]?.open) end++;
    const left = out[i - 1]?.marks ?? {}, right = out[end + 1]?.marks ?? {}, both: Atom['marks'] = {};
    for (const k of ORDER) if (left[k] !== undefined && left[k] === right[k]) both[k] = left[k];
    for (let k = i; k <= end; k++) out[k]!.marks = both;
    i = end;
  }
  return out;
}
/** `before`, `after`: the signs beside this run in the finished line. `starred`: it stands inside a mark of stars. */
function marked(all: Atom[], from: number, to: number, done: Set<MarkName>, before: string, after: string, starred: boolean): string {
  let out = '';
  for (let i = from; i < to;) {
    const prev = out ? [...out].at(-1)! : before;
    // of the looks of this piece, the one that goes on the longest stands outside; a link goes outside of all
    let name: MarkName | undefined, end = i + 1;
    for (const k of ORDER) {
      const value = all[i]!.marks[k];
      if (value === undefined || done.has(k)) continue;
      let at = i + 1;
      while (at < to && all[at]!.marks[k] === value) at++;
      if (!name || at > end) { name = k; end = at; }
      if (k === 'link') break;
    }
    const nextOf = (at: number) => at >= to ? after : ORDER.some(k => !done.has(k) && all[at]!.marks[k] !== undefined) ? '>' : [...all[at]!.text][0] ?? '';
    if (!name) { out += all[i]!.text; i++; continue; }
    const value = all[i]!.marks[name]!, next = nextOf(end), inner = new Set([...done, name]);
    if (name === 'link') out += `[${marked(all, i, end, inner, '[', ']', starred)}](<${address(value)}>)`;
    else if (name === 'sup' || name === 'sub') out += `<${name}>${marked(all, i, end, inner, '>', '<', starred)}</${name}>`;
    else {
      // bold and italic of the same pieces are three stars
      const twin: MarkName | null = name === 'italic' || name === 'bold' ? name === 'italic' ? 'bold' : 'italic' : null;
      let both = !!twin && !done.has(twin);
      if (both) { for (let k = i; k < end; k++) if (all[k]!.marks[twin!] === undefined) both = false; if (all[end] && end < to && all[end]!.marks[twin!] !== undefined) both = false; }
      if (both) inner.add(twin!);
      const sign = name === 'strike' ? '~~' : both ? '***' : name === 'bold' ? '**' : '*', star = sign[0] === '*';
      const body = marked(all, i, end, inner, sign.at(-1)!, sign[0]!, starred || star), head = [...body][0] ?? ' ', tail = [...body].at(-1) ?? ' ';
      // Markdown reads a mark only at certain places (CommonMark, "flanking"); anywhere else a tag does the same, and every reader knows it
      const open = !/\s/.test(head) && (WORD.test(head) || !WORD.test(prev || ' ')), close = !/\s/.test(tail) && (WORD.test(tail) || !WORD.test(next || ' '));
      const meets = prev === sign[0] || next === sign[0] || head === sign[0] || tail === sign[0], inWord = star && starred && (WORD.test(prev || ' ') || WORD.test(next || ' '));
      if (open && close && !meets && !inWord) out += `${sign}${body}${sign}`;
      else {
        const tags = name === 'strike' ? ['s'] : both ? ['em', 'strong'] : name === 'bold' ? ['strong'] : ['em'];
        out += `${tags.map(t => `<${t}>`).join('')}${marked(all, i, end, inner, '>', '<', starred)}${tags.reverse().map(t => `</${t}>`).join('')}`;
      }
    }
    i = end;
  }
  return out;
}
export function markdown(doc: Doc): string {
  const line = (all: Inline[], cell: boolean, brk = cell ? '<br>' : '\\\n') => { const parts = atoms(doc, all, cell, brk); return marked(parts, 0, parts.length, new Set(), '', '', false); };
  // a line that would begin a list, a rule or a heading by chance
  const first = (text: string) => text.replace(/^\s+/, '').replace(NUMBER, '$1$2\\$3').replace(/^([-+=])/, '\\$1');
  const flat = (blocks: Block[]): string => blocks.map(b => {
    if (b.is === 'text' || b.is === 'heading') return line(b.text, true);
    if (b.is === 'rule') return '';
    if (b.is === 'quote') return flat(b.blocks);
    if (b.is === 'list') return b.items.map((i, n) => `${b.ordered ? `${(b.start ?? 1) + n}.` : '•'} ${flat(i)}`).join('<br>');
    return b.rows.map(r => r.map(c => flat(c.blocks)).join(' / ')).join('<br>');
  }).filter(Boolean).join('<br>');
  const all = (blocks: Block[]): string => {
    // two lists beside each other are one for Markdown, when both use the same mark: the second one takes another
    let before: { ordered: boolean; other: boolean } | null = null;
    return blocks.map(b => {
    const other: boolean = b.is === 'list' && before?.ordered === b.ordered && !before.other;
    before = b.is === 'list' ? { ordered: b.ordered, other } : null;
    if (b.is === 'rule') return '---';
    if (b.is === 'text' && b.pre) { const code = codeOf(b.text), fence = ticks(code, 3); return `${fence}${(b.lang ?? '').replace(/[^\w+#.-]/g, '')}\n${code}\n${fence}`; }
    if (b.is === 'text') return line(b.text, false).split('\\\n').map(first).join('\\\n');
    if (b.is === 'heading') return `${'#'.repeat(b.level)} ${line(b.text, true, ' ').trim()}`;
    if (b.is === 'quote') return all(b.blocks).split('\n').map(l => `> ${l}`).join('\n');
    if (b.is === 'list') return b.items.map((item, n) => { const mark = b.ordered ? `${(b.start ?? 1) + n}${other ? ')' : '.'} ` : other ? '+ ' : '- '; return mark + (all(item).split('\n').map((l, i) => i && l ? ' '.repeat(mark.length) + l : l).join('\n') || ''); }).join('\n');
    const rows = grid(b.rows).map(r => `| ${r.map(c => c?.first ? flat(c.cell.blocks) : '').join(' | ')} |`), wide = grid(b.rows)[0]?.length ?? 0;
    if (!wide) return '';
    if (!b.head) rows.unshift(`|${'  |'.repeat(wide)}`); // a table of Markdown always has a head: here it is empty
    return [rows[0], `|${' --- |'.repeat(wide)}`, ...rows.slice(1)].join('\n');
  }).filter(Boolean).join('\n\n');
  };
  return [all(doc.blocks), ...doc.notes.map((n, i) => `[^${i + 1}]: ${all(n).split('\n').map((l, i) => i && l ? `    ${l}` : l).join('\n')}`)].join('\n\n') + '\n';
}
/** With pictures it is a ZIP: a Markdown file only points to them. */
export async function markdownFile(doc: Doc, name: string): Promise<Blob> {
  const text = new Blob([markdown(doc)], { type: 'text/markdown' });
  return doc.pictures.length ? zip([{ name: `${name}.md`, data: text }, ...doc.pictures.map((p, i) => ({ name: `pictures/${pictureName(doc, i)}`, data: p.data }))]) : text;
}

// ---- plain text
export function plain(doc: Doc): string {
  const line = (all: Inline[]) => all.map((i, n) => {
    if (i.is === 'break') return '\n';
    if (i.is === 'anchor') return '';
    if (i.is === 'note') return `[${i.at + 1}]`;
    const one = i.is === 'picture' ? `[Picture${i.alt ? `: ${i.alt.replace(/\s+/g, ' ')}` : ''}]` : i.text, next = all[n + 1];
    // the address stands behind the last piece of its words
    return i.link && i.link[0] !== '#' && !(next && 'link' in next && next.link === i.link) && !i.link.replace(/^mailto:|^tel:/i, '').includes(one.trim()) ? `${one} (${i.link})` : one;
  }).join('');
  const all = (blocks: Block[]): string => blocks.map(b => {
    if (b.is === 'rule') return '----------';
    if (b.is === 'text' || b.is === 'heading') return line(b.text);
    if (b.is === 'quote') return all(b.blocks).split('\n').map(l => `  ${l}`).join('\n');
    if (b.is === 'list') return b.items.map((item, n) => { const mark = b.ordered ? `${(b.start ?? 1) + n}. ` : '- '; return mark + all(item).replace(/\n\n/g, '\n').split('\n').map((l, i) => i ? ' '.repeat(mark.length) + l : l).join('\n'); }).join('\n');
    return grid(b.rows).map(r => r.map(c => c?.first ? all(c.cell.blocks).replace(/\s+/g, ' ').trim() : '').join('\t').trimEnd()).join('\n');
  }).filter(t => t.trim()).join('\n\n');
  return [all(doc.blocks), ...doc.notes.map((n, i) => `[${i + 1}] ${all(n)}`)].join('\n\n') + '\n';
}

// ---- what a new file holds, when it is opened again
export interface Holds { words: string; pictures: number }
/** Markdown: the words without its marks. */
export async function markdownHolds(file: Blob): Promise<Holds> {
  if (file.type !== 'application/zip') return { words: await file.text(), pictures: 0 };
  const all = unzip(new Uint8Array(await file.arrayBuffer())), [, text] = [...all].find(([n]) => n.endsWith('.md')) ?? [], words = new TextDecoder().decode(text);
  return { words, pictures: [...words.matchAll(/!\[(?:[^\]\\]|\\.)*\]\((pictures\/[^)]+)\)/g)].filter(([, name]) => all.get(name!)?.length).length };
}
/** How many times a picture stands in the text. */
export const picturesIn = (doc: Doc) => [...inlines(doc.blocks), ...doc.notes.flatMap(n => [...inlines(n)])].filter(i => i.is === 'picture').length;
