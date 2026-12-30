// Writes a text (doc.ts) as a PDF, by pdfmake. Every tool for documents uses this one. No page in here: it runs in a worker, and in a unit test with a pen that draws nothing.
// The typeface in the file is Liberation Sans. A word with a letter that it does not have, and all that is read from right to left, is drawn by the browser with the letters of the device:
// a picture stands there, and under it the word itself, so that it is found and copied (pdf-blank.ts).
import { grid, everything, type Block, type Cell, type Doc, type Inline, type Look } from './doc.ts';
import { blank, END, letterOf, lettersOf, placeOf, ROOM } from './pdf-blank.ts';

/** The engine and its four typefaces, as bytes: pdf-engine.ts fetches them. */
export interface Engine { pdfmake: any; faces: Record<'normal' | 'bold' | 'italics' | 'bolditalics', Uint8Array> }
export type Drawn = Pick<Look, 'bold' | 'italic'>;
/** Draws words with the letters of the device. */
export interface Pen {
  /** Width in thousandths of the size. */
  wide(text: string, look: Drawn): number;
  /** Is there a drawing for this letter on the device? */
  has(letter: string): boolean;
  /** A picture (data:) of the words, `width` by `height` points, its foot line `up` points from the top. `back`: the line runs from right to left. */
  draw(text: string, look: Drawn & { colour: string; size: number; width: number; height: number; up: number; back: boolean }): Promise<string>;
}
export interface Written { bytes: Uint8Array<ArrayBuffer>; /** How many pictures stand in it: those of the text, and those of words. */ pictures: number }

/** The digits of Arabic run from left to right, as all numbers. */
const BACK = /(?![\u0660-\u0669\u06f0-\u06f9])[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}\p{Script=Adlam}]/u, STRONG = /\p{L}/u;
/** Scripts that put no space between words. */
const CLOSE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Tibetan}\p{Extended_Pictographic}]/u;
/** Is the text read from right to left? Its first letter says it. */
export const isBack = (text: string) => BACK.test(STRONG.exec(text)?.[0] ?? '');
/** What nobody sees has no place in the file, and all spaces but the fixed one are one kind. */
const clean = (text: string) => text.normalize('NFC').replace(/\t/g, '    ').replace(/[^\S\xa0\n]/g, ' ').replace(/[\p{Cc}\u00ad\u200b\u2060\ufeff\p{Co}\p{Cs}]/gu, '');
const cleanFor = (text: string) => clean(text).replace(/\p{Cf}/gu, '');
/** The letters of a text that Liberation Sans cannot write, each one time: the device draws them. */
export function foreign(doc: Doc, face: Uint8Array): string[] {
  const own = lettersOf(face), found = new Set<string>();
  for (const i of everything(doc)) if (i.is === 'text') for (const c of cleanFor(i.text)) if (c.trim() && !own.has(c.codePointAt(0)!)) found.add(c);
  return [...found];
}

const SIZE = 11, HEADS = [22, 17, 14, 12.5, 11.5, 11], LINK = '#1f5fa8', MARGIN = 57, A4 = { width: 595.28, height: 841.89 };
/** The colour under a table and beside a quote. */
const LINE = '#9a9a98';

export async function writePdf(doc: Doc, { pdfmake, faces }: Engine, pen: Pen): Promise<Written> {
  const own = lettersOf(faces.normal), paper = doc.paper ?? A4, page = { width: Math.min(2000, Math.max(200, paper.width)), height: Math.min(2000, Math.max(200, paper.height)) }, margin = Math.min(MARGIN, page.width / 8);
  const pictures = await Promise.all(doc.pictures.map(async p => `data:${p.type};base64,${base64(new Uint8Array(await p.data.arrayBuffer()))}`));

  // ---- the words that the device draws: each has a letter of its own in a typeface with no drawings
  interface Word { text: string; look: Drawn; link?: string; /** It is read from right to left, or its line is. */ back: boolean; under?: boolean; strike?: boolean }
  const words: Word[] = [], places = new Map<string, number>();
  const placeFor = (text: string, look: Look, link: string | undefined, back: boolean) => {
    const key = JSON.stringify([text, look.bold, look.italic, link, back, back && look.under, back && look.strike]);
    if (!places.has(key)) { places.set(key, words.length); words.push({ text, look: { bold: look.bold, italic: look.italic }, link, back, ...back && { under: look.under || !!link, strike: look.strike } }); }
    return places.get(key)!;
  };
  const isOwn = (text: string) => !BACK.test(text) && [...text].every(c => own.has(c.codePointAt(0)!) || !c.trim());
  const cut = new Intl.Segmenter(undefined, { granularity: 'word' }), shapes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  /** A word in pieces between which a line can break. */
  function pieces(word: string, look: Drawn, most: number): string[] {
    const out: string[] = [];
    for (const { segment } of CLOSE.test(word) ? cut.segment(word) : [{ segment: word }]) {
      if (out.length && /^[\p{P}\p{M}]/u.test(segment) && !/^[\p{Ps}\p{Pi}]/u.test(segment)) out[out.length - 1] += segment; else out.push(segment);
    }
    return out.flatMap(p => {
      if (pen.wide(p, look) <= most) return [p];
      const small = ['']; // wider than its place: it breaks where it must
      for (const { segment } of shapes.segment(p)) if (small.at(-1) && pen.wide(small.at(-1)! + segment, look) > most) small.push(segment); else small[small.length - 1] += segment;
      return small;
    });
  }
  /** The text of a paragraph as pdfmake wants it. `wide`: the room in points. */
  function textOf(text: Inline[], wide: number, size: number, look: Look = {}): { runs: object[]; back: boolean } {
    const whole = text.map(i => i.is === 'text' ? cleanFor(i.text) : ' ').join(''), back = isBack(whole), most = Math.max(1000, wide / size * 1000 - 200), runs: object[] = [];
    /** Which words the device draws: in a line from right to left all of them, and else those from the first to the last word that is read back. */
    let last = -1, from = 0;
    const parts = text.flatMap((i): { i: Inline; word: string; out: boolean }[] => i.is === 'text' ? clean(i.text).split(/(\s+)/).filter(Boolean).map(word => ({ i, word, out: back && !!word.trim() || !isOwn(cleanFor(word)) })) : [{ i, word: '', out: false }]);
    for (const [n, p] of parts.entries()) if (BACK.test(p.word)) { if (last >= 0 && parts.slice(last, n).every(q => q === parts[last] || q.i.is === 'text' && !STRONG.test(q.word))) for (const q of parts.slice(last, n)) if (q.word.trim()) q.out = true; last = n; } else if (STRONG.test(p.word)) last = -1;
    let own: { of: Inline; run: { text: string } } | undefined;
    for (const { i, word, out } of parts) {
      if (i.is === 'anchor') { ids.push(i.id); continue; }
      if (i.is === 'note') { runs.push({ text: `[${i.at + 1}]`, sup: true, linkToDestination: `note-${i.at + 1}`, color: LINK }); continue; }
      if (i.is === 'break') { runs.push({ text: '\n' }); continue; }
      if (i.is !== 'text') continue;
      const all = { ...look, ...i }, to = all.link, style = {
        bold: !!all.bold, italics: !!all.italic, sup: !!all.sup, sub: !!all.sub, ...all.code && { background: '#ececea' }, ...to && { color: LINK },
        ...(all.under || all.strike || to) && { decoration: [...all.under || to ? ['underline'] : [], ...all.strike ? ['lineThrough'] : []] },
        ...to && (to[0] === '#' ? { linkToDestination: to.slice(1) } : !back && { link: to }),
      };
      if (!out) { // in a line that is read back these are only spaces
        // the words and spaces of one look go in one piece: pdfmake keeps an object for each piece, and with each word by itself a long text takes twice the memory
        if (own && own.of === i) own.run.text += cleanFor(word); else runs.push((own = { of: i, run: { text: cleanFor(word), ...back ? {} : style } }).run);
        continue;
      }
      own = undefined;
      for (const piece of pieces(word, all, most)) {
        // what is read back stands at another place of its line than pdfmake thinks: its link and its lines are drawn with it
        const turned = back || BACK.test(piece), at = placeFor(piece, all, turned ? to : undefined, turned), { decoration, link: address, ...rest } = style as typeof style & { decoration?: string[]; link?: string };
        runs.push({ text: letterOf(at % ROOM) + END, font: `blank${Math.floor(at / ROOM)}`, ...rest, ...!turned && { ...decoration && { decoration }, ...address && { link: address } }, bold: false, italics: false });
      }
    }
    from = runs.length;
    return { runs: from ? runs : [{ text: ' ' }], back };
  }

  // ---- the blocks
  let ids: string[] = [], many = 0;
  /** Links in the file that lead to a place that is there. The first anchor of a paragraph is its name; the others lead to it too. */
  const same = new Map<string, string>(), outline: { id: string; level: number }[] = [];
  function paragraph(text: Inline[], wide: number, size: number, look: Look, more: object): object[] {
    const out: object[] = [];
    let run: Inline[] = [];
    const flush = () => {
      if (!run.length) return;
      ids = [];
      const { runs, back } = textOf(run, wide, size, look), id = ids[0];
      for (const i of ids) same.set(i, id!);
      if (runs.length > 1 || ids.length || run.some(i => i.is === 'text' && i.text.trim())) out.push({ text: runs, fontSize: size, ...back && { alignment: 'right' }, ...id && { id }, ...more });
      run = [];
    };
    for (const i of text) if (i.is === 'picture') {
      flush();
      const p = doc.pictures[i.at];
      if (!p) continue;
      const high = page.height - 2 * margin - 40, w = i.wide ?? p.width * .75, part = Math.min(1, wide / w, high / (w * p.height / p.width));
      many++;
      out.push({ image: pictures[i.at], width: Math.max(1, w * part), ...i.link && i.link[0] !== '#' && { link: i.link }, margin: [0, 2, 0, 6] });
    } else run.push(i);
    flush();
    return out;
  }
  const wideOf = (text: string, size: number) => { let n = 0; for (const c of text) n += own.has(c.codePointAt(0)!) ? /[MWmw@—]/.test(c) ? 900 : 580 : 1000; return n * size / 1000; };
  function blocks(all: Block[], wide: number, size = SIZE): object[] {
    return all.flatMap((b): object[] => {
      if (b.is === 'rule') return [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: wide, y2: 0, lineWidth: .75, lineColor: LINE }], margin: [0, 6, 0, 10] }];
      if (b.is === 'text') return paragraph(b.text, wide, size, {}, { margin: [0, 0, 0, size * .6], ...b.pre && { preserveLeadingSpaces: true } });
      if (b.is === 'quote') return [{ stack: blocks(b.blocks, wide - 20, size), margin: [20, 0, 0, 0] }];
      if (b.is === 'heading') {
        const level = Math.min(6, Math.max(1, b.level)), large = Math.max(size, HEADS[level - 1]! * size / SIZE), words = b.text.map(i => i.is === 'text' ? cleanFor(i.text) : '').join('').trim();
        const out = paragraph(b.text, wide, large, { bold: true }, { margin: [0, large * .5, 0, large * .35] });
        // the list of headings, that a reader shows beside the pages
        const first = out.find((o): o is Record<string, unknown> => 'text' in o);
        if (first && words) {
          while (outline.length && outline.at(-1)!.level >= level) outline.pop();
          const id = `outline-${++heads}`;
          Object.assign(first, { outline: true, outlineText: words, outlineId: id, ...outline.length && { outlineParentId: outline.at(-1)!.id } });
          outline.push({ id, level });
        }
        return out;
      }
      if (b.is === 'list') {
        const start = b.start ?? 1, room = b.ordered ? 14 + String(start + b.items.length).length * 6 : 14;
        const items = b.items.map(item => { const stack = blocks(item, wide - room, size); return stack.length ? { stack } : { text: ' ' }; });
        return items.length ? [{ [b.ordered ? 'ol' : 'ul']: items, ...b.ordered && { start }, fontSize: size, margin: [0, 0, 0, size * .3] }] : [];
      }
      return table(b.rows, b.head, wide, size);
    });
  }
  let heads = 0;
  function table(rows: Cell[][], head: number, wide: number, size: number): object[] {
    const cells = grid(rows), n = cells[0]?.length ?? 0;
    if (!n) return [];
    // many columns: smaller letters, so that a word has its room
    const small = Math.min(size, n > 30 ? 4.5 : n > 14 ? 6.5 : n > 7 ? 8.5 : 10), pad = n > 14 ? 1 : n > 7 ? 2.5 : 4, room = wide - n * (2 * pad + .5) - .5, want = new Array<number>(n).fill(small), need = new Array<number>(n).fill(small);
    for (const row of cells) for (const [x, c] of row.entries()) if (c?.first && c.cell.cols === 1) {
      const text = lines(c.cell.blocks);
      want[x] = Math.max(want[x]!, ...text.map(t => wideOf(t, small) + 4)); need[x] = Math.max(need[x]!, ...text.flatMap(t => t.split(/\s+/)).map(w => Math.min(wideOf(w, small) + 4, room / 2)));
    }
    const sum = (all: number[]) => all.reduce((a, v) => a + v, 0), wants = sum(want), needs = sum(need);
    const widths = wants <= room ? want.map(w => w * room / wants) : needs < room ? need.map((w, i) => w + (room - needs) * (want[i]! - w) / (wants - needs)) : need.map(w => w * room / needs);
    const body = cells.map((row, y) => row.map((c, x) => {
      if (!c) return { text: '' };
      if (!c.first) return {};
      const cols = Math.min(c.cell.cols, n - x), stack = blocks(c.cell.blocks, sum(widths.slice(x, x + cols)) + (cols - 1) * (2 * pad + .5), small);
      return { stack: stack.length ? stack : [{ text: ' ', fontSize: small }], ...cols > 1 && { colSpan: cols }, ...c.cell.rows > 1 && { rowSpan: Math.min(c.cell.rows, cells.length - y) }, ...y < head && { bold: true } };
    }));
    // rows that repeat on each page must be few, or no room is left for the others
    return [{ table: { widths, body, headerRows: 0 }, margin: [0, 4, 0, 10], layout: { hLineWidth: () => .5, vLineWidth: () => .5, hLineColor: () => LINE, vLineColor: () => LINE, paddingLeft: () => pad, paddingRight: () => pad, paddingTop: () => pad / 2 + 1, paddingBottom: () => 0 } }];
  }

  const room = page.width - 2 * margin, content = blocks(doc.blocks, room);
  if (doc.notes.length) {
    content.push(...blocks([{ is: 'rule' }], room));
    for (const [i, note] of doc.notes.entries()) {
      const stack = blocks(note, room - 28, 9.5);
      content.push({ columns: [{ width: 24, text: `[${i + 1}]`, fontSize: 9.5, id: `note-${i + 1}` }, { width: '*', stack: stack.length ? stack : [{ text: ' ' }] }], columnGap: 4 });
    }
  }
  // a link to a place that is not in the file goes nowhere: the words stay
  const there = new Set([...same.keys(), ...doc.notes.map((_, i) => `note-${i + 1}`)]);
  (function tidy(o: unknown): void {
    if (Array.isArray(o)) return o.forEach(tidy);
    if (!o || typeof o !== 'object') return;
    const one = o as Record<string, unknown>, to = one.linkToDestination as string | undefined;
    if (to && !there.has(to)) delete one.linkToDestination; else if (to) one.linkToDestination = same.get(to) ?? to;
    for (const key of ['text', 'stack', 'ul', 'ol', 'columns', 'table', 'body']) if (typeof one[key] === 'object') tidy(one[key]);
  })(content);

  // ---- the file
  const files: Record<string, unknown> = {}, fonts: Record<string, object> = { face: Object.fromEntries(Object.keys(faces).map(k => [k, `${k}.ttf`])) };
  for (const [k, bytes] of Object.entries(faces)) files[`${k}.ttf`] = { data: base64(bytes), encoding: 'base64' };
  for (let i = 0; i * ROOM < words.length; i++) {
    const name = `blank${i}`, bytes = blank(words.slice(i * ROOM, (i + 1) * ROOM).map(w => pen.wide(w.text, w.look)), 278, name);
    files[`${name}.ttf`] = { data: base64(bytes), encoding: 'base64' };
    fonts[name] = Object.fromEntries(['normal', 'bold', 'italics', 'bolditalics'].map(k => [k, `${name}.ttf`]));
  }
  // the letters of what is read back, each by itself: so they lie in the file in the order in which one sees them, as every reader of PDF wants it
  const signs = [...new Set(words.filter(w => w.back).flatMap(w => [...w.text]))].slice(0, ROOM);
  if (signs.length) { files['signs.ttf'] = { data: base64(blank(signs.map(() => 500), 500, 'signs')), encoding: 'base64' }; fonts.signs = { normal: 'signs.ttf' }; }
  pdfmake.addVirtualFileSystem(files); pdfmake.setFonts(fonts);
  pdfmake.setUrlAccessPolicy(() => false); // it fetches nothing, whatever stands in the text
  const made = pdfmake.createPdf({
    content: content.length ? content : [{ text: ' ' }], pageSize: page, pageMargins: margin, defaultStyle: { font: 'face', fontSize: SIZE, lineHeight: 1.15 },
    info: { title: doc.title, creator: 'hikite', producer: 'hikite, with pdfmake' }, displayTitle: true,
  }, { bufferPages: true }), file = await made.getStream();
  if (words.length) many += await drawWords(file);
  const bytes = await made.getBuffer();
  return { bytes: new Uint8Array(bytes), pictures: many };

  /** Lays the pictures of the words over their places, and says in the file which word stands there. */
  async function drawWords(file: any): Promise<number> {
    let drawn = 0;
    const seen = new Set<object>();
    for (const [n, sheet] of file._pdfMakePages.entries()) {
      for (const { type, item: line } of sheet.items) if (type === 'line') {
        interface Piece { x: number; width: number; word?: Word; text: string; font: any; fontSize: number; color: string; sup?: boolean; sub?: boolean }
        const all: Piece[] = line.inlines.map((i: any) => { const book = /^blank/.test(names(i.font)) ? +names(i.font).slice(5) * ROOM : -1; return { ...pick(i), word: book >= 0 ? words[book + placeOf(i.text.trim())] : undefined }; });
        for (const p of all) if (p.word) seen.add(p.font);
        for (let a = 0; a < all.length; a++) {
          if (!all[a]!.word) continue;
          // words of one look beside each other are one picture: the browser puts them in their order and joins their letters
          const groups: Piece[][] = [];
          let b = a;
          for (; b < all.length && (all[b]!.word || !all[b]!.text.trim() && all.slice(b).some(p => p.word) && all[a]!.word!.back); b++) {
            const p = all[b]!, group = groups.at(-1), before = group?.find(q => q.word);
            if (group && (!p.word || before && before.word!.look.bold === p.word.look.bold && before.word!.look.italic === p.word.look.italic && before.word!.link === p.word.link && before.word!.under === p.word.under && before.word!.strike === p.word.strike && before.word!.back === p.word.back && before.fontSize === p.fontSize && before.color === p.color)) group.push(p); else groups.push([p]);
          }
          while (!all[b - 1]!.word) b--;
          const last = groups.at(-1)!;
          while (!last.at(-1)!.word) last.pop(); // a space at the end belongs to what follows
          const start = all[a]!.x, end = all[b - 1]!.x + all[b - 1]!.width, back = all[a]!.word!.back;
          /** From right to left they stand the other way round. Those with nothing that is read back keep their order among themselves. */
          const turn = <T>(all: T[], isBack: (one: T) => boolean): T[] => {
            const out: T[][] = [];
            for (const one of all) { if (!isBack(one) && out.length && !out.at(-1)!.some(isBack)) out.at(-1)!.push(one); else out.push([one]); }
            return out.reverse().flat();
          };
          const isTurned = (p: Piece) => !p.word || BACK.test(p.word.text), placed = back ? turn(groups, g => g.some(p => p.word && isTurned(p))) : groups;
          let x = start;
          const scale = (end - start) / placed.flat().reduce((w, p) => w + p.width, 0);
          for (const g of placed) {
            const text = g.map(p => p.word?.text ?? p.text).join(''), width = g.reduce((w, p) => w + p.width, 0) * scale, one = g.find(p => p.word)!, size = one.fontSize;
            if (text.trim()) {
              const height = size * 1.6, up = size * 1.2, foot = line.y + line.getAscenderHeight() - (one.sup ? size / .58 * .3 : 0) + (one.sub ? size * .2 : 0);
              const picture = await pen.draw(text, { ...one.word!.look, colour: one.color, size, width, height, up, back: one.word!.back });
              file.switchToPage(n);
              file.opacity(1);
              file.image(picture, line.x + x, foot - up, { width, height });
              const { link, under, strike } = one.word!, left = line.x + x;
              if (link && link[0] !== '#') file.link(left, foot - up, width, height, link);
              for (const [on, y] of [[under, foot + size * .12], [strike, foot - size * .28]] as const) if (on) file.lineWidth(size / 20).undash().strokeColor(one.color).moveTo(left, y).lineTo(left + width, y).stroke();
              if (one.word!.back) {
                // a space between two words of the other way goes with them
                const own = turn(g.map((p, i) => ({ p, back: p.word ? isTurned(p) : !(g[i - 1]?.word && !isTurned(g[i - 1]!) && g[i + 1]?.word && !isTurned(g[i + 1]!)) })), p => p.back);
                let at = left;
                for (const { p } of own) { if (p.word) spell(p.word.text, at, p.width * scale, foot, size); at += p.width * scale; }
              }
              drawn++;
            }
            x += width;
          }
          a = b - 1;
        }
      }
    }
    if (signs.length) seen.add(file.provideFont('signs', false, false));
    for (const font of seen) tell(font as any);
    return drawn;
  }
  /** Writes a word that nobody sees under its picture, letter by letter from the left. */
  function spell(text: string, x: number, width: number, foot: number, size: number): void {
    const all = [...text].filter(c => signs.includes(c));
    // backwards, but for the numbers and the words of the other way that hang on it
    const line = BACK.test(text) ? [...all.reverse().join('').replace(/[\p{N}\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]+(?:[.,:/\u066b\u066c][\p{N}\p{Script=Latin}]+)*/gu, w => [...w].reverse().join(''))] : all;
    file._font = file.provideFont('signs', false, false);
    file.fontSize(size);
    file.text(line.map(c => letterOf(signs.indexOf(c))).join('') + END, x, foot - .905 * size, { lineBreak: false, horizontalScaling: width / (all.length * .5 * size) * 100 });
  }
  /** pdfkit keeps for each drawing which letters it stands for: here that is the whole word. */
  function tell(font: any): void {
    const own = names(font) === 'signs', book = own ? 0 : +names(font).slice(5) * ROOM;
    font.unicode = font.unicode.map((codes: number[] | undefined) => { const c = codes?.[0]; if (c === END.charCodeAt(0)) return []; if (!c || c < 0x4e00) return codes; const at = placeOf(String.fromCharCode(c)), word = own ? { text: signs[at]!, back: false } : words[book + at]!; return word.back ? [32] : [...word.text].map(l => l.codePointAt(0)!); });
  }
  function names(font: any): string { return Object.keys(fonts).find(k => k !== 'face' && file.fontCache[k] && Object.values(file.fontCache[k]).includes(font)) ?? 'face'; }
}
const pick = ({ x, width, text, font, fontSize, color, sup, sub }: any) => ({ x, width, text, font, fontSize, color, sup, sub });
/** The lines of a cell, to see how wide it wants to be. */
const lines = (blocks: Block[]): string[] => blocks.flatMap(b => b.is === 'text' || b.is === 'heading' ? [b.text.map(i => i.is === 'text' ? i.text : i.is === 'picture' ? 'mmmmmmmm' : ' ').join('')] : b.is === 'list' ? b.items.flatMap(i => lines(i).map(l => `mm ${l}`)) : b.is === 'quote' ? lines(b.blocks) : b.is === 'table' ? b.rows.map(r => r.flatMap(c => lines(c.blocks)).join(' mm ')) : []);
export function base64(bytes: Uint8Array): string {
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}
