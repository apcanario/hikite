// From the pieces of text of a page, each with its place, to blocks of lines in the order that a person reads them. No page and no engine in here.

/** A piece of text as it stands on the page as one sees it: `x` and `y` are the start of its base line, y downward, in points. `a`: the way it runs, in quarter turns. `r`: right to left. */
export interface Item { s: string; x: number; y: number; w: number; h: number; a: number; r: boolean; f: string }
/** A piece as pdf.js gives it. */
export interface Piece { str?: string; dir?: string; width: number; transform: number[]; fontName: string }
/** A piece as one sees it: the turn of the page, which `view` has, is in it. */
export function placed({ str, dir, width, transform, fontName }: Piece, view: number[]): Item {
  const [a, b, c, d, e, f] = transform as [number, number, number, number, number, number], [p, q, r, s, t, u] = view as [number, number, number, number, number, number];
  const dx = p * a + r * b, dy = q * a + s * b;
  return { s: str ?? '', x: p * e + r * f + t, y: q * e + s * f + u, w: width, h: Math.hypot(p * c + r * d, q * c + s * d) || 1, a: Math.round(Math.atan2(dy, dx) / (Math.PI / 2)) & 3, r: dir === 'rtl', f: fontName };
}
/** A block of a page. Its lines end where the PDF ends them on purpose. */
export interface Block { lines: string[]; rtl: boolean }

/** A sign that is kept for one that the file does not say. */
export const UNKNOWN = '�';
const DOTS: Record<string, string> = { '\uf0b7': '•', '\uf0a7': '▪', '\uf0d8': '➢', '\uf0fc': '✓' };
/** One letter for a sign of two or three (ﬁ), no sign that only a program reads. */
export const clean = (s: string): string => s.replace(/[\ufb00-\ufdff\ufe70-\ufefc]/g, c => c.normalize('NFKC'))
  .replace(/[\t\n\r\u2028\u2029]+/g, ' ').replace(/[\p{Cc}\p{Cs}\ufffe\uffff]/gu, '')
  .replace(/\p{Co}/gu, c => DOTS[c] ?? UNKNOWN);

/** The pieces of a page that can be read, cleaned. A font whose pieces hold control codes has no table of Unicode: its "letters" are numbers of drawings, so none of them is kept. */
export function readable(items: Item[], bad: ReadonlySet<string>): Item[] {
  const seen = new Map<string, Item>(), out: Item[] = [];
  for (const item of items) {
    const s = bad.has(item.f) ? '' : clean(item.s);
    if (!s.trim()) continue;
    // bold that is made by writing a word twice, a little beside itself
    const near = Math.max(.5, item.h * .08), x = Math.round(item.x / near), y = Math.round(item.y / near), at = (dx: number, dy: number) => `${item.a}|${x + dx}|${y + dy}|${s}`;
    if ([-1, 0, 1].some(dx => [-1, 0, 1].some(dy => { const was = seen.get(at(dx, dy)); return !!was && Math.abs(was.x - item.x) < near && Math.abs(was.y - item.y) < near; }))) continue;
    seen.set(at(0, 0), item);
    out.push({ ...item, s });
  }
  return out;
}
/** The fonts, by their name, that give control codes: 2 of 100 signs or more. */
export function unmapped(pages: Item[][]): Set<string> {
  const of = new Map<string, [number, number]>();
  for (const page of pages) for (const { s, f } of page) {
    const n = of.get(f) ?? [0, 0];
    n[0] += s.match(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g)?.length ?? 0; n[1] += s.length;
    of.set(f, n);
  }
  return new Set([...of].filter(([, [odd, all]]) => odd && odd >= all * .02).map(([f]) => f));
}

/** A piece of a line, between two wide gaps. `s` is in the order of reading, `rtl` is the way of this piece itself. */
interface Part { x0: number; x1: number; y: number; h: number; s: string; rtl: boolean }
interface Line extends Part { parts: number }
type Bit = Pick<Part, 'x0' | 'x1' | 'h' | 's'>;

const RTL = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}]/gu, LTR = /(?![\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}])\p{L}/gu;
const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
const median = (all: number[]) => all.sort((a, b) => a - b)[all.length >> 1] ?? 0;
/** Which way a line runs: each line says it for itself, by its own letters. */
const way = (bits: { s: string }[]) => { const s = bits.map(b => b.s).join(''); return count(s, RTL) > count(s, LTR); };
const TURNED: Record<string, string> = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«' };
/** In a line from right to left a bracket is drawn turned round: the sign that is meant is the other one. A piece with letters from left to right keeps its own. */
const turn = (s: string) => count(s, LTR) && !count(s, RTL) ? s : s.replace(/[()[\]{}<>«»]/g, c => TURNED[c]!);

/** The pieces on one base line, put together in the order of reading. In a line from right to left, what runs from left to right (a number, a name) keeps its own order. */
function join(bits: Bit[], mirrored: boolean, rtl: boolean): string {
  // `mirrored`: the x of these pieces grows from right to left
  const sorted = [...bits].sort((a, b) => (a.x0 - b.x0) * (mirrored === rtl ? 1 : -1));
  if (rtl) {
    const ltr = (p: Bit) => /[\p{L}\p{N}]/u.test(p.s) && !count(p.s, RTL);
    for (let i = 0, j = 0; i < sorted.length; i = j + 1) {
      for (j = i; j < sorted.length && ltr(sorted[j]!); j++);
      if (j - i > 1) sorted.splice(i, j - i, ...sorted.slice(i, j).reverse());
    }
  }
  let out = '', last: Bit | undefined;
  for (const p of sorted) {
    const gap = last ? Math.max(p.x0 - last.x1, last.x0 - p.x1) : 0;
    out += (last && gap > p.h * .15 && !out.endsWith(' ') && !p.s.startsWith(' ') ? ' ' : '') + p.s;
    last = p;
  }
  return out.replace(/ +/g, ' ').trim();
}
/** Where columns part: a strip that many base lines leave open and few cross. One gap in one line says nothing; the same gap in line after line does. */
function gutters(rows: Item[][]): number[] {
  const edges: [number, number, number][] = [];
  for (const row of rows) {
    let end = -Infinity;
    for (const i of row) {
      if (end > -Infinity && i.x - end >= i.h * .4) edges.push([end, 1, 0], [i.x, -1, 0]);
      edges.push([i.x, 0, 1], [i.x + i.w, 0, -1]);
      end = Math.max(end, i.x + i.w);
    }
  }
  edges.sort((a, b) => a[0] - b[0]);
  const found: number[] = [];
  let open = 0, crossed = 0, from = 0, best = 0;
  for (const [x, gap, piece] of edges) {
    if (best && x > from) { found.push((from + x) / 2); best = 0; }
    open += gap; crossed += piece;
    if (open >= 3 && crossed * 3 <= open) { from = x; best = open; }
  }
  return found;
}
/** Base lines, each on the base line of its largest piece (a small raised or lowered sign stays in its line), and in each the parts that a wide gap or a gutter divides. */
function parts(items: Item[], mirrored: boolean): Part[] {
  const rows: Item[][] = [];
  let main: Item | undefined;
  for (const item of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    if (main && item.y - main.y < Math.max(main.h, item.h) * .45) { rows.at(-1)!.push(item); if (item.h > main.h) main = item; }
    else { rows.push([item]); main = item; }
  }
  for (const row of rows) row.sort((a, b) => a.x - b.x);
  const open = gutters(rows);
  /** Is there a gutter between these two places? */
  const between = (a: number, b: number) => { let lo = 0, hi = open.length; while (lo < hi) { const m = lo + hi >> 1; if (open[m]! < a) lo = m + 1; else hi = m; } return lo < open.length && open[lo]! <= b; };
  return rows.flatMap(row => {
    const all: Item[][] = [];
    let end = -Infinity;
    for (const i of row) {
      const gap = i.x - end;
      if (gap > i.h || gap >= i.h * .4 && between(end, i.x)) all.push([i]); else all.at(-1)!.push(i);
      end = Math.max(end, i.x + i.w);
    }
    const y = row.reduce((a, b) => b.h > a.h ? b : a).y;
    return all.map(group => {
      const rtl = way(group), bits = group.map(g => ({ x0: g.x, x1: g.x + g.w, h: g.h, s: rtl ? turn(g.s) : g.s }));
      return { x0: Math.min(...bits.map(g => g.x0)), x1: Math.max(...bits.map(g => g.x1)), h: Math.max(...bits.map(g => g.h)), y, rtl, s: join(bits, mirrored, rtl) };
    });
  });
}

/** Do the lines of one side go on into each other, as prose does? The names of a form and the cells of a table each begin anew. */
function runsOn(side: Part[]): boolean {
  const set = [...side].sort((a, b) => a.y - b.y), wide = Math.max(...set.map(p => p.x1 - p.x0));
  const on = set.slice(1).filter((b, i) => { const a = set[i]!; return CUT.test(a.s) || !ENDS.test(a.s) && (/^\p{Ll}/u.test(b.s) || /^\p{Lo}/u.test(b.s) && a.x1 - a.x0 > wide * .8); }).length;
  return on > (set.length - 1) * .4;
}
/** Do the two sides stand on the same base lines, as the cells of a row do? */
function level(a: Part[], b: Part[]): boolean {
  const [few, many] = a.length < b.length ? [a, b] : [b, a], at = new Set(many.map(p => Math.round(p.y / 3)));
  return few.filter(p => [-1, 0, 1].some(d => at.has(Math.round(p.y / 3) + d))).length >= few.length * .7;
}
/** Columns: a place where few parts cross, with text on both sides of it. What crosses (a title, a line over both) divides the page into bands. Returns the runs of parts that are read one after the other.
    Two sides on the same base lines whose lines do not go on are a table or a form: their rows stay rows. `doubt` is called when that cannot be told. */
function columns(all: Part[], doubt: () => void, depth = 0): Part[][] {
  if (all.length < 6 || depth > 3) return [all];
  const h = median(all.map(p => p.h)), edges = [...new Set(all.map(p => Math.ceil(p.x1)))].sort((a, b) => a - b), step = Math.max(1, Math.ceil(edges.length / 200));
  const found: { score: number; left: Part[]; right: Part[]; cross: Part[] }[] = [];
  for (let e = 0; e < edges.length; e += step) {
    const at = edges[e]!, left: Part[] = [], right: Part[] = [], cross: Part[] = [];
    for (const p of all) (p.x1 <= at ? left : p.x0 >= at + h * .2 ? right : cross).push(p);
    if (left.length < 3 || right.length < 3 || cross.length > all.length * .25) continue;
    const top = (side: Part[]) => side.reduce((n, p) => Math.min(n, p.y), Infinity), foot = (side: Part[]) => side.reduce((n, p) => Math.max(n, p.y), -Infinity);
    if (Math.min(foot(left), foot(right)) - Math.max(top(left), top(right)) < h) continue;
    found.push({ score: Math.min(left.length, right.length) - cross.length * 2, left, right, cross });
  }
  for (const { left, right, cross } of found.sort((a, b) => b.score - a.score).slice(0, 4)) {
    const one = runsOn(left), two = runsOn(right), row = level(left, right), narrow = (side: Part[]) => median(side.map(p => p.x1 - p.x0)) < h * 8;
    // neither goes on: a table or a form, or cells that are too narrow to be columns of prose
    if (!one && !two && (row || narrow(left) || narrow(right))) continue;
    // cells of a few words that go on, on the same base lines, are cells that wrap
    if (row && narrow(left) && narrow(right)) { doubt(); continue; }
    if (row && one !== two) doubt();
    const runs: Part[][] = [], byY = (side: Part[]) => [...side].sort((a, b) => a.y - b.y), sides = [byY(left), byY(right)], over = byY(cross), from = [0, 0];
    for (let c = 0; c <= over.length;) {
      const y = over[c]?.y ?? Infinity;
      for (const [n, side] of sides.entries()) {
        let to = from[n]!;
        while (to < side.length && side[to]!.y < y) to++;
        if (to > from[n]!) for (const run of columns(side.slice(from[n], to), doubt, depth + 1)) runs.push(run);
        while (to < side.length && side[to]!.y === y) to++;
        from[n] = to;
      }
      if (c === over.length) break;
      const at = over.filter((p, i) => i >= c && p.y === y);
      runs.push([...at, ...sides.flatMap(side => side.filter(p => p.y === y))]);
      c += at.length;
    }
    return runs;
  }
  return [all];
}

/** One line for each base line of a run. */
function lines(run: Part[], mirrored: boolean): Line[] {
  const rows = new Map<number, Part[]>();
  for (const p of run) { const row = rows.get(p.y); if (row) row.push(p); else rows.set(p.y, [p]); }
  return [...rows].sort((a, b) => a[0] - b[0]).map(([y, row]) => { const rtl = way(row); return { y, parts: row.length, rtl, h: Math.max(...row.map(p => p.h)), x0: Math.min(...row.map(p => p.x0)), x1: Math.max(...row.map(p => p.x1)), s: join(row, mirrored, rtl) }; });
}

const CUT = /\p{L}[-\u2010]$/u, ENDS = /[.!?:;。！？…]["'”’)\]]*$/u, CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f]/u, MARK = /^(?:[•▪➢✓‣◦·*–—-]|\d{1,3}[.)]|[a-z][)])\s/u;
/** How a line goes on in the next one of its paragraph: what stays of the first, and what comes after it. A word that was cut at the end of the first is whole again. */
function joint(end: string, next: string): [string, string] {
  if (end.endsWith('\u00ad') || CUT.test(end) && /^\p{Ll}/u.test(next)) return [end.slice(0, -1), next];
  return [end, `${CJK.test(end.slice(-1)) && CJK.test(next[0] ?? '') ? '' : ' '}${next}`];
}
export const glue = (a: string, b: string): string => joint(a, b).join('');

/** The blocks of one page, in the order in which they are read. */
export function blocks(items: Item[], doubt: () => void = () => {}): Block[] {
  const out: Block[] = [], turns = new Map<number, Item[]>();
  // a line that goes on is kept in its pieces until the end: to search or copy all of it at each step takes minutes for a long paragraph
  const long = new Map<Block, string[][]>(), put = (block: Block, s: string) => long.get(block)!.push([s]);
  for (const i of items) { const all = turns.get(i.a); if (all) all.push(i); else turns.set(i.a, [i]); }
  // the way in which most of the text runs comes first
  for (const [turn, group] of [...turns].sort((a, b) => b[1].length - a[1].length)) {
    // each group is turned until its own letters stand upright
    const [cos, sin] = [[1, 0], [0, 1], [-1, 0], [0, -1]][turn]!, all = group.map(i => ({ ...i, x: i.x * cos! + i.y * sin!, y: i.y * cos! - i.x * sin! }));
    const mirrored = way(all);
    // a page from right to left is read as its mirror: right is where a line begins
    if (mirrored) for (const i of all) i.x = -(i.x + i.w);
    let last: Line | undefined, block: Block | undefined, full = false;
    for (const run of columns(parts(all, mirrored), doubt)) {
      const set = lines(run, mirrored), pitch = median(set.slice(1).map((l, n) => l.y - set[n]!.y));
      // the measure is that of the lines of one size: a large title over them is wider than they are. Read one time for all lines, by steps of size
      const sizes = new Map<number, [number, number]>(), size = (h: number) => Math.round(Math.log(h) / .14);
      for (const l of set) { const [x0, x1] = sizes.get(size(l.h)) ?? [Infinity, -Infinity]; sizes.set(size(l.h), [Math.min(x0, l.x0), Math.max(x1, l.x1)]); }
      for (const [n, line] of set.entries()) {
        const fresh = n === 0 && !!last;
        const near = [-1, 0, 1].flatMap(d => sizes.get(size(line.h) + d) ?? []), left = Math.min(...near.filter((_, i) => !(i % 2))), edge = Math.max(...near.filter((_, i) => i % 2));
        // a word goes on in the next column
        const over = fresh && full && (CUT.test(last!.s) || !ENDS.test(last!.s)) && /^\p{Ll}/u.test(line.s);
        let how: 'block' | 'line' | 'word' = 'word';
        if (!block || !last) how = 'block';
        else if (fresh) how = over && line.rtl === last.rtl ? 'word' : 'block';
        else if (line.rtl !== last.rtl) how = 'block';
        else {
          const gap = line.y - last.y, first = line.s.split(' ')[0]!, need = (line.x1 - line.x0) * (first.length + 1) / Math.max(1, line.s.length);
          if (gap > Math.max(line.h, last.h) * 2 || pitch && gap > pitch * 1.35 || Math.abs(line.h - last.h) > last.h * .15 || line.x0 - left > line.h && last.x0 - left < line.h * .5) how = 'block';
          // a short line, on which the next word had room: its end is meant
          else if (last.x1 + need < edge - last.h * .5 && last.x1 - left < (edge - left) * .75 && !CUT.test(last.s) || MARK.test(line.s) || line.parts > 1 || last.parts > 1) how = 'line';
        }
        if (how === 'block') { out.push(block = { lines: [], rtl: line.rtl }); long.set(block, [[line.s]]); }
        else if (how === 'line') put(block!, line.s);
        else { const pieces = long.get(block!)!.at(-1)!, [end, next] = joint(pieces.at(-1)!, line.s); pieces[pieces.length - 1] = end; pieces.push(next); }
        last = line;
        // a line that fills a measure of prose: only such a one goes on in another column
        full = edge - left >= line.h * 8 && line.x1 - left > (edge - left) * .75;
      }
    }
  }
  for (const block of out) block.lines = long.get(block)!.map(pieces => pieces.join(''));
  return out;
}
